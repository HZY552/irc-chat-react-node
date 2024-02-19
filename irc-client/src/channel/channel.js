import React, { useEffect } from "react";
import io from 'socket.io-client';
import { get_user_id, get_user_nickname_by_id } from "../auth/GetUserInfo";
import { get_all_msg_from_channel, get_all_user_by_channel, get_channelId_by_name } from "../channel/channelFunction";
import NicknameDisplay from "../messages/NicknameDisplay";
import { send_msg } from "../messages/msgFunction";

const SERVER = "http://localhost:4000";

function Channel({token, id, nickname}) {
    const [channel, setChannel] = React.useState("");
    const [channel_id, setChannel_id] = React.useState("");
    const socket = io(SERVER);
    const [user_nickname, setUserNickname] = React.useState("");
    const [user_id, setUserId] = React.useState("");
    const [msg, setMsg] = React.useState("");
    const [messages, setMessages] = React.useState([]);
    const [users_currently, setUsersCurrently] = React.useState([]);

    useEffect(() => {
        
        const parsedURL = parseURL(window.location.href);
        setChannel(parsedURL.channel);
        (async () => {
            if (channel !== "" && channel !== undefined && channel !== null) {
                await get_channelId_by_name(token, channel).then(data => {
                    setChannel_id(data);
                }).catch(error => {
                    console.log(error);
                });
            
                await get_user_id(token).then(data => {
                    setUserId(data.user._id);
                }).catch(error => {
                    console.log(error);
                });

                await get_all_msg_from_channel(token,channel_id).then(data => {
                    console.log(data);
                    setMessages(data);
                }).catch(error => {
                    console.log(error);
                });

                if (user_id !== "" && user_id !== undefined) {
                    get_user_nickname_by_id(token, user_id).then(data => {
                        setUserNickname(data);
                    }).catch(error => {
                        console.log(error);
                    });
                }
            }
            
        })();
        
    }, [channel,channel_id,token,user_id,user_nickname]);

    useEffect(() => {
        socket.emit('join', channel_id);

        socket.on("channel-message-received", ({ sender, receiver, content, timestamp }) => {
            console.log("Message received from channel:", content);
            const messageData = {
                sender: sender,
                receiver: receiver,
                content: content,
                timestamp: timestamp
            };
            
            console.log(id);
            console.log(messageData.sender);
            console.log(messageData)
            console.log(messageData.sender !== user_id);
            if (messageData.sender !== user_id){
                setMessages(prevMessages => [...prevMessages, messageData]);
            }
            
            
            
        });

        return () => {
            socket.off("channel-message-received");
        };

    }, [channel_id,channel,user_id,id]);

    function parseURL(url) {
        const searchParams = new URLSearchParams(url.split('?')[1]);
        const channel = searchParams.get('channel');

        return {
            channel
        };
    }

    const handleMsgSend = () => {
        const isFirstCharBackslash = msg.trim().startsWith("/");
        if (!isFirstCharBackslash) {
            socket.emit("send-channel-message", {
                sender : user_id,
                receiver : channel_id,
                content: msg,
                timestamp: new Date().toISOString()
            });

            const messageData = {
                sender: user_id,
                receiver: channel_id,
                content: msg,
                timestamp: new Date().toISOString()
                };

                setMessages(prevMessages => [...prevMessages, messageData]);

                (async () => {
                    await send_msg(token, {
                        sender: user_id,
                        receiver: channel_id,
                        content: msg
                    });
                })();

                setMsg("");
                }else{
                const command = msg.trim().substring(1);
                if (command === "users") {
                    (async () => {
                        await get_all_user_by_channel(token,channel).then(data => {
                            setUsersCurrently(data);
                            console.log(data);
                        }).catch(error => {
                            console.log(error);
                        });
                    })();
                }else{
                    window.location.href = "/commands?command=" + msg.trim().substring(1);
                }
                }



                };

                const handleInputChange = (e) => {
                setMsg(e.target.value);
                };

                const handleKeyDown = (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    handleMsgSend();
                }
                };

                function formatTimestampToFrench(timestamp) {
                const date = new Date(timestamp);
                const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false };
                return new Intl.DateTimeFormat('fr-FR', options).format(date);
                }

                const clearListUsers = () => {
                setUsersCurrently([]);
                }

                return (
                <div>
                    <div className="r-c rightPanelStyle">
                        <div style={{display: "flex", flexDirection: "column"}}>
                            {messages.map((msg, index) => (
                                <div key={index} className={`w-100 d-flex flex-row ${msg.sender === id ? 'justify-content-start' : 'justify-content-end'}`}>
                                    <div className="message-bubble">
                                        <div className="nickname-timestamp">
                                            {/* 昵称和时间戳可以在这里显示 */}
                                            <NicknameDisplay userId={msg.sender} token={token} />
                                            <span className="text-muted">{formatTimestampToFrench(msg.timestamp)}</span>
                                        </div>
                                        <div className="message-content">
                                            {/* 消息文本 */}
                                            <span>{msg.content}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="input-group gap-2" onKeyDown={handleKeyDown}>
                        <input type="text" className="form-control" placeholder="Message" name="msg" value={msg} onChange={handleInputChange}/>
                        <button className="button-send" onClick={handleMsgSend}>
                            <svg xmlns="http://www.w3.org/2000/svg" width="25" height="25" className="bi bi-send-fill" viewBox="0 0 16 16" fill="currentColor">
                                <path d="M15.964.686a.5.5 0 0 0-.65-.65L.767 5.855H.766l-.452.18a.5.5 0 0 0-.082.887l.41.26.001.002 4.995 3.178 3.178 4.995.002.002.26.41a.5.5 0 0 0 .886-.083zm-1.833 1.89L6.637 10.07l-.215-.338a.5.5 0 0 0-.154-.154l-.338-.215 7.494-7.494 1.178-.471z"/>
                            </svg>
                        </button>
                    </div>
                    <div className="w-50 h-50 card-box" style={{position: "fixed", top: "50%", left: "50%", transform: "translate(-50%, -50%)", background: "white", display: `${users_currently.length > 0 ? "block" : "none"}`, overflow: "auto", borderRadius: "10px", boxShadow: "0 2px 4px rgba(0, 0, 0, 0.2)"}}>
                        <button className="btn btn-primary" style={{position: "absolute", top: "0", right: "0"}} onClick={clearListUsers}>X</button>
                        <div className="mt-5">
                            {users_currently.length > 0 && (
                                users_currently.map((user, index) => (
                                        <ul className="list-group">
                                            <li className="list-group-item"><NicknameDisplay userId={user} token={token} /></li>
                                        </ul>
                                ))
                            )}
                        </div>
                    </div>
                </div>
                );
                }

export default Channel;
import React, { useEffect } from "react";
import io from 'socket.io-client';
import { get_user_id, get_user_nickname_by_id } from "../auth/GetUserInfo";
import { get_all_msg_from_channel, get_channelId_by_name } from "../channel/channelFunction";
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
            
        }else{
            window.location.href = "/commands?command=" + msg.trim().substring(1);
        }
        
    };

    const handleInputChange = (e) => {
        setMsg(e.target.value);
    };

    return (
        <div>
            <div className="r-c rightPanelStyle">
                <div style={{display:"flex",flexDirection:"column"}}>
                    {messages.map((msg, index) => (
                        <div className={`w-100 d-flex flex-row ${msg.sender === id ? 'justify-content-start' : 'justify-content-end'}`}>
                            <p key={index} className={`button-list ${msg.sender === id ? 'justify-content-start' : 'justify-content-end'}`}>
                                <div className="d-flex flex-column-reverse">
                                    <div className="d-flex flex-row gap-2 justify-content-start align-item-center">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="currentColor" className="bi bi-person mt-1" viewBox="0 0 16 16">
                                            <path d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6m2-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0m4 8c0 1-1 1-1 1H3s-1 0-1-1 1-4 6-4 6 3 6 4m-1-.004c-.001-.246-.154-.986-.832-1.664C11.516 10.68 10.289 10 8 10s-3.516.68-4.168 1.332c-.678.678-.83 1.418-.832 1.664z"/>
                                        </svg>
                                        <span className={`${msg.sender === id ? 'text-white' : ''}`}>{msg.content}</span>
                                    </div>
                                    
                                    <span className="text-muted" style={{fontSize:"0.7rem"}}>{msg.timestamp}</span>
                                </div>
                            </p>
                        </div>
                    ))}
                </div>
            </div>
            <div className="input-group mb-3 gap-2">
                <input type="text" className="form-control" placeholder="Message" name="msg" onChange={handleInputChange}/>
                <button className="button-send" style={{color:"white"}} onClick={handleMsgSend}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="25" height="25" className="bi bi-send-fill" viewBox="0 0 16 16" fill="currentColor">
                        <path d="M15.964.686a.5.5 0 0 0-.65-.65L.767 5.855H.766l-.452.18a.5.5 0 0 0-.082.887l.41.26.001.002 4.995 3.178 3.178 4.995.002.002.26.41a.5.5 0 0 0 .886-.083zm-1.833 1.89L6.637 10.07l-.215-.338a.5.5 0 0 0-.154-.154l-.338-.215 7.494-7.494 1.178-.471z"/>
                    </svg>
                </button>
            </div>
        </div>
    );
}

export default Channel;
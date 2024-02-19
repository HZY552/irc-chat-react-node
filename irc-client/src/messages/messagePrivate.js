import React, { useEffect } from "react";
import io from 'socket.io-client';
import { get_user_id_by_nickname } from "../auth/GetUserInfo";
import NicknameDisplay from "../messages/NicknameDisplay";
import { get_all_msg_by_user, send_msg } from "../messages/msgFunction";

const SERVER = "http://localhost:4000";

function MessagePrivate({ token, id , nickname}) {

    const [msg, setMsg] = React.useState("");
    const [messages, setMessages] = React.useState([]);
    const [receiver_id, setReceiver_id] = React.useState("");
    const [sender_id, setSender_id] = React.useState("");
    const socket = io(SERVER);
    const [user_nickname, setUserNickname] = React.useState("");
    const [receiver_nickname, setReceiverNickname] = React.useState("");

    useEffect(() => {
        setSender_id(id);

        const parsedURL = parseURL(window.location.href);

        (async () => {
            if (token && parsedURL.msgTo) {
                await get_user_id_by_nickname(token, parsedURL.msgTo).then(data => {
                    setReceiver_id(data.id);
                }).catch(error => {
                    alert(error);
                });

                await get_all_msg_by_user(token,receiver_id).then(data => {
                    setMessages(data);
                }).catch(error => {
                    console.log(error);
                });

                setReceiverNickname(parsedURL.msgTo);
                setUserNickname(nickname);
            }
        })();
        
    }, [id,token]);

    function parseURL(url) {
        const searchParams = new URLSearchParams(url.split('?')[1]);
        const channel = searchParams.get('channel');
        const msgTo = searchParams.get('msgTo');
        const newChat = searchParams.get('newChat');

        return {
            channel,
            msgTo,
            newChat
        };
    }

    useEffect(() => {
        
        socket.emit('join', sender_id);

        socket.on("private-message-received", ({ sender, receiver, content, isNew, timestamp }) => {
            const messageData = {
                sender: sender,
                receiver: receiver,
                content: content,
                isNew: isNew,
                timestamp: timestamp
            };
            if (isNew) {
                
                window.location.href = `/`;
                
                
            }else{
                setMessages(prevMessages => [...prevMessages, messageData]);
            }
            
            
        });

        return () => {
            socket.off("private-message-received");
        };
        
    }, [sender_id]);
    
    const handleMsgSend = () => {
        const isFirstCharBackslash = msg.trim().startsWith("/");
        if (!isFirstCharBackslash) {
            socket.emit("send-private-message", {
                sender : id,
                receiver : receiver_id,
                content: msg,
                timestamp: new Date().toISOString()
            });

            const messageData = {
                sender: id,
                receiver: receiver_id,
                content: msg,
                timestamp: new Date().toISOString()
            };

            setMessages(prevMessages => [...prevMessages, messageData]);

            (async () => {
                await send_msg(token, {
                    sender: id,
                    receiver: receiver_id,
                    content: msg
                });
            })();

            setMsg("");
        }else{
            window.location.href = "/commands?command=" + msg.trim().substring(1);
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
    

    return (
        <div className="p-3">
            <div className="r-c rightPanelStyle">
                <div style={{display:"flex", flexDirection:"column"}}>
                    {messages.map((msg, index) => (
                        <div key={index} className={`message-row ${msg.sender === id ? 'sender' : 'receiver'}`}>
                            <div className="message-bubble">
                                <div className="nickname-timestamp">
                                    <NicknameDisplay userId={msg.sender} token={token} />
                                    <span className="text-muted">{formatTimestampToFrench(msg.timestamp)}</span>
                                </div>
                                <p>{msg.content}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            <div className="input-group gap-2" onKeyDown={handleKeyDown}>
                <input type="text" className="form-control" placeholder="Message" name="msg" value={msg} onChange={handleInputChange}/>
                <button className="button-send" style={{color:"white"}} onClick={handleMsgSend}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="25" height="25" className="bi bi-send-fill" viewBox="0 0 16 16" fill="currentColor">
                        <path d="M15.964.686a.5.5 0 0 0-.65-.65L.767 5.855H.766l-.452.18a.5.5 0 0 0-.082.887l.41.26.001.002 4.995 3.178 3.178 4.995.002.002.26.41a.5.5 0 0 0 .886-.083zm-1.833 1.89L6.637 10.07l-.215-.338a.5.5 0 0 0-.154-.154l-.338-.215 7.494-7.494 1.178-.471z"/>
                    </svg>
                </button>
            </div>
        </div>
    );
};

export default MessagePrivate;
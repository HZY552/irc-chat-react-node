import axios from "axios";
import Cookies from "js-cookie";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from 'react-router-dom';
import io from "socket.io-client";

const SERVER = "http://localhost:4000";

function Index() {
    const [msg, setMsg] = useState("");
    const [messages, setMessages] = useState([]);
    const [isButtonDisabled, setIsButtonDisabled] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();
    const socket = useRef(null);
    const [received, setReceived] = useState("");
    const [list_msg_private, setListmsgPrivate] = useState([]);
    
    useEffect(() => {
        const token = Cookies.get("_token");
        if (!token) {
            setError("No session token found. Please login.");
            navigate("/login");
        }

        axios.post(`${SERVER}/message/get_all_msg_private`, {}, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(response => {
            setListmsgPrivate(response.data.list_msg);
        })
        .catch(error => {
            const message = error.response?.data?.message || error.message;
            setError(message);
            if (message === "Session expired or not valid") {
                navigate("/login");
            }
        });
    }, [navigate]);

    useEffect(() => {
        socket.current = io(SERVER);

        const nickname = Cookies.get("_nickname");
        if (nickname) {
            socket.current.emit("register-user", nickname);
        } else {
            setError("Please login first");
        }
        
        // 监听消息
        socket.current.on('message-received', (data) => {
            setMessages(prevMessages => [...prevMessages, data]);
        });

        socket.current.on("error", (errorMessage) => {
            setError(errorMessage);
        });

        return () => {
            if (socket.current) {
                socket.current.disconnect();
            }
        };
    }, []);


    const checkSession = useCallback(() => {
        const token = Cookies.get("_token");
        if (!token) {
            setError("No session token found. Please login.");
            navigate("/login");
        }

        axios.post(`${SERVER}/authenticateToken`, {}, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(response => {
            console.log(response.data);
        })
        .catch(error => {
            const message = error.response?.data?.message || error.message;
            setError(message);
            if (message === "Session expired or not valid") {
                navigate("/login");
            }
        });
    },[navigate]);

    useEffect(() => {
        checkSession();
    }, [checkSession]);

    useEffect(() => {
        setIsButtonDisabled(msg.trim() === "");
    }, [msg]);

    const handleInputChange = (e) => {
        setMsg(e.target.value);
    };

    const handleButtonClick = () => {
        const nickname = Cookies.get("_nickname");
        if (nickname && msg.trim()) {
            const messageData = {
                sender: nickname,
                receiver: received,
                content: msg,
            };
            
            const isFirstCharBackslash = msg.trim().startsWith("/");
            if (!isFirstCharBackslash) {
                if (received !== "" && received !== undefined && received !== nickname) {
                    socket.current.emit('send-message', messageData);
                    setMessages(prevMessages => [...prevMessages, messageData]);
                    setMsg("");
                    saveMessage(messageData);
                }else{
                    setError("Need set channel : /msg nickname or /create channel name or /join channel");
                }
            } else {
                const command = msg.trim().substring(1);
                const username = command.split(" ")[1];
                setReceived(username);
                setMsg("");
            }
        } else {
            setError("Please provide a valid message. or receiver is not valid or empty.");
        }
        
    };

    const saveMessage = (messageData) => {
        axios.post(`${SERVER}/message/send_msg_private`, messageData)
        .then(response => {
            //console.log(response.data.msg);
        })
        .catch(error => {
            setError(error.response?.data?.message || error.message);
        });
    };

    const handleClearError = () => {
        setError("");
    };

    const changeMsgPrivate = (user) => {
        const token = Cookies.get("_token");
        if (!token) {
            setError("No session token found. Please login.");
            navigate("/login");
        }

        axios.post(`${SERVER}/message/get_msg_BySenderOrReceiver`, {
            user : user
        }, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(response => {
            setMessages(response.data);
            setReceived(user);
        })
        .catch(error => {
            const message = error.response?.data?.message || error.message;
            setError(message);
            if (message === "Session expired or not valid") {
                navigate("/login");
            }
        });
    }

    return (
        <div className="d-flex flex-row justify-content-center align-content-center w-100-f background-main">
            <div className="list-channel">
                <h3 className="text-white"> list-channel</h3>
                <div className="msg-private">
                    <p className="text-white">Message Private</p>
                    {list_msg_private.map((user,index)=> (
                        <button key={index} onClick={() => changeMsgPrivate(user)}>{user}</button>
                    ))}
                </div>
            </div>
            <div className="w-100">
        <div className="d-flex">
            {error && (
                <div className="error-box show">
                    <p className="text-white">{error}</p>
                    <button type="button" className="close" onClick={handleClearError}>
                        <span>&times;</span>
                    </button>
                </div>
            )}
            <div className="d-flex" id="send_div">
                <div className="d-flex">
                    <div className="div-msg">
                        {messages.length === 0 ?
                        <nav className="text-white init-nav">
                            <li>
                                <div className="p-3 mb-2 bg-success text-white" role="alert">
                                    /nickname <span className="text-primary p-1">nickname:</span>
                                    define the nickname of the user on the server.
                                </div>
                            </li>
                            <li>
                                <div className="p-3 mb-2 bg-success text-white" role="alert">
                                    /list<span className="text-primary p-1">[string] :</span>
                                    list the available channels from the server. If string is specified, only displays those whose name contains the string.
                                </div>
                            </li>
                            <li>
                                <div className="p-3 mb-2 bg-success text-white" role="alert">
                                    /create<span className="text-primary p-1">channel :</span>
                                    create a channel with the specified name.
                                </div>
                            </li>
                            <li>
                                <div className="p-3 mb-2 bg-danger text-white" role="alert">
                                    /delete<span className="text-primary p-1">channel :</span>
                                    delete the channel with the specified name.
                                </div>
                            </li>
                            <li>
                                <div className="p-3 mb-2 bg-success text-white" role="alert">
                                    /join<span className="text-primary p-1">channel :</span>
                                    join the specified channel.
                                </div>
                            </li>
                            <li>
                                <div className="p-3 mb-2 bg-warning text-white" role="alert">
                                    /quit<span className="text-primary p-1">channel :</span>
                                    quit the specified channel.
                                </div>
                            </li>
                            <li>
                                <div className="p-3 mb-2 bg-success text-white" role="alert">
                                    /users
                                    list the users currently in the channel.
                                </div>
                            </li>
                            <li>
                                <div className="p-3 mb-2 bg-success text-white" role="alert">
                                    /msg <span className="text-primary p-1">nickname message:</span>
                                    send a private message to the specified nickname.
                                </div>
                            </li>
                            <li>
                                <div className="p-3 mb-2 bg-success text-white" role="alert">
                                    message:
                                    send a message to all the users on the channel.
                                </div>
                            </li>
                        </nav>
                        : (
                            messages.map((msg, index) => (
                                <p key={index} style={{ backgroundColor: msg.sender === Cookies.get("_nickname") ? 'white' : 'blue', color: msg.sender === Cookies.get("_nickname") ? 'black' : 'white' }}>{msg.content}</p>
                            ))
                        )}
                    </div>
                </div>
            </div>
            <div className="d-flex" id="send_div">
                <div className="d-flex">
                    <div className="div-msg">
                        {/* {message_received.map((msg, index) => (
                            <p className="r-s" key={index}>{msg.sender + " : " + msg.content}</p>
                        ))} */}
                    </div>
                </div>
            </div>
            <input
                type="text"
                className="form-control2"
                placeholder="Message"
                value={msg}
                name="msg"
                onChange={handleInputChange}
            />
            <button
                className="button-control"
                type="button"
                onClick={handleButtonClick}
                disabled={isButtonDisabled}>
                Send
            </button>
        </div>
        </div>
        </div>
    );
}

export default Index;

import axios from "axios";
import Cookies from "js-cookie";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from 'react-router-dom';
import io from "socket.io-client";
import logoutButton from './logout.png'

const SERVER = "http://localhost:4000";

function Index() {
    const [msg, setMsg] = useState("/init");
    const [messages, setMessages] = useState([]);
    const [isButtonDisabled, setIsButtonDisabled] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();
    const socket = useRef(null);
    const [received, setReceived] = useState("");

    const get_messages_by_user = (nickname) => {
        axios.get(`${SERVER}/message/get_all_msg_private?user=${encodeURIComponent(nickname)}`)
        .then(response => {
            setMessages(prevMessages => [...prevMessages, ...response.data]);
            console.log(response.data);
        })
        .catch(error => {
            setError(error.response?.data?.message || error.message);
        });
    };

    

    useEffect(() => {get_messages_by_user(Cookies.get("_nickname"));}, []);
    

    useEffect(() => {
        // 初始化socket连接
        socket.current = io(SERVER);

        // 注册用户
        const nickname = Cookies.get("_nickname");
        if (nickname) {
            socket.current.emit("register-user", nickname);
        } else {
            setError("Please login first");
        }
        
        // 监听消息
        socket.current.on('message-received', (data) => {
            //console.log('Message received:', data);
            setMessages(prevMessages => [...prevMessages, data]);
        });

        socket.current.on("error", (errorMessage) => {
            setError(errorMessage);
        });

        // 组件卸载时清理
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
            return;
        }

        axios.post(`${SERVER}/authenticateToken`, {}, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(response => {
            //console.log(response.data);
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
        // 检查会话有效性
        checkSession();
    }, [checkSession]);

    useEffect(() => {
        // 更新发送按钮状态
        setIsButtonDisabled(msg.trim() === "");
        
    }, [msg]);

    const handleInputChange = (e) => {  
        setMsg(e.target.value);
        };

    const ActualDate = () => {
        const currentDate = new Date();
        const formattedDate = `${currentDate.toLocaleDateString()} ${currentDate.toLocaleTimeString()}`;
        return (
            <span className="date">{formattedDate}</span>
        );
    };

    const handleButtonClick = () => {
        const nickname = Cookies.get("_nickname");
        if (nickname && msg.trim()) {
            const messageData = {
                sender: nickname,
                receiver: received, // 仅作示例，实际应用中receiver应动态指定
                content: msg,
            };
            
            const isFirstCharBackslash = msg.trim().startsWith("/");
            if (!isFirstCharBackslash) {
                //saveMessage(messageData);
                console.log("Command not ok");
                console.log(received);
                if (received !== "" && received !== undefined && received !== nickname) {
                    socket.current.emit('send-message', messageData);
                    setMessages(prevMessages => [...prevMessages, messageData]);
                    setMsg(""); // 清空输入框
                    saveMessage(messageData);
                }
                
                
            } else {
                
                // Perform actions based on the command

                console.log("Command ok");
                const command = msg.trim().substring(1);
                const username = command.split(" ")[1];
                setReceived(username);
                console.log(received);
                console.log(username);
                setMsg("");
            }
                
            
        } else {
            setError("Please provide a valid message. or receiver is not valid or empty.");
        }
        
    };

    useEffect(() => {
        const enterButton = (ev) => {
            if (!isButtonDisabled){
                if (ev.key === "Enter" && !ev.shiftKey) { // Also checking if Shift is not pressed
                    ev.preventDefault(); // Prevent default action if needed (e.g., form submission)
                    handleButtonClick();
                }
            }
        };
    
        // Attach the event listener to the document to capture all Enter key presses
        document.addEventListener('keydown', enterButton, false);
    
        // Cleanup function to remove the event listener when the component unmounts or re-renders
        return () => {
            document.removeEventListener('keydown', enterButton, false);
        };
    }, [handleButtonClick,]);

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
        navigate("/login");
    };

    return (
        <div className="d-flex flex-row justify-content-center align-content-center w-100-f background-main">
            <div className="list-channel">
                <h1 > list-channel</h1>
                <button className="channel">
                    Channel1
                </button>
                <button className="channel">
                    Channel2
                </button>
                <button className="logoutButton" onClick={() => navigate('/logout')}>
                    <img src={logoutButton} style={{ width: '30px', height: '30px'}}/>
                </button>
            </div>
        <div className="w-100">
            

        <div className="d-flex">
            {error && (
                    <div className={`error-box ${error ? 'show' : ''}`}>
                        <div className="error-container">
                            <div className="error-button-container">
                                <button className="error-button btn btn-secondary" onClick={handleClearError}>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor"
                                        className="bi bi-x-lg" viewBox="0 0 16 16">
                                        <path
                                            d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z"/>
                                    </svg>
                                </button>
                            </div>
                            <p>Identify yourself</p>
                        </div>
                    </div>
                  )}
            <div className="d-flex" id="send_div">
                <div className="d-flex">
                    <div className="div-msg">
                        {messages.map((msg, index) => (
                            <p key={index} style={{ backgroundColor: msg.sender === Cookies.get("_nickname") ? 'white' : 'blue', color: msg.sender === Cookies.get("_nickname") ? 'black' : 'white' }}>{msg.content}</p>
                        ))}
                        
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
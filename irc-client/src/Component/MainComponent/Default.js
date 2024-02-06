import axios from "axios";
import Cookies from "js-cookie";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from 'react-router-dom';
import io from "socket.io-client";

const SERVER = "http://localhost:4000";

function Index() {
    const [msg, setMsg] = useState("");
    const [message_send, setMessage_send] = useState([]); // [message, setMessage]
    const [message_received, setMessage_received] = useState([]); // [message, setMessage]
    const [isButtonDisabled, setIsButtonDisabled] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();
    const socket = useRef(null);
    const [nickname, setNickname] = useState("");

    const handleInputNickname = (e) => {
        const { name, value } = e.target;

        if (name === "nickname") {
            setNickname(value);
        }
    };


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
            console.log('Message received:', data);
            setMessage_received(prevMessages => [...prevMessages, data]);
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
        // 检查会话有效性
        checkSession();
    }, [checkSession]);

    useEffect(() => {
        // 更新发送按钮状态
         const isValid = nickname.trim() !== "";
        setIsButtonDisabled(!isValid);
    }, [msg]);

    const handleInputChange = (e) => {
        setMsg(e.target.value);
    };

    const handleButtonClick = () => {
        const nickname = Cookies.get("_nickname");
        if (nickname && msg.trim()) {
            const messageData = {
                sender: nickname,
                receiver: "ZEYU hou2#151", // 仅作示例，实际应用中receiver应动态指定
                content: msg
            };
            
            socket.current.emit('send-message', messageData);

            setMessage_send(prevMessages => [...prevMessages, messageData]);
            setMsg(""); // 清空输入框
        } else {
            setError("Please provide a valid message.");
        }
    };

    const handleClearError = () => {
        setError("");
    };

    return (
        <div className="d-flex">
                {error && (
                    <main className="form-signin w-100 d-flex flex-column justify-content-center align-content-center m-auto h-100-f font-login">
                        <div className="background-blur"></div>
                        <div className="w-100 element-centre d-flex flex-column justify-content-center align-content-center gap-4 background-element login-width box-border }`">
                            
                            
                            <div className="form-floating">
                                <input
                                    type="text"
                                    className="form-control"
                                    name="nickname"
                                    value={nickname}
                                    onChange={handleInputNickname}
                                    placeholder="Nom d'utilisateur"
                                    
                                />
                                <label htmlFor="floatingInput">Nom d'utilisateur</label>
                            </div>
                            <button
                                className="btn btn-primary w-40 py-2 form-button"
                                type="submit"
                                onClick={handleButtonClick}
                                disabled={isButtonDisabled}
                                >
                            Continuer
                        </button>
                        </div>
                        
                    </main>
                    
                )}

                <div className="d-flex" id="send_div">
                    <div className="d-flex">
                        <div className="div-msg">
                            {message_send.map((msg, index) => (
                                <p>{msg.receiver + " : " + msg.content}</p>
                            ))}
                        </div>
                        
                    </div>
                </div>
                <div className="d-flex" id="send_div">
                    <div className="d-flex">
                        <div className="div-msg">
                            {message_received.map((msg, index) => (
                                <p className="r-s">{msg.sender + " : " + msg.content}</p>
                            ))}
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
        );
}

export default Index;

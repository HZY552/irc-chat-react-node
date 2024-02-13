import axios from "axios";
import Cookies from "js-cookie";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from 'react-router-dom';
import io from "socket.io-client";
import logoutButton from './logout.png';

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
    const [list_channel, setListChannel] = useState([]);
    const [message_status, setMessageStatus] = useState(false);
    const [user,setUser] = useState("");
    

    const messageContainerRef = useRef(null);

    const DateConverter = ({ timestamp }) => {
        // Convert the timestamp to a Date object
        const dateObject = new Date(timestamp);
      
        // Format the date as needed
        const formattedDate = `${dateObject.toLocaleDateString()} ${dateObject.toLocaleTimeString()}`;
      
        return (
            formattedDate
        );
      };

    useEffect(() => {
        if (messageContainerRef.current) {
            messageContainerRef.current.scrollTop = messageContainerRef.current.scrollHeight;
        }
    }, [messages]);
    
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

        axios.post(`${SERVER}/channel/get_channel_for_user_list`, {}, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(response => {
            setListChannel(response.data.list_channel);
        })
        .catch(error => {
            const message = error.response?.data?.message || error.message;
            setError(message);
            if (message === "Session expired or not valid") {
                navigate("/login");
            }
        });

        axios.post(`${SERVER}/user/get_user_info`, {}, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(response => {
            setUser(response.data);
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
            let sender = data.sender;
        
            setReceived(sender);
            
                
            setListmsgPrivate(prevList => {
                const newList = new Set(prevList);
                newList.add(sender);
                return Array.from(newList);
            });
                
            setMessages(prevMessages => [...prevMessages, data]);
        });

        socket.current.on('room-message', (data) => {
            let receiver = data.receiver;
            console.log("room-message",data);
            //setReceived(sender);
                
            // setListChannel(prevList => {
            //     const newList = new Set(prevList);
            //     newList.add(receiver);
            //     return Array.from(newList);
            // });
                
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
                Authorization: `Bearer ${Cookies.get("_token")}`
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

    function isIncluded(list, value){
        const update_list = [];
        for (var i in list ) {
            if (list[i].includes(value)){
                update_list.push(list[i]);
            }
        }
        return update_list;

    }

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
                //需要监测是private msg还是channel msg
                if (message_status === true){
                    if (received !== "" && received !== undefined && received !== nickname) {
                        socket.current.emit('send-message', messageData);
                        setMessages(prevMessages => [...prevMessages, messageData]);
                        setMsg("");
                        saveMessage(messageData);
                    }else{
                        setError("Need set channel : /msg nickname or /create channel name or /join channel");
                    }
                }else{

                    const msg_channel = {
                        sender: nickname,
                        receiver: Cookies.get("_channel"),
                        content: msg,
                    };
                    // channel msg
                    
                    socket.current.emit("send-message-to-room", msg_channel);
                    setMessages(prevMessages => [...prevMessages, msg_channel]);
                    setMsg("");
                    saveMessage(msg_channel);
                }
                
            } else {
                //commandes
                const cmd = msg.trim().substring(1);
                const commande = cmd.split(" ")[0];

                const token = Cookies.get("_token");

                if (!token) {
                    setError("No session token found. Please login.");
                    window.location.href = "/login";
                }
                
                switch (commande) {
                    case "msg":
                        setMessageStatus(true);
                        let user_name = cmd.split(" ")[1];

                        axios.post(`${SERVER}/user/check_userEx`, {nickname: user_name},{headers: {
                            Authorization: `Bearer ${Cookies.get("_token")}`
                        }}).then(response => {
                            if (list_msg_private.includes(user_name)){
                                if (received !== null || received !== undefined || received !== ""){
                                    setReceived("");
                                }
                                setReceived(user_name);
                                changeMsgPrivate(user_name);
                            }else{
                                if (!list_msg_private.includes(user_name)){
                                    setListmsgPrivate(prevList => [...prevList, user_name]);
                                }
                                if (received !== null || received !== undefined || received !== ""){
                                    setReceived("");
                                }
                                setReceived(user_name);
                                const messageData = {
                                    sender: user_name,
                                    receiver: "system",
                                    content: "First msg",
                                };
                                setMessages(prevMsg => [...prevMsg,messageData]);
                                //changeMsgPrivate(user_name);
                            }
                            
                        }).catch(error => {
                            setError("User not found!");
                        });
                        break;
                    case "create":
                        setMessageStatus(false);
                        let channel_name = cmd.split(" ")[1];
                        axios.post(`${SERVER}/channel/create_channel`, {name: channel_name},{headers: {
                            Authorization: `Bearer ${Cookies.get("_token")}`
                        }}).then(response => {
                            alert(response.data.msg.name);
                            setListChannel(prevList => [...prevList, response.data.msg]);
                        }).catch(error => {
                            setError(error);
                        });
                        break;
                    case "join":
                        setMessageStatus(false);
                        let name = cmd.split(" ")[1];
                        axios.post(`${SERVER}/channel/join_channel`, {name: name},{headers: {
                            Authorization: `Bearer ${Cookies.get("_token")}`
                        }}).then(response => {
                            alert(response.data.msg.name);
                            setListChannel(prevList => [...prevList, response.data.msg]);
                        }).catch(error => {
                            setError(error);
                        });
                        break;
                    case "list":
                        let channel_list = cmd.split(" ")[1];
                        axios.post(`${SERVER}/channel/get_channel_list`, {},  { // Empty data object if no data needs to be sent
                            headers: {
                                Authorization: `Bearer ${Cookies.get("_token")}`
                            }
                        }).then(response => {
                            alert("Channel listed successfully");
                            // Assuming response.data.list_channel contains the list of channels
                            // Update your state accordingly
                            if(channel_list === undefined){
                                console.log(response.data.list_channel);
                            }else{
                                console.log(isIncluded(response.data.list_channel,channel_list));
                            }

                        }).catch(error => {
                            setError("Command List not found or error fetching channels!");
                        });
                        break;
                    case "delete":
                        let channel_delete = cmd.split(" ")[1];
                        axios.delete(`${SERVER}/channel/delete_channel`, {
                            headers: {
                            Authorization: `Bearer ${Cookies.get("_token")}`
                            },
                            data: { name: channel_delete }
                          }).then(response => {
                            alert("Channel deleted successfully");
                            setListChannel(prevList => prevList.filter(channel => channel.name !== channel_delete));
                        }).catch(error => {
                            setError("Channel not found or deletion failed");
                        });
                        break;
                    case "quit":
                        let leaveChannelName = cmd.split(" ")[1];
                        axios.post(`${SERVER}/channel/quit_channel`, { name: leaveChannelName }, { headers: { Authorization: `Bearer ${Cookies.get("_token")}` } })
                            .then(response => {
                                alert(`Successfully left ${leaveChannelName}`);
                                setListChannel(prevList => prevList.filter(channel => channel.name !== leaveChannelName));
                            })
                            .catch(error => {
                                console.error("Error leaving channel:", error);
                                setError("Error leaving channel! Check the console for details.");
                            });
                        break;
                    default:
                        setError("Command not found");
                        break;
                }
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
    }, [handleButtonClick,isButtonDisabled]);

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
        //navigate("/login");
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
            setMessageStatus(true);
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

    

    const changeChannel = (channel_id) => {
        setMessageStatus(false);
        socket.current.emit("create-room", channel_id);
        setMessages([]);
        setMessages(prevMessages => [...prevMessages, {sender: Cookies.get("_nickname"), content: "Join channel : " + channel_id}]);
        Cookies.set("_channel", channel_id);
    }

    return (
        <div className="d-flex flex-row justify-content-center align-content-center w-100-f background-main">
            
            <div className="list-channel">
                <div>
                    <p className="text-white">{user.nickname}</p>
                    <p className="text-white">{user.email}</p>
                </div>
                <button className="logoutButton" onClick={() => navigate('/logout')}>
                    <img alt="" src={logoutButton} style={{ width: '30px', height: '30px'}}/>
                </button>
                <h3 className="text-white"> list-message</h3>
                <div className="msg-private">
                    {list_msg_private.map((user,index)=> (
                        <button key={index} onClick={() => changeMsgPrivate(user)}>{user}</button>
                    ))}
                </div>
                <h3 className="text-white"> list-channel</h3>
                <div className="msg-private">
                    {list_channel.map((channel,index)=> (
                        <button key={index} onClick={() => changeChannel(channel._id)}>{channel.name}</button>
                    ))}
                </div>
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
                            <p>{error}</p>
                        </div>
                    </div>
                )}
            <div className="d-flex" id="send_div">
                <div className="d-flex">
                    <div className="div-msg" ref={messageContainerRef}>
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
                                <p key={index} className={msg.sender === Cookies.get("_nickname") ? 'me' : 'other'}>
                                    <span className={msg.sender === Cookies.get("_nickname") ? 'IDme' : 'IDother'}>
                                    {msg.sender}
                                    </span>
                                    {' '}
                                    <span className="date"><DateConverter timestamp={msg.timestamp} /></span>
                                    <br/>
                                    <span className={msg.sender === Cookies.get("_nickname") ? 'messages-me' : 'messages-other'}>
                                    {msg.content}
                                    </span>
                                </p>
                            ))
                            
                        )}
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
import axios from "axios";
import Cookies from "js-cookie";
import React, { useEffect, useState } from "react";
import { useNavigate } from 'react-router-dom';
import io from "socket.io-client";

const SERVER = "http://localhost:4000";

function Index(){
    const [msg, setMsg] = useState("");
    const [isButtonDisabled, setIsButtonDisabled] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        if (name === "msg") {
            setMsg(value);
        }
    };

    const handleClearError = () => {
        if (error === "Please login first"){
            redirect_to_login();
        }
        setError("");
    };

    const checkSession = () => {

        const token = Cookies.get("_token");
        console.log(token);

        axios.post("http://localhost:4000/authenticateToken",{},{
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
            .then(response => {
                console.log(response.data);
            })
            .catch(error => {
                if (error.response && error.response.data && error.response.data.message) {
                    const errorMessage = error.response.data.message;
                    setError(errorMessage);
                } else {
                    setError(error.message);
                }
        })
    };

    const handleButtonClick = () => {
        const socket = io(SERVER);
        const userId = Cookies.get("userId");
        if (userId !== undefined && userId !== "") {
            socket.emit("send-message", {
                sender : "user1",
                receiver : "user2",
                content : msg,
                channel : "Private"
            });
    
            socket.on("message-sent", () => {
                axios.post("http://localhost:4000/message/send_msg_private", {
                    sender: "user1",
                    receiver: "user2",
                    content: msg,
                    channel: "Private"
                }, {
                    withCredentials: false
                })
                    .then(response => {
                        console.log(response.data);
                    })
                    .catch(error => {
                        if (error.response && error.response.data && error.response.data.message) {
                            const errorMessage = error.response.data.message;
                            setError(errorMessage);
                        } else {
                            setError(error.message);
                        }
                })
            });
    
            socket.on("error", (errorMessage) => {
                setError(errorMessage);
            });
    
            socket.on("disconnect", () => {
                // Handle the disconnection from the server
                console.log("Disconnected from server");
                // Add any additional logic here
            });
    
            setMsg("");
        }else{
            setError("Please login first");
        }

        
    };

    const redirect_to_login = () => {
        navigate("/login");
    }

    useEffect(() => {
        const isValid =
            msg.trim() !== "";
        setIsButtonDisabled(!isValid);
        checkSession();
    }, [msg]);


    return (
        <div className="d-flex ">
            {error && (
                <div className={`error-box ${error ? 'show' : ''}`}>
                    <p className="text-white">{error}</p>
                    <button
                        type="button"
                        className="close"
                        onClick={handleClearError}
                    >
                        <span>&times;</span>
                    </button>
                </div>
            
            )}
            <div className="d-flex">
                <p className="text-white">T-JSF-600-PAR_17</p>
            </div>
            <input
                type="text"
                className="form-control2"
                placeholder="Message"
                value={msg}
                name="msg"
                onChange={handleInputChange}
            ></input>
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
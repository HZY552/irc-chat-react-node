import axios from "axios";
import React, { useEffect, useState } from "react";
import io from "socket.io-client";

const SERVER = "http://localhost:4000";


function Index(){
    const [msg, setMsg] = useState("");
    const [isButtonDisabled, setIsButtonDisabled] = useState(true);
    const [error, setError] = useState("");

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        if (name === "msg") {
            setMsg(value);
        }
    };

    const handleClearError = () => {
        setError("");
    };

    const handleButtonClick = () => {
        const socket = io(SERVER);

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
    };

    useEffect(() => {
        const isValid =
            msg.trim() !== "";;
        setIsButtonDisabled(!isValid);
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
                className="form-control"
                placeholder="Message"
                value={msg}
                name="msg"
                onChange={handleInputChange}
            ></input>
            <button
                className="btn btn-lg btn-primary btn-block"
                type="button"
                onClick={handleButtonClick}
                disabled={isButtonDisabled}>
                Send
            </button>
        </div>
    );
}

export default Index;
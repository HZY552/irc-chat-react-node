import React, { useEffect, useState } from 'react';
import socketClient from "socket.io-client";
import IndexComponent from "./Component/IndexComponent";
import RegisterComponent from "./Component/RegisterComponent";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import LoginComponent from "./Component/LoginComponent";
import ChannelComponent from "./Component/ChannelComponent";


const SERVER = "http://192.168.56.1:4000";

function App() {
  // Initialize state to store messages for each channel
  const [channelMessages, setChannelMessages] = useState({});
  console.log(channelMessages)
  useEffect(() => {
    console.log("Connecting to the server...");
    const socket = socketClient(SERVER);

    socket.on('user-connected', () => {
      console.log(`Connected to the server`);

      // send msg test
      socket.emit("send-message", {
        sender: "user1",
        receiver: "user2",
        content: "Hello, this is a test message from WebSocket",
        channel: "general" // Specify the channel for the message
      });
    });

    // Listen to server responses => socket.emit
    socket.on("message-sent", (data) => {
      console.log("Server response:", data.message);
      console.log("Sender:", data.sender);
      console.log("Receiver:", data.receiver);
      console.log("Message content:", data.content);
    });

    socket.on("message-received", (data) => {
      console.log("Received message:", data.sender, data.content);
      
      // Update the state with the received messages for the specific channel
      setChannelMessages((prevMessages) => {
        const channel = data.channel || "general"; // Use 'general' if no channel is specified
        const newMessages = [...(prevMessages[channel] || []), data];
        return { ...prevMessages, [channel]: newMessages };
      });
    });

    // Disconnect when the React component unmounts
    return () => {
      console.log("Disconnecting from the server...");
      socket.disconnect();
    };
  }, []);

  return (
    <div className="App h-100-f">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<IndexComponent />}></Route>
          <Route path="/register" element={<RegisterComponent />} />
          <Route path="/login" element={<LoginComponent />} />
          <Route path="/channels" element = {<ChannelComponent />} />
        </Routes>
      </BrowserRouter>
    </div>

  );
}

export default App;


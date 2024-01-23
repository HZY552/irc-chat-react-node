import React, { useEffect, useState } from 'react';
import socketClient from "socket.io-client";

const SERVER = "http://0.0.0.0:4000";

function App() {
  // Initialize state to store messages for each channel
  const [channelMessages, setChannelMessages] = useState({});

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
    <div className="App">
      {Object.keys(channelMessages).map((channel) => (
        <div key={channel}>
          <h1>{channel} Channel Messages:</h1>
          <ul>
            {channelMessages[channel].map((message, index) => (
              <li key={index}>
                <strong>{message.sender}:</strong> {message.content}
              </li>
            ))}
          </ul>
        </div>
      ))}

    </div>
  );
}

export default App;

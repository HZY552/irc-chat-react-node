import React, { useEffect } from 'react';
import socketClient from "socket.io-client";

const SERVER = "http://0.0.0.0:4000";

function App() {
  useEffect(() => {
    console.log("Connecting to the server...");
    const socket = socketClient(SERVER);

    socket.on('user-connected', () => {
      console.log(`Connected to the server`);

      // send msg test
      socket.emit("send-message", {
        sender: "user1",
        receiver: "user2",
        content: "Hello, this is a test message from WebSocket"
      });
    });

    // Écoutez les réponses du serveur => socket.emit
    socket.on("message-sent", (data) => {
      console.log("Server response:", data.message);
      console.log("Sender:", data.sender);
      console.log("Receiver:", data.receiver);
      console.log("Message content:", data.content);
    });

    socket.on("message-received", (data) => {
      console.log("接收到消息:", data.sender, data.content);
      // 在这里可以处理接收到的消息
    });

    // disconnecting 在 react组件注销的时候
    return () => {
      console.log("Disconnecting from the server...");
      socket.disconnect();
    };
  }, []);


  return (
      <div className="App"></div>
  );
}

export default App;

const express = require('express');
const session = require('express-session');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const routes = require('./routes');
const connectDB = require('./config/db');
require('dotenv').config();

const app = express();
const server = http.createServer(app);

// Autoriser cors
const corsOptions = {
    origin: 'http://localhost:4001', // React
    methods: ['GET', 'POST', 'DELETE']
};

app.use(cors(corsOptions));
app.use(session({
    secret: 'REDACTED',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true, // 减少客户端脚本XSS攻击的机会
        secure: false, // 在HTTPS环境中使用cookie
        maxAge: 3600000, // 设置cookie过期时间
    },
}));
app.use(routes);

const PORT = 4000;
const STATIC_CHANNELS = ['global_notifications', 'global_chat'];

const io = socketIo(server, {
    cors: {
        origin: 'http://localhost:4001',
        methods: ['GET', 'POST']
    }
});

connectDB().then(() => {
    console.log('Database connected successfully');
    // socket.emit('database-connected', 'Database connected successfully');
    // Listen port
    server.listen(PORT, () => {
        console.log(`listening on *:${PORT}`);
    });
}).catch((err) => {
    console.error('Database connection failed:', err);
    // socket.emit('database-connected', 'Database connected successfully' + err);
    process.exit(1);
});

io.on('connection', (socket) => {
    console.log('new client connected');

    // 假设客户端在连接后发送其用户ID
    socket.on("register-user", (user_nickname) => {
        socket.join(user_nickname); // 将用户加入以其ID命名的房间
        console.log(`User ${user_nickname} has joined`);
    });

    socket.on("send-message", (data) => {
        const { sender, receiver, content } = data;
        console.log("Message received on server:", data);

        // Emit the message only to the receiver by using their room (userId)
        io.to(receiver).emit("message-received", { sender, content, receiver });
        
        // Emit a confirmation message to the sender
        socket.emit("message-sent", { sender, content, receiver, message: "Message sent successfully" });
    });

    socket.on("get-messages", (user_nickname) => {
        // Retrieve messages from the database or any other source
        // For demonstration, assume `messages` is the data you retrieved
        const messages = []; // Replace with actual retrieval logic

        // Emit the retrieved messages back to the requester
        socket.emit("messages-retrieved", messages);
    });

    // 创建房间
    socket.on("create-room", (roomName) => {
        socket.join(roomName);
        console.log(`Room ${roomName} has been created and user joined`);
    });

    // 加入房间
    socket.on("join-room", (roomName) => {
        socket.join(roomName);
        console.log(`User joined room ${roomName}`);
    });

    // 离开房间
    socket.on("leave-room", (roomName) => {
        socket.leave(roomName);
        console.log(`User left room ${roomName}`);
    });

    socket.on("send-message-to-room", (data) => {
        const { receiver, content, sender } = data;
        console.log("Message received from room:", content);
        console.log("Room name:", receiver);
        // 向房间内的所有客户端广播消息（不包括发送者）
        socket.to(receiver).emit("room-message", {sender, content, receiver});
        // 如果需要包括发送者，可以使用 io.in(roomName).emit("room-message", message);
        console.log(`Message sent to room ${receiver}:`, content);
    });

    socket.on("room-message", (message) => {
        console.log("Message received from room:", message);
        // 在客户端做适当的处理，比如显示消息等
    });
});





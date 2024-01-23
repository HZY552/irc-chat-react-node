const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const routes = require('./routes');
const connectDB = require('./config/db'); // 导入数据库连接函数
require('dotenv').config();

const app = express();
const server = http.createServer(app);
app.use(routes);
const dbConnection = connectDB();

const PORT = process.env.PORT;
const STATIC_CHANNELS = process.env.STATIC_CHANNELS;

const io = socketIo(server, {
    cors: {
        origin: process.env.ORIGIN_REACT,
        methods: process.env.METHODS
    }
});

io.on('connection', (socket) => {

    console.log('new client connected');
    socket.emit('user-connected', null); // 使用 'connect' 事件触发连接

    socket.on("send-message", (data) => {
        const { sender, receiver, content } = data;

        io.emit("message-received", { sender, content, receiver });
        io.emit("message-sented", { sender, content, receiver });
        
        socket.emit("message-sent", { sender, content, receiver, message: "Message received and saved successfully" });

    });
});

server.listen(PORT, () => {
    console.log(`listening on *:${PORT}`);
});







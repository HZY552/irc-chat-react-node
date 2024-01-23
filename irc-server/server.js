const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const indexRouter = require('./routes/index');
const messageRouter = require('./routes/messageRoutes');
const adminRoutes = require('./routes/adminRoutes');
const connectDB = require('./config/db');
require('dotenv').config();

const app = express();
const server = http.createServer(app);

// Autoriser cors
const corsOptions = {
    origin: 'http://0.0.0.0:4001', // React应用的URL和端口
    methods: ['GET', 'POST']
};

app.use(cors(corsOptions));
app.use(indexRouter);
app.use('/admin', adminRoutes);
app.use('/message', messageRouter);

const PORT = 4000;
const STATIC_CHANNELS = ['global_notifications', 'global_chat'];

const io = socketIo(server, {
    cors: {
        origin: 'http://0.0.0.0:4001',
        methods: ['GET', 'POST']
    }
});

connectDB().then(() => {
    console.log('Database connected successfully');

    // 开始监听端口
    server.listen(PORT, () => {
        console.log(`listening on *:${PORT}`);
    });
}).catch((err) => {
    console.error('Database connection failed:', err);
    process.exit(1);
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





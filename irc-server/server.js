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
    methods: ['GET', 'POST']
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
    socket.emit('user-connected', null); // 使用 'connect' 事件触发连接

    socket.on("send-message", (data) => {
        const { sender, receiver, content } = data;

        // Emit the received message to the specified receiver
        socket.to(receiver).emit("message-received", { sender, content, receiver });

        // Emit the sent message to the specified receiver
        socket.to(receiver).emit("message-sented", { sender, content, receiver });

        // Emit a confirmation message to the sender
        socket.emit("message-sent", { sender, content, receiver, message: "Message received and saved successfully" });
    });

    socket.on("get-messages", (message) => {
        // Retrieve messages from the database or any other source
        
        // Emit the retrieved messages to the client
        socket.emit("messages-retrieved", messages);
    });
});





const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.DATABASE_URL);
        console.log("MongoDB Connected");
    } catch (err) {
        console.error("Could not connect to MongoDB", err);
        throw err; // 抛出错误以便在 server.js 中捕获
    }
};

module.exports = connectDB;

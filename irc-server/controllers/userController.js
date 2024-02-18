const mongoose = require('mongoose');
const dbConnection = require('../config/db');
const User = require('../models/User');
const modelMessage = require("../models/Message");
const modelChannel = require("../models/Channel");
const jwt = require('jsonwebtoken'); // 引入jsonwebtoken
const SECRET_KEY = 'REDACTED';
const model_msg = mongoose.model('message', modelMessage);
const model_channel = mongoose.model('channel', modelChannel);

exports.get_user_info_by_id = async (req, res, next) => {
    // const user_id = req.params.user_id;
    // try {
    //     const user_db = await modelUser.find({user_id});
    //     res.json(user_db);
    // } catch (error) {
    //     next(error);
    // }
};


exports.get_user_info = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    if (token == null) return res.sendStatus(401);
    
    try{
        const decodedToken = jwt.verify(token, SECRET_KEY);
        const userId = decodedToken.userId;
        if (userId !== undefined && userId !== "") {
            const user = await User.findById(userId);
            const user_nickname = user ? user.nickname : null;
            const user_email = user ? user.email : null;
            const user_role = user ? user.role : null;
            res.status(200).json({ nickname: user_nickname, email: user_email, role: user_role});
        }else{
            res.status(400).json({ message: 'Nickname not found' });
        }
    }catch(err){
        next(err);
    }
};

exports.check_userEx = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    if (token == null) return res.sendStatus(401);
    
    try{
        const user_nickname = req.body.nickname;
        const user = await User.findOne({ nickname : user_nickname});
        if (user._id !== undefined && user._id !== "" && user._id !== null) {
            res.status(200).json(true);
        }
    }catch(err){
        res.status(400).json(false);
    }
};

exports.get_user_channels = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    if (token == null) return res.sendStatus(401);
    
    try{
        const decodedToken = jwt.verify(token, SECRET_KEY);
        const userId = decodedToken.userId;
        const channels = await model_channel.find({ createUser : userId});
        res.status(200).json(channels);
    }catch(err){
        next(err);
    }
};

exports.get_message_count = async (req, res, next) => {
    // const authHeader = req.headers['authorization'];
    // const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    // if (token == null) return res.sendStatus(401);
    
    // try{
    //     const decodedToken = jwt.verify(token, SECRET_KEY);
    //     const userId = decodedToken.userId;
    //     if (userId !== undefined && userId !== "") {
    //         const user = await modelUser.findById(userId);
    //         const user_nickname = user ? user.nickname : null;
    //         const messageCount = await model_msg.countDocuments({ user_nickname });
    //         res.json({ messageCount });
    //     }else{
    //         res.status(400).json({ message: 'Nickname not found' });
    //     }
    // }catch(err){
    //     next(err);
    // }
};


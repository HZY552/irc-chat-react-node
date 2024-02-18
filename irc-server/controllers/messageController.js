const mongoose = require('mongoose');
const modelMessage = require("../models/Message");
const dbConnection = require('../config/db');
const model = mongoose.model('message', modelMessage);
const User = require('../models/User');
const jwt = require('jsonwebtoken'); // 引入jsonwebtoken
const SECRET_KEY = 'REDACTED';

// send Message Private
exports.send_Message_Private = async (req, res, next) => {
    const content = req.body.content;
    const sender = req.body.sender;
    const receiver = req.body.receiver;
    const channel = "private";
    try {
        const newData = new model({
            content: content,
            sender: sender,
            receiver: receiver,
            timestamp: new Date(), // Add current timestamp
            channel: channel
        });
        const savedData = await newData.save();
        res.json({
            "msg": 'Data saved successfully: ' + savedData.toString(),
        });

    } catch (err) {
        next(err);
    }
};

exports.getAll_Message_Private = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    if (token == null) return res.sendStatus(401);
    try{
        const decodedToken = jwt.verify(token, SECRET_KEY);
        const userId = decodedToken.userId;
        try {
            const messages = await model.find({ $or: [{ sender: userId }, { receiver: userId }], channel: "private" });
            const uniqueSendersAndReceivers = [...new Set([...messages.map(message => message.sender.toString()), ...messages.map(message => message.receiver.toString())])].filter(id => id !== userId.toString());
            
            const users = await User.find({
                '_id': { $in: uniqueSendersAndReceivers }
            });

            const nicknames = [...new Set(users.map(user => user.nickname))];

            res.json({list_msg : nicknames});
        } catch (err) {
            next(err);
        }
    }catch(err){
        next(err);
    }
    
};

exports.get_msg_BySenderOrReceiver = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    if (token == null) return res.sendStatus(401);
    try{
        const decodedToken = jwt.verify(token, SECRET_KEY);
        const user_connected = decodedToken.userId;
        if (user_connected !== undefined && user_connected !== ""){
            const user = req.body.user;
            console.log(user);
            try {
                // const messages = await model.find({ $or: [{ sender: user }, { receiver: user }], channel: "private" });
                const messages = await model.find({
                    $or: [
                        { $and: [{ sender: user_connected }, { receiver: user }] },
                        { $and: [{ sender: user }, { receiver: user_connected }] }
                    ],
                    channel: "private"
                });
                res.json(messages);
            } catch (err) {
                next(err);
            }
        }
        
    }catch(err){
        next(err);
    }
    
};

exports.getMessageById = async (req, res, next) => {
    const messageId = req.params.id; // 获取 URL 参数中的 id 值

    try {
        const message = await model.findById(messageId);
        res.json(message);
    } catch (err) {
        next(err);
    }
};

exports.getMessagesByReceiver = async (req, res, next) => {
    const sender = req.query.sender;
    const receiver = req.query.receiver;

    try {
        const messages = await model.find({ sender: sender,receiver: receiver });
        res.json(messages);
    } catch (err) {
        next(err);
    }
};

exports.getMessagesBySender = async (req, res, next) => {
    const sender = req.query.sender;
    const receiver = req.query.receiver;
    try {
        const messages = await model.find({ sender: sender, receiver: receiver });
        res.json(messages);
    } catch (err) {
        next(err);
    }
};

exports.getMessageByChannel = async (req,res,next) => {
    const channel = req.params.sender;

    try {
        const messages = await model.find({ channel: channel});
        res.json(messages);
    } catch (err) {
        next(err);
    }
};
const mongoose = require('mongoose');
const modelMessage = require("../models/Message");
const dbConnection = require('../config/db');
const model = mongoose.model('message', modelMessage);

// send Message Private
exports.send_Message_Private = async (req, res, next) => {
    const content = req.body.content;
    const sender = req.body.sender;
    const receiver = req.body.receiver;

    try {
        const newData = new model({
            content: content,
            sender: sender,
            receiver : receiver,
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
    try{
        const messages = await model.find();
        res.json(messages);
    }catch (err){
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
    const receiver = req.params.receiver;

    try {
        const messages = await model.find({ receiver: receiver });
        res.json(messages);
    } catch (err) {
        next(err);
    }
};

exports.getMessagesBySender = async (req, res, next) => {
    const sender = req.params.sender;

    try {
        const messages = await model.find({ sender: sender });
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
const mongoose = require('mongoose');
const modelChannel = require("../models/Channel");
const dbConnection = require('../config/db');
const model = mongoose.model('channel', modelChannel);
const auth = require("../middleware/auth");
const jwt = require('jsonwebtoken'); // 引入jsonwebtoken
const SECRET_KEY = 'REDACTED';
const User = require('../models/User');

exports.createChannel = async (req, res, next) => {
    const name = req.body.name;
    const listUser = [];
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (token == null) return res.sendStatus(401);
    const decodedToken = jwt.verify(token, SECRET_KEY);
    const userId = decodedToken.userId;
    
    if (userId !== undefined && userId !== ""){
        try {
            const user = await User.findById(userId);
            const newDate = new model({
                name : name,
                createUser : userId,
                listUser : listUser
            });
    
            const saveData = await newDate.save();
    
            res.json({
                "msg": saveData,
            });
        }catch(err){
            next(err);
        }
    }else{
        res.json({"msg" : "error"});
    }
};

exports.joinChannel = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (token == null) return res.sendStatus(401);
    const decodedToken = jwt.verify(token, SECRET_KEY);
    const userId = decodedToken.userId;
    
    try{
        const channel_name = req.body.name;
        const channel = await model.findOne({ name : channel_name });
        if (channel._id !== undefined && channel._id !== ""){
            const updateData = await model.updateOne({ name : channel_name }, { $push: { listUser: userId } });
            const check_date = await model.findOne({ name : channel_name });
            res.json({ "msg": check_date });
        }
    }catch(err){
        next(err);
    };
};

exports.get_channel_list = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (token == null) return res.sendStatus(401);
    const decodedToken = jwt.verify(token, SECRET_KEY);
    const userId = decodedToken.userId;

    if (userId !== undefined && userId !== ""){
        try {
            const channels = await model.find({ $or: [{ createUser: userId }, { listUser: { $in: [userId] } }] });
            res.json({ list_channel: channels });
        } catch(err) {
            next(err);
        }
    } else {
        res.json({ "msg": "error" });
    }
}

exports.get_channel_info = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    if (token == null) return res.sendStatus(401);
    
    try{
        const decodedToken = jwt.verify(token, SECRET_KEY);
        const channelId = decodedToken.channelId;
        if (channel !== undefined && channelId !== "") {
            const channel = await User.findById(channelId);
            const channel_name = channel ? channel.name : null;
            res.status(200).json({ name: channel_name});
        }else{
            res.status(400).json({ message: 'Channel not found' });
        }
    }catch(err){
        next(err);
    }
};


exports.getChannelByName = async (req,res,next) =>{
    const name = req.params.name;
    try{
        const channelbyname = await model.find({ name : name});
        res.json(channelbyname);
    }catch (err){
        next(err);
    }
};

exports.get_msg_channel_by_id = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    const SECRET_KEY = 'REDACTED'; // Declare the SECRET_KEY variable
    if (token == null) return res.sendStatus(401);
    const decodedToken = jwt.verify(token, SECRET_KEY);
    const userId = decodedToken.userId;
    try{
        const channel = await model.find({ $or : [{ createUser: userId }, { listUser: { $in: [userId] } }] , _id : req.body.id}); // Update 'model' to 'Channel'
        res.json({ "msg": channel });
    }catch(err){
        next(err);
    }
};
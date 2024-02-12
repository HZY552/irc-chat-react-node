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
            const user_nickname = user ? user.nickname : null;
            console.log(user_nickname);
            const newDate = new model({
                name : name,
                createUser : userId,
                listUser : listUser
            });
    
            const saveData = await newDate.save();
    
            res.json({
                "msg": "Channel created successfully: " + saveData.toString(),
            });
        }catch(err){
            next(err);
        }
    }else{
        res.json({"msg" : "error"});
    }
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
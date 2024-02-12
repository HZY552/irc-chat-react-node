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

exports.delete_Channel = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const name = req.body.name;
    const token = authHeader && authHeader.split(' ')[1];
    
    if (token == null) return res.sendStatus(401);
    const decodedToken = jwt.verify(token, SECRET_KEY);
    const userId = decodedToken.userId;
    if (userId !== undefined && userId !== ""){
        try {
            const channel = await model.findOne({ name: name, createUser: userId } );
            if (userId === channel.createUser){
                const delete_channel = await model.deleteOne({ name: name, createUser: userId });
                res.json({ list_channel: channel });
                console.log("delete_channel");
            }
        } catch(err) {
            next(err);
        }
    } else {
        res.json({ "msg": "error" });
    }
}


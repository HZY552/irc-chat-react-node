const mongoose = require('mongoose');
const modelChannel = require("../models/Channel");
const modelMessage = require("../models/Message");
const dbConnection = require('../config/db');
const model = mongoose.model('channel', modelChannel);
const modelMsg = mongoose.model('message', modelMessage);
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

exports.quitChannel = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token == null) return res.sendStatus(401);
    const decodedToken = jwt.verify(token, SECRET_KEY);
    const userId = decodedToken.userId;

    try {
        const channel_name = req.body.name;
        const channel = await model.findOne({ name: channel_name });

        if (channel._id !== undefined && channel._id !== "") {
            const updateData = await model.updateOne(
                { name: channel_name },
                { $pull: { listUser: userId } }
            );

            const check_date = await model.findOne({ name: channel_name });
            res.json({ "msg": check_date });
        } else {
            res.status(404).json({ "msg": "Channel not found" });
        }
    } catch (err) {
        next(err);
    }
};
exports.get_channel_for_user_list = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) return res.sendStatus(401); // Send 401 Unauthorized if the token is missing
    
    try {
        const decodedToken = jwt.verify(token, SECRET_KEY);
        const userId = decodedToken.userId;

        if (userId) {
            // Fetch channels either created by the user or where the user is listed
            const channels = await model.find({
                $or: [
                    { createUser: userId },
                    { listUser: { $in: [userId] } }
                ]
            });
            res.json({ list_channel: channels }); // Return the list of channels
        } else {
            res.status(400).json({ msg: "User ID missing or invalid." });
        }
    } catch(err) {
        // Handle errors, such as JWT verification errors
        if (err.name === 'JsonWebTokenError') {
            return res.status(401).json({ msg: "Invalid token." });
        }
        next(err);
    }
};

exports.get_channel_list = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) return res.sendStatus(401); // Send 401 Unauthorized if the token is missing
    
    try {
        const decodedToken = jwt.verify(token, SECRET_KEY);
        const userId = decodedToken.userId;
        // Fetch channels either created by the user or where the user is listed
        const channels = await model.find({ name: { $exists: true }});
        const channelNames = channels.map(channel => channel.name); // Extract only the names

        res.json({ list_channel: channelNames }); // Return the list of channels
        
    } catch(err) {
        // Handle errors, such as JWT verification errors
        if (err.name === 'JsonWebTokenError') {
            return res.status(401).json({ msg: "Invalid token." });
        }
        next(err);
    }
};

exports.delete_Channel = async (req, res, next) => {
    const channel_name = req.body.name;
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) return res.sendStatus(401); // More concise check for token existence

    try {
        const decodedToken = jwt.verify(token, SECRET_KEY);
        const userId = decodedToken.userId;

        if (!userId) {
            return res.status(400).json({ msg: "User ID missing in token" });
        }

        const channel = await model.findOne({ name: channel_name, createUser: userId });

        if (!channel) {
            return res.status(404).json({ message: "Channel not found or user not authorized" });
        }

        // Use the correct filter object in deleteOne
        await model.deleteOne({ _id: channel._id });
        await modelMsg.deleteMany({ receiver: channel._id });

        // Optionally, return a success message or the deleted channel's name
        res.json({ message: "Channel deleted successfully", channelName: channel_name });
        console.log("Channel deleted:", channel_name);

    } catch(err) {
        // jwt.verify might throw an error for an invalid token
        if (err.name === 'JsonWebTokenError') {
            return res.status(401).json({ msg: "Invalid token" });
        }
        next(err);
    }
};

exports.get_channelId_by_name = async (req, res, next) => {
    const channel_name = req.body.name;
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) return res.sendStatus(401);

    const decodedToken = jwt.verify(token, SECRET_KEY);
    const userId = decodedToken.userId;

    if (!userId) {
        return res.status(400).json({ msg: "User ID missing in token" });
    };

    try{
        const channel = await model.findOne({ name: channel_name });
        if (!channel) {
            return res.status(404).json({ message: "Channel not found" });
        };
        return res.json({ channel_id: channel._id });
    }catch(err){
        next(err);
    };
    
};

exports.get_all_msg_from_channel = async (req, res, next) => {
    const channel_id = req.body.channel_id;
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) return res.sendStatus(401);

    const decodedToken = jwt.verify(token, SECRET_KEY);
    const userId = decodedToken.userId;

    if (!userId) {
        return res.status(400).json({ msg: "User ID missing in token" });
    };

    try{
        const messages = await modelMsg.find({ receiver: channel_id });
        
        return res.json(messages);
    }catch(err){
        next(err);
    };
};

exports.get_all_channel_by_name = async (req, res, next) => {
    const channel_name = req.body.key;
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.sendStatus(401);

    const decodedToken = jwt.verify(token, SECRET_KEY);
    const userId = decodedToken.userId;

    if (!userId) {
        return res.status(400).json({ msg: "User ID missing in token" });
    }

    try{
        const channels = await model.find({ name: { $regex: channel_name, $options: 'i' } });
        const channelName = channels.map(channel => channel.name);
        return res.json(channelName);
    }catch(err){
        next(err);
    };
};

exports.get_all_user_by_channel = async (req, res, next) => {
    const channel_name = req.body.name;
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.sendStatus(401);

    const decodedToken = jwt.verify(token, SECRET_KEY);
    const userId = decodedToken.userId;

    if (!userId) {
        return res.status(400).json({ msg: "User ID missing in token" });
    }

    try{
        try {
            const channels = await model.find({ name: channel_name });
            const createUser = channels[0].createUser;
            const listUser = channels[0].listUser;
            listUser.push(createUser);
            return res.json(listUser);
        } catch (err) {
            next(err);
        };
    }catch(err){
        next(err);
    };
};
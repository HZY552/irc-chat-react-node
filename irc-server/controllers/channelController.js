const mongoose = require('mongoose');
const modelChannel = require("../models/Channel");
const dbConnection = require('../config/db');
const model = mongoose.model('channel', modelChannel);

exports.getAll_Channel = async (req,res,next) =>{
    try{
        const allchannel = await model.find();
        res.json(allchannel);
    }catch (err){
        next(err);
    }
    
};

exports.getChannelById = async (req,res,next) =>{
    const channelId = req.params.id;
    try{
        const channelbyid = await model.find({channelId});
        res.json(channelbyid);
    }catch (err){
        next(err);
    }
};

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
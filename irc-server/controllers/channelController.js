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

exports.getChannelByName = async (req,res,next) =>{
    const name = req.params.name;
    try{
        const channelbyname = await model.find({ name : name});
        res.json(channelbyname);
    }catch (err){
        next(err);
    }

};
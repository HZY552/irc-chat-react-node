const mongoose = require('mongoose');
const modelChannel = require("../models/Channel");
// const dbConnection = require('../config/db');
// const model = mongoose.model('channel', modelChannel);

exports.getAll_Channel = async (req,res,next) =>{
    try{
        //const allchannel = await model.find();
        res.json("ok 200");
    }catch (err){
        next(err);
    }
    
};

exports.getChannelByName = async (req,res,next) =>{
    const name = req.params.name;
    try{
        //const channelbyname = await model.find({ name : name});
        res.json(name);
    }catch (err){
        next(err);
    }

};
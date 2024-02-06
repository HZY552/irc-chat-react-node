const mongoose = require('mongoose');
const modelUser = require("../models/User");
const modelMessage = require("../models/Message");
const modelChannel = require("../models/Channel");
const dbConnection = require('../config/db');
const model_user = mongoose.model('user', modelUser);
const model_msg = mongoose.model('message', modelMessage);
const model_channel = mongoose.model('channel', modelChannel);

exports.get_user_info_by_id = async (req, res, next) => {
    const user_id = req.params.user_id;
    try {
        const user_db = await model_user.find({user_id});

        res.json(user_db);

    } catch (error) {
        next(error);
    }
};

exports.get_user_info = async (req, res, next) => {
    const { session_id } = req.params; 
    try { 
        const user = await model_user.findOne({ user_id }, { nickname: 1, email: 1, role: 1 });
    if (!user) {
        return res.status(400).json({ message: "User not found" });
    }

    res.json(user);

    } catch (error) {
        next(error);
    }
};

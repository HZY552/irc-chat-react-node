const mongoose = require('mongoose');
const modelUser = require("../models/User");
const modelMessage = require("../models/Message");
const modelChannel = require("../models/Channel");
const dbConnection = require('../config/db');
const model_user = mongoose.model('user', modelUser);
const model_msg = mongoose.model('message', modelMessage);
const model_channel = mongoose.model('channel', modelChannel);

exports.get_user_info = async (req, res, next) => {
    try {
        const user_id = req.body.user_id;
        const user_db = await model_user.find({user_id});

        res.json(user_db);

    } catch (error) {
        next(error);
    }
};



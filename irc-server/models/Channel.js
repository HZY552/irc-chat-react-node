const mongoose = require('mongoose');


const channelSchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    createUser : { type: String, required : true },
    listUser : { type: Array , required : true }
});

module.exports = channelSchema;

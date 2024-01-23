const mongoose = require('mongoose');

const channelSchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    createdAt: { type: Date, default: Date.now }
});

const Channel = mongoose.model('Channel', channelSchema);
module.exports = Channel;

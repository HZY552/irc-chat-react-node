const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
    content: { type: String, required: true },
    channel: { type: String, required: true },
    sender: { type: String, required: true },
    timestamp: { type: String, required: true }
});

module.exports = messageSchema;


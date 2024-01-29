    const mongoose = require('mongoose');

    const messageSchema = new mongoose.Schema({
        content: { type: String, required: true },
        channel: { type: String, required: false },
        sender: { type: String, required: true },
        receiver: {type: String, required: false},
        timestamp: { type: Date, required: true , default: Date.now}
    });

    module.exports = messageSchema;


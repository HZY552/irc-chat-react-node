const mongoose = require('mongoose');

const dataSchema = new mongoose.Schema({
    name: {
        required: true,
        type: String
    }
}, { collection: 'irc' })

module.exports = mongoose.model('Data', dataSchema);

const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const userSchema = new Schema({
    email: { type: String, unique: true, required: true },
    password: { type: String, required: true },
    role: { type: Array, required: true },
    nickname: { type: String, required: false },
});


module.exports = userSchema;
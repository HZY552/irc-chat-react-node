/*!
 * Index Route
 * La définition de points finaux d’application
 */

const express = require('express');
const router = express.Router();
const connectDB = require('../config/db');
const modelMessage = require('../models/Message');
const mongoose = require('mongoose');

router.get('/', (req, res) => {
    res.send('Server is running');
});


router.get('/api', function(req, res) {
    res.send('api index');
});

router.get('/database_connect', function (req, res) {
    connectDB().then(() => {
        res.send({
            "msg" : 'Database connected successfully',
        });

        const model = mongoose.model('message',modelMessage);

        const newData = new model({
            content: 'Hello',
            channel: 'channel 1',
            sender: 'user 1',
            timestamp : '2024-01-23'
        });

        newData.save()
            .then(savedData => {
                console.log('Data saved successfully:', savedData);
            })
            .catch(err => {
                console.error('Error saving data:', err);
            });

    }).catch((err) => {
        res.send({
            "msg" : 'Database connection failed: ' + err.toString(),
        });
    });
})

router.get('/find_message/:id', async (req, res) => {
    try {
        const messageId = req.params.id; // 从请求参数中获取要查找的消息的 _id

        const model = mongoose.model('message', modelMessage);

        const foundMessage = await model.findById(messageId);

        if (!foundMessage) {
            return res.status(404).send('Message not found');
        }

        res.send(foundMessage);
    } catch (err) {
        res.status(500).send('Error finding message: ' + err.toString());
    }
});

router.get('/all_messages', async (req, res) => {
    try {
        const model = mongoose.model('message', modelMessage);

        const allMessages = await model.find({}).lean();

        res.send(allMessages);
    } catch (err) {
        res.status(500).send('Error fetching messages: ' + err.toString());
    }
});


module.exports = router;
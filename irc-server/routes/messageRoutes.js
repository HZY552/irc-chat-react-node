const express = require('express');
const Message = require('../models/Message');
const router = express.Router();

// send route
router.post('/send-message', async (req, res) => {
    try {
        const { sender, receiver, content } = req.body;
        const newMessage = new Message({ sender, receiver, content });
        await newMessage.save();
        res.status(201).send('Message sent successfully');
    } catch (error) {
        res.status(500).send('Error sending message: ' + error.message);
    }
});

// get route
router.get('/get-messages', async (req, res) => {
    try {
        const { user1, user2 } = req.query;
        const messages = await Message.find({
            $or: [
                { sender: user1, receiver: user2 },
                { sender: user2, receiver: user1 }
            ]
        }).sort('timestamp');
        res.status(200).json(messages);
    } catch (error) {
        res.status(500).send('Error retrieving messages: ' + error.message);
    }
});


module.exports = router;
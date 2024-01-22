const express = require('express');
const Data = require('../models/model'); // 使用正确的模型名称

const router = express.Router();

router.get('/getAll', async (req, res) => {
    try {
        const data = await Data.find(); // 使用正确的模型名称
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;

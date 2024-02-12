const express = require('express');
const router = express.Router();
const channelController = require("../controllers/channelController");

router.use(express.json());

router.post('/create_channel', channelController.createChannel);
router.get('/get_channel_info', channelController.get_channel_info);




module.exports = router;
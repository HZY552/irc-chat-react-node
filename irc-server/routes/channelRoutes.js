const express = require('express');
const router = express.Router();
const channelController = require("../controllers/channelController");

router.use(express.json());

router.get('/get_all_channel', channelController.getAll_Channel);
router.get('/get_channel_by_name/:name', channelController.getChannelByName);
router.get('/get_channel_by_id/:id', channelController.getChannelById);




module.exports = router;
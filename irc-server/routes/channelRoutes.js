const express = require('express');
const router = express.Router();
const channelController = require("../controllers/channelController");

router.use(express.json());

router.post('/create_channel', channelController.createChannel);
router.post('/join_channel', channelController.joinChannel);
router.post('/get_channel_list', channelController.get_channel_list);
router.post('/get_msg_channel_by_id', channelController.get_msg_channel_by_id);



module.exports = router;
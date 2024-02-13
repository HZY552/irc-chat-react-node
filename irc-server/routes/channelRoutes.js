const express = require('express');
const router = express.Router();
const channelController = require("../controllers/channelController");

router.use(express.json());

router.post('/create_channel', channelController.createChannel);
router.post('/join_channel', channelController.joinChannel);
router.post('/get_channel_list', channelController.get_channel_list);
router.delete('/delete_channel', channelController.delete_Channel);
router.post('/quit_channel', channelController.quitChannel);



module.exports = router;
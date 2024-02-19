const express = require('express');
const router = express.Router();
const channelController = require("../controllers/channelController");

router.use(express.json());

router.post('/create_channel', channelController.createChannel);
router.post('/join_channel', channelController.joinChannel);
router.post('/get_channel_list', channelController.get_channel_list);
router.delete('/delete_channel', channelController.delete_Channel);
router.post('/quit_channel', channelController.quitChannel);
router.post('/get_channel_for_user_list', channelController.get_channel_for_user_list);
router.post('/get_channelId_by_name', channelController.get_channelId_by_name);
router.post('/get_all_msg_from_channel', channelController.get_all_msg_from_channel);
router.post('/get_all_channel_by_name', channelController.get_all_channel_by_name);
router.post('/get_all_user_by_channel', channelController.get_all_user_by_channel);

module.exports = router;
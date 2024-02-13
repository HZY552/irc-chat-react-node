const express = require('express');
const router = express.Router();
const channelController = require("../controllers/channelController");

router.use(express.json());

router.post('/create_channel', channelController.createChannel);
router.post('/join_channel', channelController.joinChannel);
router.post('/get_channel_list', channelController.get_channel_list);
<<<<<<< HEAD
router.post('/get_msg_channel_by_id', channelController.get_msg_channel_by_id);
=======
router.delete('/delete_channel', channelController.delete_Channel);

>>>>>>> 490e1f94f59da82153cf7ba6b666f19f81c116b7



module.exports = router;
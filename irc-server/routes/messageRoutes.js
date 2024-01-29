const express = require('express');
const router = express.Router();
const messageController = require("../controllers/messageController");

router.use(express.json());

router.post('/send_msg_private', messageController.send_Message_Private);
router.get('/get_all_msg', messageController.getAll_Message_Private);
router.get('/get_message_by_id/:id', messageController.getMessageById);
router.get('/get_messages_by_receiver/:receiver', messageController.getMessagesByReceiver);
router.get('/get_messages_by_sender/:sender', messageController.getMessagesBySender);
router.get('/get_message_by_channel/:channel', messageController.getMessageByChannel);

module.exports = router;
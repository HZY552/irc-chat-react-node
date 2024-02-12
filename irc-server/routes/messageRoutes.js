const express = require('express');
const router = express.Router();
const messageController = require("../controllers/messageController");

router.use(express.json());

router.post('/send_msg_private', messageController.send_Message_Private);
router.post('/get_all_msg_private', messageController.getAll_Message_Private);
router.post('/get_msg_BySenderOrReceiver', messageController.get_msg_BySenderOrReceiver);
router.get('/get_message_by_id/:id', messageController.getMessageById);
router.get('/get_messages_by_receiver', messageController.getMessagesByReceiver);
router.get('/get_messages_by_sender', messageController.getMessagesBySender);
router.get('/get_message_by_channel/:channel', messageController.getMessageByChannel);

module.exports = router;
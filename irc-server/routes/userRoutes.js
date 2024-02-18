const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

router.use(express.json());

router.get('/get_user_id/:id', userController.get_user_info_by_id);
router.post('/get_user_info', userController.get_user_info);
router.post('/get_message_count', userController.get_message_count);
router.post('/check_userEx', userController.check_userEx);
router.post('/get_user_channels', userController.get_user_channels);

module.exports = router;
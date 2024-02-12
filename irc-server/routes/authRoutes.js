const express = require('express');
const router = express.Router();
const authController = require('../middleware/auth');


router.use(express.json());

router.post('/register',authController.new_User);
router.post('/login',authController.Login);
router.post('/update_user_nickname',authController.Update_Nickname);
router.post('/get_user_nickname',authController.get_user_nickname);
router.get('/get_userId',authController.get_userId);
router.post('/authenticateToken',authController.authenticateToken);
router.get('/logout',authController.Logout);

module.exports = router;
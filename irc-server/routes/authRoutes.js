const express = require('express');
const router = express.Router();
const authController = require('../middleware/auth');


router.use(express.json());

router.post('/register',authController.new_User);
router.post('/login',authController.Login)

module.exports = router;
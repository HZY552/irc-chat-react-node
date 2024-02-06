const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

router.use(express.json()); 

router.get('/get_user_id/:id', userController.get_user_info_by_id);
router.get('/get_user_info/:id', userController.get_user_info);

module.exports = router;
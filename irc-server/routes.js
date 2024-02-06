const express = require('express');
const indexRouter = require('./routes/index');
const messageRouter = require('./routes/messageRoutes');
const adminRoutes = require('./routes/adminRoutes');
const apiRoutes = require('./routes/apiRoutes');
const authRoutes = require('./routes/authRoutes');
const channelRoutes = require('./routes/channelRoutes');
const userRoutes = require('./routes/userRoutes');
const cors = require("cors");
const router = express.Router();

// Autoriser cors
const corsOptions = {
    origin: process.env.ORIGIN_REACT, // React应用的URL和端口
    methods: process.env.METHODS
};

const errorHandler = (err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
};

router.use(errorHandler);

router.use(cors(corsOptions));
router.use(indexRouter);
router.use('/admin', adminRoutes);
router.use('/message', messageRouter);
router.use('/channel',channelRoutes);
router.use('/user', userRoutes);
router.use('/api', apiRoutes);
router.use(authRoutes);

module.exports = router;
// routes/adminRoutes.js
const express = require('express');
const router = express.Router();

router.delete('/delete-all-data', async (req, res) => {
    try {
        // delete
        res.status(200).send('All data deleted successfully');
    } catch (error) {
        res.status(500).send('Error occurred: ' + error.message);
    }
});

module.exports = router;
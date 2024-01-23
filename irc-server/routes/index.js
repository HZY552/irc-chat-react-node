/*!
 * Index Route
 * La définition de points finaux d’application
 */

const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
    res.send('Server is running');
});

router.get('/api', function(req, res) {
    res.send('api index');
});

module.exports = router;
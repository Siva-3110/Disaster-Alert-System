const express = require('express');
const { checkAlert, getHistory } = require('../controllers/alertController');
const router = express.Router();

router.get('/alert', checkAlert);
router.get('/history', getHistory);

module.exports = router;

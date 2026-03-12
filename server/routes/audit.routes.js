const express = require('express');
const router = express.Router();
const { getAuditLogs } = require('../controllers/audit.controller');
const { protect } = require('../middleware/auth.middleware');

router.get('/:documentId', protect, getAuditLogs);

module.exports = router;

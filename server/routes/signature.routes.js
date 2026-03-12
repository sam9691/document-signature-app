const express = require('express');
const router = express.Router();
const {
  createSignature,
  getSignatureByToken,
  signDocument,
  rejectSignature,
  getDocumentSignatures
} = require('../controllers/signature.controller');
const { protect } = require('../middleware/auth.middleware');

// Protected routes
router.post('/', protect, createSignature);
router.get('/document/:documentId', protect, getDocumentSignatures);

// Public routes
router.get('/token/:token', getSignatureByToken);
router.post('/sign/:token', signDocument);
router.post('/reject/:token', rejectSignature);

module.exports = router;

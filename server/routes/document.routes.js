const express = require('express');
const router = express.Router();
const {
  uploadDocument,
  getMyDocuments,
  getDocument,
  downloadDocument,
  deleteDocument
} = require('../controllers/document.controller');
const { protect } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');

router.post('/upload', protect, upload.single('pdf'), uploadDocument);
router.get('/mydocs', protect, getMyDocuments);
router.get('/:id', protect, getDocument);
router.get('/:id/download', protect, downloadDocument);
router.delete('/:id', protect, deleteDocument);

module.exports = router;

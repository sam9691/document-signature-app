const Document = require('../models/Document');
const AuditLog = require('../models/AuditLog');
const { getClientIp } = require('../middleware/auth.middleware');
const path = require('path');
const fs = require('fs').promises;

// @desc    Upload a new document
// @route   POST /api/docs/upload
// @access  Private
exports.uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a PDF file'
      });
    }

    const { title } = req.body;

    if (!title) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a document title'
      });
    }

    // Create document record
    const document = await Document.create({
      title,
      filePath: req.file.filename,
      owner: req.user._id,
      status: 'Pending'
    });

    // Log the upload action
    await AuditLog.create({
      documentId: document._id,
      user: req.user.email,
      action: 'UPLOAD',
      ipAddress: getClientIp(req)
    });

    res.status(201).json({
      success: true,
      document
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading document',
      error: error.message
    });
  }
};

// @desc    Get all documents for logged in user
// @route   GET /api/docs/mydocs
// @access  Private
exports.getMyDocuments = async (req, res) => {
  try {
    const documents = await Document.find({ owner: req.user._id })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: documents.length,
      documents
    });
  } catch (error) {
    console.error('Get documents error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching documents'
    });
  }
};

// @desc    Get single document
// @route   GET /api/docs/:id
// @access  Private
exports.getDocument = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    // Check if user is the owner
    if (document.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this document'
      });
    }

    // Log the view action
    await AuditLog.create({
      documentId: document._id,
      user: req.user.email,
      action: 'VIEW',
      ipAddress: getClientIp(req)
    });

    res.status(200).json({
      success: true,
      document
    });
  } catch (error) {
    console.error('Get document error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching document'
    });
  }
};

// @desc    Download document
// @route   GET /api/docs/:id/download
// @access  Private
exports.downloadDocument = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    // Check if user is the owner
    if (document.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this document'
      });
    }

    const filePath = path.join(__dirname, '../uploads', document.filePath);

    // Check if file exists
    try {
      await fs.access(filePath);
    } catch (error) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    // Log the download action
    await AuditLog.create({
      documentId: document._id,
      user: req.user.email,
      action: 'DOWNLOAD',
      ipAddress: getClientIp(req)
    });

    res.download(filePath, document.title + '.pdf');
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({
      success: false,
      message: 'Error downloading document'
    });
  }
};

// @desc    Delete document
// @route   DELETE /api/docs/:id
// @access  Private
exports.deleteDocument = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    // Check if user is the owner
    if (document.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this document'
      });
    }

    // Delete file from filesystem
    const filePath = path.join(__dirname, '../uploads', document.filePath);
    try {
      await fs.unlink(filePath);
    } catch (error) {
      console.error('Error deleting file:', error);
    }

    // Delete document from database
    await Document.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Document deleted successfully'
    });
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting document'
    });
  }
};

const Signature = require('../models/Signature');
const Document = require('../models/Document');
const AuditLog = require('../models/AuditLog');
const { getClientIp } = require('../middleware/auth.middleware');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs').promises;
const { PDFDocument, rgb } = require('pdf-lib');

// @desc    Create signature request
// @route   POST /api/signatures
// @access  Private
exports.createSignature = async (req, res) => {
  try {
    const { documentId, page, x, y, signerEmail } = req.body;

    // Validate input
    if (!documentId || page === undefined || x === undefined || y === undefined || !signerEmail) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Check if document exists and user is owner
    const document = await Document.findById(documentId);
    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    if (document.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to create signature for this document'
      });
    }

    // Generate unique token for public signing
    const token = crypto.randomBytes(32).toString('hex');

    // Create signature record
    const signature = await Signature.create({
      documentId,
      page,
      x,
      y,
      signerEmail,
      token,
      status: 'Pending'
    });

    res.status(201).json({
      success: true,
      signature,
      signUrl: `${process.env.CLIENT_URL}/sign/${token}`
    });
  } catch (error) {
    console.error('Create signature error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating signature request',
      error: error.message
    });
  }
};

// @desc    Get signature by token (public)
// @route   GET /api/signatures/token/:token
// @access  Public
exports.getSignatureByToken = async (req, res) => {
  try {
    const signature = await Signature.findOne({ token: req.params.token })
      .populate('documentId');

    if (!signature) {
      return res.status(404).json({
        success: false,
        message: 'Signature request not found'
      });
    }

    if (signature.status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: 'This signature request has already been processed'
      });
    }

    res.status(200).json({
      success: true,
      signature
    });
  } catch (error) {
    console.error('Get signature error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching signature request'
    });
  }
};

// @desc    Sign document (public)
// @route   POST /api/signatures/sign/:token
// @access  Public
exports.signDocument = async (req, res) => {
  try {
    const { signatureText } = req.body;

    if (!signatureText) {
      return res.status(400).json({
        success: false,
        message: 'Please provide signature text'
      });
    }

    const signature = await Signature.findOne({ token: req.params.token })
      .populate('documentId');

    if (!signature) {
      return res.status(404).json({
        success: false,
        message: 'Signature request not found'
      });
    }

    if (signature.status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: 'This signature request has already been processed'
      });
    }

    // Load the PDF
    const filePath = path.join(__dirname, '../uploads', signature.documentId.filePath);
    const pdfBytes = await fs.readFile(filePath);
    const pdfDoc = await PDFDocument.load(pdfBytes);

    // Get the page
    const pages = pdfDoc.getPages();
    const page = pages[signature.page];

    // Add signature text to PDF
    page.drawText(signatureText, {
      x: signature.x,
      y: signature.y,
      size: 12,
      color: rgb(0, 0, 0)
    });

    // Save the signed PDF
    const signedPdfBytes = await pdfDoc.save();
    const signedFileName = `signed-${Date.now()}-${signature.documentId.filePath}`;
    const signedFilePath = path.join(__dirname, '../uploads', signedFileName);
    await fs.writeFile(signedFilePath, signedPdfBytes);

    // Update signature status
    signature.status = 'Signed';
    signature.signedAt = new Date();
    await signature.save();

    // Update document status and file path
    signature.documentId.status = 'Signed';
    signature.documentId.filePath = signedFileName;
    await signature.documentId.save();

    // Log the sign action
    await AuditLog.create({
      documentId: signature.documentId._id,
      user: signature.signerEmail,
      action: 'SIGN',
      ipAddress: getClientIp(req)
    });

    res.status(200).json({
      success: true,
      message: 'Document signed successfully',
      signature
    });
  } catch (error) {
    console.error('Sign document error:', error);
    res.status(500).json({
      success: false,
      message: 'Error signing document',
      error: error.message
    });
  }
};

// @desc    Reject signature request (public)
// @route   POST /api/signatures/reject/:token
// @access  Public
exports.rejectSignature = async (req, res) => {
  try {
    const signature = await Signature.findOne({ token: req.params.token })
      .populate('documentId');

    if (!signature) {
      return res.status(404).json({
        success: false,
        message: 'Signature request not found'
      });
    }

    if (signature.status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: 'This signature request has already been processed'
      });
    }

    // Update signature status
    signature.status = 'Rejected';
    await signature.save();

    // Update document status
    signature.documentId.status = 'Rejected';
    await signature.documentId.save();

    // Log the reject action
    await AuditLog.create({
      documentId: signature.documentId._id,
      user: signature.signerEmail,
      action: 'REJECT',
      ipAddress: getClientIp(req)
    });

    res.status(200).json({
      success: true,
      message: 'Signature request rejected',
      signature
    });
  } catch (error) {
    console.error('Reject signature error:', error);
    res.status(500).json({
      success: false,
      message: 'Error rejecting signature request'
    });
  }
};

// @desc    Get signatures for a document
// @route   GET /api/signatures/document/:documentId
// @access  Private
exports.getDocumentSignatures = async (req, res) => {
  try {
    const document = await Document.findById(req.params.documentId);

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

    const signatures = await Signature.find({ documentId: req.params.documentId })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: signatures.length,
      signatures
    });
  } catch (error) {
    console.error('Get signatures error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching signatures'
    });
  }
};

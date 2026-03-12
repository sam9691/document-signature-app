const AuditLog = require('../models/AuditLog');
const Document = require('../models/Document');

// @desc    Get audit logs for a document
// @route   GET /api/audit/:documentId
// @access  Private
exports.getAuditLogs = async (req, res) => {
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
        message: 'Not authorized to access audit logs for this document'
      });
    }

    const auditLogs = await AuditLog.find({ documentId: req.params.documentId })
      .sort({ timestamp: -1 });

    res.status(200).json({
      success: true,
      count: auditLogs.length,
      auditLogs
    });
  } catch (error) {
    console.error('Get audit logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching audit logs'
    });
  }
};

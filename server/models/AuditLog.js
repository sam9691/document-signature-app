const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  documentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    required: true
  },
  user: {
    type: String,
    required: true
  },
  action: {
    type: String,
    enum: ['UPLOAD', 'VIEW', 'SIGN', 'REJECT', 'DOWNLOAD'],
    required: true
  },
  ipAddress: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('AuditLog', auditLogSchema);

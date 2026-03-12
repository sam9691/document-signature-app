const mongoose = require('mongoose');

const signatureSchema = new mongoose.Schema({
  documentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    required: true
  },
  page: {
    type: Number,
    required: true,
    min: 0
  },
  x: {
    type: Number,
    required: true
  },
  y: {
    type: Number,
    required: true
  },
  signerEmail: {
    type: String,
    required: [true, 'Signer email is required'],
    trim: true,
    lowercase: true
  },
  status: {
    type: String,
    enum: ['Pending', 'Signed', 'Rejected'],
    default: 'Pending'
  },
  token: {
    type: String,
    unique: true,
    sparse: true
  },
  signedAt: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Signature', signatureSchema);

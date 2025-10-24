// models/AttendanceSession.js
const mongoose = require('mongoose');
const sessionSchema = new mongoose.Schema({
  classId: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
  date: { type: Date, required: true },
  isOpen: { type: Boolean, default: false },
  closedAt: Date,
  isConfirmed: { type: Boolean, default: false },
  confirmHash: String,
  txHash: String,
  records: [{
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    timestamp: Date,
    walletAddress: String,
    signature: String
  }]
});
sessionSchema.index({ classId: 1, date: 1 });
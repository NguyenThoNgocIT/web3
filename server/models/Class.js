// models/Class.js
const mongoose = require('mongoose');

const classSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true, // mã lớp không trùng
    trim: true
  },
  courseName: {
    type: String,
    required: true,
    trim: true
  },
  schedule: {
    type: String, // ví dụ: "Thứ 2, 13h-15h"
    required: true
  },
  location: {
    type: String, // ví dụ: "Phòng A301, Cơ sở 1"
    required: true
  },
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  students: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }]
}, {
  timestamps: true // thêm createdAt, updatedAt
});

// Index để tìm kiếm nhanh
classSchema.index({ code: 1 });
classSchema.index({ teacher: 1 });
classSchema.index({ "students": 1 });

module.exports = mongoose.model('Class', classSchema);
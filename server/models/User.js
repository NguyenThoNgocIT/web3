// models/User.js
const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ['admin', 'teacher', 'student'],
    required: true
  },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  dob: { type: String },

  // Địa chỉ ví Ethereum (MetaMask)
  walletAddress: {
    type: String,
    required: false, // không bắt buộc lúc đăng ký
    unique: true,
    validate: {
      validator: function(v) {
        // Kiểm tra định dạng địa chỉ Ethereum (0x + 40 ký tự hex)
        return /^0x[a-fA-F0-9]{40}$/.test(v);
      },
      message: 'Địa chỉ ví không hợp lệ'
    }
  },

  // Nếu là student
  classId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Class',
    default: null
  },

  // Nếu là teacher
  classes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Class'
  }]
}, {
  timestamps: true
});

// Index để tìm nhanh theo ví
userSchema.index({ walletAddress: 1 });
userSchema.index({ role: 1 });
userSchema.index({ classId: 1 });
userSchema.index({ email: 1 });
userSchema.index({ username: 1 });

module.exports = mongoose.model('User', userSchema);
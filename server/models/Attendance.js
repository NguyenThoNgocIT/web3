import mongoose from 'mongoose';
const attendanceSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // ✅ Trỏ đến User (role=student)
    required: true
  },
  classId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Class',
    required: true
  },
  date: { type: Date, required: true },
  present: { type: Boolean, required: true }
}, {
  timestamps: true
});

// Index quan trọng
attendanceSchema.index({ studentId: 1, date: 1 });
attendanceSchema.index({ classId: 1, date: 1 });
attendanceSchema.index({ date: 1 });
module.exports = mongoose.model('Attendance', attendanceSchema);

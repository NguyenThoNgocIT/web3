// routes/classes.js
const express = require('express');
const router = express.Router();
const Class = require('../models/Class');
const User = require('../models/User');
const authMiddleware = require('../auth/authMiddleware');
const checkRole = require('../auth/checkRole');

// FR1.1: Tạo lớp học mới
router.post('/', authMiddleware, checkRole(['teacher']), async (req, res) => {
  const { code, courseName, schedule, location } = req.body;

  if (!code || !courseName || !schedule || !location) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    const existingClass = await Class.findOne({ code });
    if (existingClass) {
      return res.status(400).json({ message: 'Class code already exists' });
    }

    const newClass = new Class({
      code,
      courseName,
      schedule,
      location,
      teacher: req.user.id,
      students: [],
      isSessionOpen: false // trạng thái điểm danh
    });

    await newClass.save();
    res.status(201).json(newClass);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create class' });
  }
});

// FR1.2: Xem danh sách lớp do mình tạo
router.get('/me', authMiddleware, checkRole(['teacher']), async (req, res) => {
  try {
    const classes = await Class.find({ teacher: req.user.id })
      .populate('students', 'name email walletAddress');
    res.json(classes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// FR1.3: Thêm sinh viên vào lớp
router.post('/:id/students', authMiddleware, checkRole(['teacher']), async (req, res) => {
  const { studentId } = req.body;
  const classId = req.params.id;

  try {
    const student = await User.findById(studentId);
    if (!student || student.role !== 'student') {
      return res.status(400).json({ message: 'Invalid student' });
    }

    const updatedClass = await Class.findByIdAndUpdate(
      classId,
      { $addToSet: { students: studentId } },
      { new: true }
    ).populate('students', 'name email');

    // Cập nhật classId cho sinh viên
    await User.findByIdAndUpdate(studentId, { classId });

    res.json(updatedClass);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// FR1.3: Xóa sinh viên khỏi lớp
router.delete('/:id/students/:studentId', authMiddleware, checkRole(['teacher']), async (req, res) => {
  try {
    const updatedClass = await Class.findByIdAndUpdate(
      req.params.id,
      { $pull: { students: req.params.studentId } },
      { new: true }
    );
    await User.findByIdAndUpdate(req.params.studentId, { classId: null });
    res.json(updatedClass);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// FR1.4: Mở/đóng phiên điểm danh
router.patch('/:id/session', authMiddleware, checkRole(['teacher']), async (req, res) => {
  const { isOpen, date } = req.body;
  if (typeof isOpen !== 'boolean') {
    return res.status(400).json({ message: 'isOpen must be boolean' });
  }

  try {
    // Tạo hoặc cập nhật session cho ngày này
    const session = await AttendanceSession.findOneAndUpdate(
      { classId: req.params.id, date: date || new Date().toISOString().split('T')[0] },
      { isOpen },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    // Cập nhật trạng thái trên lớp (tuỳ chọn)
    await Class.findByIdAndUpdate(req.params.id, { isSessionOpen: isOpen });

    res.json({ message: isOpen ? 'Session opened' : 'Session closed', session });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
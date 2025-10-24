// routes/sessions.js
const express = require('express');
const router = express.Router();
const AttendanceSession = require('../models/AttendanceSession');
const Class = require('../models/Class');
const authMiddleware = require('../auth/authMiddleware');
const checkRole = require('../auth/checkRole');
// const { markOnChain } = require('../utils/blockchain'); // nếu có blockchain

// FR2.1: Tạo phiên điểm danh (thường tự động khi mở session)
// → Đã xử lý trong /classes/:id/session

// FR2.2: Đóng phiên điểm danh
router.patch('/:id/close', authMiddleware, checkRole(['teacher']), async (req, res) => {
  try {
    const session = await AttendanceSession.findByIdAndUpdate(
      req.params.id,
      { isOpen: false, closedAt: new Date() },
      { new: true }
    );
    if (!session) return res.status(404).json({ message: 'Session not found' });
    res.json({ message: 'Session closed', session });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// FR2.3: Xem danh sách sinh viên đã điểm danh
router.get('/:id/records', authMiddleware, checkRole(['teacher']), async (req, res) => {
  try {
    const session = await AttendanceSession.findById(req.params.id)
      .populate('records.studentId', 'name email walletAddress');
    if (!session) return res.status(404).json({ message: 'Session not found' });
    res.json(session.records);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// FR2.4: Xác nhận & ghi blockchain (tùy chọn)
router.post('/:id/confirm', authMiddleware, checkRole(['teacher']), async (req, res) => {
  try {
    const session = await AttendanceSession.findById(req.params.id);
    if (!session) return res.status(404).json({ message: 'Session not found' });

    // Tạo hash từ dữ liệu session
    const dataToHash = {
      classId: session.classId.toString(),
      date: session.date,
      records: session.records.map(r => ({
        studentId: r.studentId.toString(),
        present: true
      }))
    };

    const hash = require('crypto')
      .createHash('sha256')
      .update(JSON.stringify(dataToHash))
      .digest('hex');

    // Gửi lên blockchain (bỏ comment nếu có)
    // const txHash = await markOnChain(hash);

    session.isConfirmed = true;
    session.confirmHash = hash;
    // session.txHash = txHash;
    await session.save();

    res.json({
      message: 'Attendance confirmed',
      confirmHash: hash,
      // txHash,
      explorer: `https://sepolia.etherscan.io/tx/...` // nếu có txHash
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Confirmation failed' });
  }
});

// FR2.5: Thống kê tỷ lệ điểm danh theo sinh viên
router.get('/class/:classId/stats', authMiddleware, checkRole(['teacher']), async (req, res) => {
  try {
    const sessions = await AttendanceSession.find({ classId: req.params.classId });
    const classDoc = await Class.findById(req.params.classId).populate('students', 'name');

    const stats = {};
    classDoc.students.forEach(s => {
      stats[s._id.toString()] = { name: s.name, total: 0, present: 0 };
    });

    sessions.forEach(session => {
      classDoc.students.forEach(s => {
        const record = session.records.find(r => r.studentId.toString() === s._id.toString());
        stats[s._id.toString()].total += 1;
        if (record) stats[s._id.toString()].present += 1;
      });
    });

    const result = Object.values(stats).map(s => ({
      ...s,
      rate: s.total > 0 ? Math.round((s.present / s.total) * 100) : 0
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
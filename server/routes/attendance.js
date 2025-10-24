// routes/attendance.js
const express = require('express');
const router = express.Router();
const AttendanceSession = require('../models/AttendanceSession');
const Class = require('../models/Class');
const authMiddleware = require('../auth/authMiddleware');
const checkRole = require('../auth/checkRole');
const json2csv = require('json2csv').Parser; // npm install json2csv

// FR3.1 & FR3.3: Xem lịch sử điểm danh (có lọc)
router.get('/class/:classId', authMiddleware, checkRole(['teacher']), async (req, res) => {
  try {
    const { date, studentId } = req.query;
    const filter = { classId: req.params.classId };
    if (date) filter.date = new Date(date);
    if (studentId) filter['records.studentId'] = studentId;

    const sessions = await AttendanceSession.find(filter)
      .populate('records.studentId', 'name')
      .sort({ date: -1 });

    res.json(sessions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// FR3.2: Xuất báo cáo
router.get('/class/:classId/report', authMiddleware, checkRole(['teacher']), async (req, res) => {
  const { format = 'json' } = req.query;

  try {
    const sessions = await AttendanceSession.find({ classId: req.params.classId })
      .populate('records.studentId', 'name')
      .sort({ date: 1 });

    const reportData = [];
    sessions.forEach(session => {
      session.records.forEach(record => {
        reportData.push({
          date: session.date.toISOString().split('T')[0],
          studentName: record.studentId.name,
          studentId: record.studentId._id,
          walletAddress: record.walletAddress || 'N/A',
          timestamp: record.timestamp ? record.timestamp.toISOString() : 'N/A'
        });
      });
    });

    if (format === 'csv') {
      const csvParser = new json2csv();
      const csv = csvParser.parse(reportData);
      res.header('Content-Type', 'text/csv');
      res.attachment(`attendance_report_${req.params.classId}.csv`);
      return res.send(csv);
    }

    // PDF: cần thư viện như pdfkit (bỏ qua ở đây)
    res.json(reportData);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
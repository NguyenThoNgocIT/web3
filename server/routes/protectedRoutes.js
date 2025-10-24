const express = require('express');
const router = express.Router();
const authMiddleware = require('../auth/authMiddleware');
const checkRole = require('../auth/checkRole');

// Áp dụng auth cho tất cả route trong router
router.use(authMiddleware);

// Chỉ admin được phép truy cập
router.get('/admin-data', checkRole(['admin']), (req, res) => {
  res.json({ message: 'Welcome, Admin!', user: req.user });
});

// Teacher và admin đều được phép truy cập
router.get('/teacher-data', checkRole(['teacher', 'admin']), (req, res) => {
  res.json({ message: 'Welcome, Teacher!', user: req.user });
});

// Student, teacher và admin đều được phép truy cập
router.get('/student-data', checkRole(['student', 'teacher', 'admin']), (req, res) => {
  res.json({ message: 'Welcome, Student!', user: req.user });
});

module.exports = router;
// app.js
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

// Routes (đã loại bỏ studentRoutes)
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');        // quản lý user + wallet
const classRoutes = require('./routes/classes');      // FR1
const sessionRoutes = require('./routes/sessions');   // FR2
const attendanceRoutes = require('./routes/attendance'); // FR3, FR5
const protectedRoutes = require('./routes/protectedRoutes');   // test phân quyền

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);          // ✅ cập nhật walletAddress
app.use('/api/classes', classRoutes);       // ✅ FR1
app.use('/api/sessions', sessionRoutes);    // ✅ FR2
app.use('/api/attendance', attendanceRoutes); // ✅ FR3, FR5
app.use('/api/protected', protectedRoutes); // test

// Default route
app.get('/', (req, res) => {
  res.json({ message: "Blockchain Attendance System API", version: "1.0" });
});

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("✅ Connected to MongoDB"))
.catch(err => console.error("❌ MongoDB connection error:", err));

// Global error handler (tuỳ chọn)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
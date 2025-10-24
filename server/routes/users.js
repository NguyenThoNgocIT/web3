// PATCH /api/users/me/wallet
const express = require('express');
const router = express.Router(); // ✅ Bắt buộc phải có dòng này
const authMiddleware = require('../auth/authMiddleware');



router.patch('/me/wallet', authMiddleware, async (req, res) => {
  const { walletAddress } = req.body;

  if (!/^0x[a-fA-F0-9]{40}$/.test(walletAddress)) {
    return res.status(400).json({ message: 'Invalid Ethereum address' });
  }

  try {
    // Kiểm tra ví đã được dùng chưa
    const existing = await User.findOne({ walletAddress });
    if (existing && existing._id.toString() !== req.user.id) {
      return res.status(400).json({ message: 'Wallet already linked to another account' });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { walletAddress },
      { new: true, runValidators: true }
    ).select('-password');

    res.json({ message: 'Wallet linked successfully', user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
module.exports = router; // ✅ Bắt buộc phải có dòng này
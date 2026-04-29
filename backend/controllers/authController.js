const jwt  = require('jsonwebtoken');
const User = require('../models/User');
const { LoyaltyAccount } = require('../models/index');

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });

exports.register = async (req, res) => {
  try {
    const { fullName, userName, email, phone, password } = req.body;
    if (!fullName || !userName || !email || !phone || !password)
      return res.status(400).json({ message: 'Vui lòng nhập đầy đủ thông tin' });

    const exists = await User.findOne({ $or: [{ email }, { userName }] });
    if (exists) return res.status(400).json({ message: 'Email hoặc tên đăng nhập đã tồn tại' });

    const user = await User.create({ fullName, userName, email, phone, passwordHash: password, role: 'CUSTOMER' });

    // Tạo LoyaltyAccount cho user mới
    await LoyaltyAccount.create({ userId: user._id });

    const token = signToken(user._id);
    res.status(201).json({ token, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Nhập email và mật khẩu' });

    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ message: 'Email hoặc mật khẩu không đúng' });

    if (user.status === 'BANNED') return res.status(403).json({ message: 'Tài khoản bị khóa' });

    const loyalty = await LoyaltyAccount.findOne({ userId: user._id });
    const token = signToken(user._id);
    res.json({ token, user, loyaltyAccount: loyalty });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMe = async (req, res) => {
  const loyalty = await LoyaltyAccount.findOne({ userId: req.user._id });
  res.json({ user: req.user, loyaltyAccount: loyalty });
};

const jwt  = require('jsonwebtoken');
const User = require('../models/User');

exports.protect = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.startsWith('Bearer ')
      ? req.headers.authorization.split(' ')[1]
      : null;
    if (!token) return res.status(401).json({ message: 'Không có quyền truy cập' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-passwordHash');
    if (!req.user) return res.status(401).json({ message: 'Token không hợp lệ' });
    if (req.user.status === 'BANNED') return res.status(403).json({ message: 'Tài khoản bị khóa' });
    next();
  } catch {
    res.status(401).json({ message: 'Token hết hạn hoặc không hợp lệ' });
  }
};

exports.adminOnly = (req, res, next) => {
  if (req.user?.role !== 'ADMIN') return res.status(403).json({ message: 'Chỉ admin mới có quyền' });
  next();
};

exports.customerOnly = (req, res, next) => {
  if (req.user?.role !== 'CUSTOMER') return res.status(403).json({ message: 'Chỉ khách hàng mới có quyền' });
  next();
};

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

const generateTokens = (userId) => {
  const accessToken = jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
  const refreshToken = jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRE || '30d',
  });
  return { accessToken, refreshToken };
};

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role = 'client', phone } = req.body;

    const existing = await User.scope('withPassword').findOne({ where: { email } });
    if (existing) {
      return res.status(400).json({ message: 'Email đã được sử dụng' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, password: hashedPassword, role, phone });

    const { accessToken, refreshToken } = generateTokens(user.id);
    await User.update({ refresh_token: refreshToken }, { where: { id: user.id } });

    const userData = await User.findByPk(user.id);
    res.status(201).json({
      message: 'Đăng ký thành công',
      user: userData,
      accessToken,
      refreshToken,
    });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.scope('withPassword').findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: 'Email hoặc mật khẩu không đúng' });
    }

    if (!user.is_active) {
      return res.status(403).json({ message: 'Tài khoản đã bị khóa. Liên hệ admin để mở lại' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Email hoặc mật khẩu không đúng' });
    }

    const { accessToken, refreshToken } = generateTokens(user.id);
    await User.update({ refresh_token: refreshToken }, { where: { id: user.id } });

    const userData = await User.findByPk(user.id);
    res.json({
      message: 'Đăng nhập thành công',
      user: userData,
      accessToken,
      refreshToken,
    });
  } catch (error) {
    next(error);
  }
};

exports.refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(401).json({ message: 'Không có refresh token' });
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await User.scope('withPassword').findOne({
      where: { id: decoded.id, refresh_token: refreshToken },
    });

    if (!user) {
      return res.status(401).json({ message: 'Refresh token không hợp lệ' });
    }

    const tokens = generateTokens(user.id);
    await User.update({ refresh_token: tokens.refreshToken }, { where: { id: user.id } });

    res.json(tokens);
  } catch (error) {
    return res.status(401).json({ message: 'Refresh token không hợp lệ hoặc đã hết hạn' });
  }
};

exports.getMe = async (req, res) => {
  res.json({ user: req.user });
};

exports.logout = async (req, res, next) => {
  try {
    await User.update({ refresh_token: null }, { where: { id: req.user.id } });
    res.json({ message: 'Đăng xuất thành công' });
  } catch (error) {
    next(error);
  }
};

exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.scope('withPassword').findByPk(req.user.id);

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Mật khẩu hiện tại không đúng' });
    }

    const hashed = await bcrypt.hash(newPassword, 12);
    await User.update({ password: hashed }, { where: { id: req.user.id } });

    res.json({ message: 'Đổi mật khẩu thành công' });
  } catch (error) {
    next(error);
  }
};

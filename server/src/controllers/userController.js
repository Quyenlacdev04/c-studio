const { User, Project, Task } = require('../models');
const bcrypt = require('bcryptjs');
const cloudinary = require('../config/cloudinary');

exports.getUsers = async (req, res, next) => {
  try {
    const { role, search, page = 1, limit = 20 } = req.query;
    const { Op } = require('sequelize');
    const where = {};

    if (role) where.role = role;
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
      ];
    }

    const { count, rows } = await User.findAndCountAll({
      where,
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: (page - 1) * limit,
    });

    res.json({ users: rows, total: count, page: parseInt(page), totalPages: Math.ceil(count / limit) });
  } catch (error) {
    next(error);
  }
};

exports.getUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng' });
    res.json({ user });
  } catch (error) {
    next(error);
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    const userId = req.params.id === 'me' ? req.user.id : parseInt(req.params.id);

    // Only admin can update other users
    if (userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Không có quyền' });
    }

    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng' });

    const updates = {};
    const allowedFields = ['name', 'phone', 'bio'];
    if (req.user.role === 'admin') allowedFields.push('role', 'is_active');

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    // Avatar upload
    if (req.file) {
      const result = await cloudinary.uploader.upload(
        `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`,
        { folder: 'quyen-studio/avatars', transformation: [{ width: 400, height: 400, crop: 'fill' }] }
      );
      updates.avatar_url = result.secure_url;
    }

    await user.update(updates);
    const updated = await User.findByPk(userId);
    res.json({ message: 'Cập nhật thành công', user: updated });
  } catch (error) {
    next(error);
  }
};

exports.toggleActive = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng' });
    if (user.id === req.user.id) return res.status(400).json({ message: 'Không thể khóa chính mình' });

    await user.update({ is_active: !user.is_active });
    res.json({ message: `Tài khoản đã ${user.is_active ? 'bị khóa' : 'được mở'}`, user });
  } catch (error) {
    next(error);
  }
};

exports.getEditors = async (req, res, next) => {
  try {
    const editors = await User.findAll({
      where: { role: 'editor', is_active: true },
      attributes: ['id', 'name', 'email', 'avatar_url'],
    });
    res.json({ editors });
  } catch (error) {
    next(error);
  }
};

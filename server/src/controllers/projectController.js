const { Project, User, Task, File, Comment } = require('../models');
const { Op } = require('sequelize');
const cloudinary = require('../config/cloudinary');

exports.getProjects = async (req, res, next) => {
  try {
    const { status, priority, search, page = 1, limit = 12 } = req.query;
    const where = {};

    // Role-based filtering
    if (req.user.role === 'client') {
      where.client_id = req.user.id;
    }

    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (search) {
      where[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
      ];
    }

    const offset = (page - 1) * limit;
    const { count, rows } = await Project.findAndCountAll({
      where,
      include: [
        { model: User, as: 'client', attributes: ['id', 'name', 'email', 'avatar_url'] },
        { model: User, as: 'creator', attributes: ['id', 'name', 'email', 'avatar_url'] },
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset),
    });

    res.json({
      projects: rows,
      total: count,
      page: parseInt(page),
      totalPages: Math.ceil(count / limit),
    });
  } catch (error) {
    next(error);
  }
};

exports.getProject = async (req, res, next) => {
  try {
    const project = await Project.findByPk(req.params.id, {
      include: [
        { model: User, as: 'client', attributes: ['id', 'name', 'email', 'avatar_url', 'phone'] },
        { model: User, as: 'creator', attributes: ['id', 'name', 'email', 'avatar_url'] },
        {
          model: Task,
          as: 'tasks',
          include: [
            { model: User, as: 'assignee', attributes: ['id', 'name', 'avatar_url'] },
          ],
        },
      ],
    });

    if (!project) return res.status(404).json({ message: 'Không tìm thấy project' });

    // Check access
    if (req.user.role === 'client' && project.client_id !== req.user.id) {
      return res.status(403).json({ message: 'Bạn không có quyền xem project này' });
    }

    res.json({ project });
  } catch (error) {
    next(error);
  }
};

exports.createProject = async (req, res, next) => {
  try {
    const { title, description, deadline, priority, budget, client_id } = req.body;

    const clientId = req.user.role === 'client' ? req.user.id : (client_id || req.user.id);

    let thumbnail_url = null;
    if (req.file) {
      const result = await cloudinary.uploader.upload(
        `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`,
        { folder: 'quyen-studio/thumbnails', resource_type: 'image' }
      );
      thumbnail_url = result.secure_url;
    }

    const project = await Project.create({
      title, description, deadline, priority, budget,
      client_id: clientId,
      created_by: req.user.id,
      thumbnail_url,
    });

    const fullProject = await Project.findByPk(project.id, {
      include: [
        { model: User, as: 'client', attributes: ['id', 'name', 'email', 'avatar_url'] },
        { model: User, as: 'creator', attributes: ['id', 'name', 'email', 'avatar_url'] },
      ],
    });

    // Realtime
    const io = req.app.get('io');
    io.emit('project:created', fullProject);

    res.status(201).json({ message: 'Tạo project thành công', project: fullProject });
  } catch (error) {
    next(error);
  }
};

exports.updateProject = async (req, res, next) => {
  try {
    const project = await Project.findByPk(req.params.id);
    if (!project) return res.status(404).json({ message: 'Không tìm thấy project' });

    if (req.user.role === 'client' && project.client_id !== req.user.id) {
      return res.status(403).json({ message: 'Bạn không có quyền chỉnh sửa project này' });
    }

    const allowedFields = ['title', 'description', 'status', 'priority', 'deadline', 'budget', 'progress'];
    if (req.user.role === 'admin') allowedFields.push('client_id');

    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    if (req.file) {
      const result = await cloudinary.uploader.upload(
        `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`,
        { folder: 'quyen-studio/thumbnails', resource_type: 'image' }
      );
      updates.thumbnail_url = result.secure_url;
    }

    await project.update(updates);

    const updated = await Project.findByPk(project.id, {
      include: [
        { model: User, as: 'client', attributes: ['id', 'name', 'email', 'avatar_url'] },
        { model: User, as: 'creator', attributes: ['id', 'name', 'email', 'avatar_url'] },
      ],
    });

    const io = req.app.get('io');
    io.to(`project_${project.id}`).emit('project:updated', updated);

    res.json({ message: 'Cập nhật project thành công', project: updated });
  } catch (error) {
    next(error);
  }
};

exports.deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findByPk(req.params.id);
    if (!project) return res.status(404).json({ message: 'Không tìm thấy project' });

    await project.destroy();

    const io = req.app.get('io');
    io.emit('project:deleted', { id: req.params.id });

    res.json({ message: 'Xóa project thành công' });
  } catch (error) {
    next(error);
  }
};

exports.getDashboardStats = async (req, res, next) => {
  try {
    const where = req.user.role === 'client' ? { client_id: req.user.id } : {};

    const [totalProjects, pending, editing, reviewing, completed, totalTasks] = await Promise.all([
      Project.count({ where }),
      Project.count({ where: { ...where, status: 'pending' } }),
      Project.count({ where: { ...where, status: 'editing' } }),
      Project.count({ where: { ...where, status: 'reviewing' } }),
      Project.count({ where: { ...where, status: 'completed' } }),
      Task.count(req.user.role === 'editor' ? { where: { assigned_to: req.user.id } } : {}),
    ]);

    // Recent projects
    const recentProjects = await Project.findAll({
      where,
      include: [{ model: User, as: 'client', attributes: ['id', 'name', 'avatar_url'] }],
      order: [['created_at', 'DESC']],
      limit: 5,
    });

    res.json({
      stats: { totalProjects, pending, editing, reviewing, completed, totalTasks },
      recentProjects,
    });
  } catch (error) {
    next(error);
  }
};

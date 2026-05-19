const { Task, User, Project, Notification } = require('../models');
const { Op } = require('sequelize');

const sendNotification = async (io, userId, notification) => {
  const notif = await Notification.create({ user_id: userId, ...notification });
  io.to(`user_${userId}`).emit('notification:new', notif);
};

exports.getTasks = async (req, res, next) => {
  try {
    const { project_id, status, assigned_to } = req.query;
    const where = {};

    if (project_id) where.project_id = project_id;
    if (status) where.status = status;

    if (req.user.role === 'editor') {
      where.assigned_to = req.user.id;
    } else if (assigned_to) {
      where.assigned_to = assigned_to;
    }

    const tasks = await Task.findAll({
      where,
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'avatar_url', 'email'] },
        { model: User, as: 'assigner', attributes: ['id', 'name', 'avatar_url'] },
        { model: Project, as: 'project', attributes: ['id', 'title', 'status'] },
      ],
      order: [['position', 'ASC'], ['created_at', 'DESC']],
    });

    res.json({ tasks });
  } catch (error) {
    next(error);
  }
};

exports.createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, project_id, assigned_to, due_date } = req.body;

    const project = await Project.findByPk(project_id);
    if (!project) return res.status(404).json({ message: 'Không tìm thấy project' });

    // Count tasks for position
    const count = await Task.count({ where: { project_id, status: status || 'todo' } });

    const task = await Task.create({
      title, description, status: status || 'todo', priority,
      project_id, assigned_to, assigned_by: req.user.id,
      due_date, position: count,
    });

    const fullTask = await Task.findByPk(task.id, {
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'avatar_url', 'email'] },
        { model: User, as: 'assigner', attributes: ['id', 'name', 'avatar_url'] },
        { model: Project, as: 'project', attributes: ['id', 'title'] },
      ],
    });

    const io = req.app.get('io');
    io.to(`project_${project_id}`).emit('task:created', fullTask);

    // Notify assignee
    if (assigned_to) {
      await sendNotification(io, assigned_to, {
        title: 'Task mới được giao',
        message: `Bạn được giao task: "${title}" trong project "${project.title}"`,
        type: 'task',
        ref_id: task.id,
        ref_type: 'task',
      });
    }

    res.status(201).json({ message: 'Tạo task thành công', task: fullTask });
  } catch (error) {
    next(error);
  }
};

exports.updateTask = async (req, res, next) => {
  try {
    const task = await Task.findByPk(req.params.id, {
      include: [{ model: Project, as: 'project', attributes: ['id', 'title'] }],
    });
    if (!task) return res.status(404).json({ message: 'Không tìm thấy task' });

    const { title, description, status, priority, assigned_to, due_date, position } = req.body;
    const oldStatus = task.status;

    await task.update({ title, description, status, priority, assigned_to, due_date, position });

    const updated = await Task.findByPk(task.id, {
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'avatar_url', 'email'] },
        { model: User, as: 'assigner', attributes: ['id', 'name', 'avatar_url'] },
        { model: Project, as: 'project', attributes: ['id', 'title'] },
      ],
    });

    const io = req.app.get('io');
    io.to(`project_${task.project_id}`).emit('task:updated', updated);

    // Notify if status changed
    if (status && status !== oldStatus && task.assigned_to) {
      await sendNotification(io, task.assigned_to, {
        title: 'Trạng thái task thay đổi',
        message: `Task "${task.title}" đã chuyển sang "${status}"`,
        type: 'task',
        ref_id: task.id,
        ref_type: 'task',
      });
    }

    res.json({ message: 'Cập nhật task thành công', task: updated });
  } catch (error) {
    next(error);
  }
};

exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findByPk(req.params.id);
    if (!task) return res.status(404).json({ message: 'Không tìm thấy task' });

    const projectId = task.project_id;
    await task.destroy();

    const io = req.app.get('io');
    io.to(`project_${projectId}`).emit('task:deleted', { id: req.params.id });

    res.json({ message: 'Xóa task thành công' });
  } catch (error) {
    next(error);
  }
};

exports.updateTaskStatus = async (req, res, next) => {
  try {
    const { status, position } = req.body;
    const task = await Task.findByPk(req.params.id);
    if (!task) return res.status(404).json({ message: 'Không tìm thấy task' });

    await task.update({ status, position });

    const updated = await Task.findByPk(task.id, {
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'avatar_url'] },
        { model: Project, as: 'project', attributes: ['id', 'title'] },
      ],
    });

    const io = req.app.get('io');
    io.to(`project_${task.project_id}`).emit('task:updated', updated);

    res.json({ message: 'Cập nhật trạng thái thành công', task: updated });
  } catch (error) {
    next(error);
  }
};

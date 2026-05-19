const { Comment, User, Project, Notification } = require('../models');

exports.getComments = async (req, res, next) => {
  try {
    const { project_id } = req.params;

    const comments = await Comment.findAll({
      where: { project_id, parent_id: null },
      include: [
        { model: User, as: 'author', attributes: ['id', 'name', 'avatar_url', 'role'] },
        {
          model: Comment,
          as: 'replies',
          include: [{ model: User, as: 'author', attributes: ['id', 'name', 'avatar_url', 'role'] }],
          order: [['created_at', 'ASC']],
        },
      ],
      order: [['created_at', 'DESC']],
    });

    res.json({ comments });
  } catch (error) {
    next(error);
  }
};

exports.createComment = async (req, res, next) => {
  try {
    const { project_id } = req.params;
    const { content, parent_id } = req.body;

    const project = await Project.findByPk(project_id);
    if (!project) return res.status(404).json({ message: 'Không tìm thấy project' });

    const comment = await Comment.create({
      content, project_id: parseInt(project_id),
      user_id: req.user.id, parent_id: parent_id || null,
    });

    const fullComment = await Comment.findByPk(comment.id, {
      include: [
        { model: User, as: 'author', attributes: ['id', 'name', 'avatar_url', 'role'] },
        {
          model: Comment,
          as: 'replies',
          include: [{ model: User, as: 'author', attributes: ['id', 'name', 'avatar_url', 'role'] }],
        },
      ],
    });

    const io = req.app.get('io');
    io.to(`project_${project_id}`).emit('comment:new', fullComment);

    // Notify project owner
    if (project.client_id !== req.user.id) {
      const notif = await Notification.create({
        user_id: project.client_id,
        title: 'Bình luận mới',
        message: `${req.user.name} đã bình luận trong project "${project.title}"`,
        type: 'comment',
        ref_id: parseInt(project_id),
        ref_type: 'project',
      });
      io.to(`user_${project.client_id}`).emit('notification:new', notif);
    }

    res.status(201).json({ message: 'Thêm bình luận thành công', comment: fullComment });
  } catch (error) {
    next(error);
  }
};

exports.updateComment = async (req, res, next) => {
  try {
    const comment = await Comment.findByPk(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Không tìm thấy bình luận' });

    if (comment.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Bạn không có quyền sửa bình luận này' });
    }

    await comment.update({ content: req.body.content, is_edited: true });
    res.json({ message: 'Cập nhật bình luận thành công', comment });
  } catch (error) {
    next(error);
  }
};

exports.deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findByPk(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Không tìm thấy bình luận' });

    if (comment.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Bạn không có quyền xóa bình luận này' });
    }

    await comment.destroy();
    res.json({ message: 'Xóa bình luận thành công' });
  } catch (error) {
    next(error);
  }
};

const { File, Project, User } = require('../models');
const cloudinary = require('../config/cloudinary');
const { Readable } = require('stream');

const getFileType = (mimetype) => {
  if (mimetype.startsWith('video/')) return 'video';
  if (mimetype.startsWith('image/')) return 'image';
  if (mimetype.startsWith('audio/')) return 'audio';
  if (mimetype === 'application/pdf' || mimetype.includes('document') || mimetype.includes('word')) return 'document';
  return 'other';
};

const getResourceType = (mimetype) => {
  if (mimetype.startsWith('video/')) return 'video';
  if (mimetype.startsWith('image/')) return 'image';
  return 'raw';
};

const uploadToCloudinary = (buffer, options) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(error);
      resolve(result);
    });
    const readable = new Readable();
    readable.push(buffer);
    readable.push(null);
    readable.pipe(stream);
  });
};

exports.getFiles = async (req, res, next) => {
  try {
    const { project_id } = req.params;
    const { type } = req.query;
    const where = { project_id };
    if (type) where.file_type = type;

    const files = await File.findAll({
      where,
      include: [
        { model: User, as: 'uploader', attributes: ['id', 'name', 'avatar_url'] },
      ],
      order: [['created_at', 'DESC']],
    });

    res.json({ files });
  } catch (error) {
    next(error);
  }
};

exports.uploadFile = async (req, res, next) => {
  try {
    const { project_id } = req.params;
    if (!req.file) return res.status(400).json({ message: 'Vui lòng chọn file để upload' });

    const project = await Project.findByPk(project_id);
    if (!project) return res.status(404).json({ message: 'Không tìm thấy project' });

    const fileType = getFileType(req.file.mimetype);
    const resourceType = getResourceType(req.file.mimetype);

    const result = await uploadToCloudinary(req.file.buffer, {
      folder: `quyen-studio/projects/${project_id}`,
      resource_type: resourceType,
      use_filename: true,
      unique_filename: true,
    });

    const file = await File.create({
      filename: result.public_id.split('/').pop(),
      original_name: req.file.originalname,
      file_url: result.secure_url,
      public_id: result.public_id,
      file_type: fileType,
      file_size: req.file.size,
      mime_type: req.file.mimetype,
      project_id: parseInt(project_id),
      uploaded_by: req.user.id,
      thumbnail_url: result.thumbnail_url || null,
      duration: result.duration || null,
    });

    const fullFile = await File.findByPk(file.id, {
      include: [{ model: User, as: 'uploader', attributes: ['id', 'name', 'avatar_url'] }],
    });

    const io = req.app.get('io');
    io.to(`project_${project_id}`).emit('file:uploaded', fullFile);

    res.status(201).json({ message: 'Upload file thành công', file: fullFile });
  } catch (error) {
    next(error);
  }
};

exports.deleteFile = async (req, res, next) => {
  try {
    const file = await File.findByPk(req.params.id);
    if (!file) return res.status(404).json({ message: 'Không tìm thấy file' });

    if (file.uploaded_by !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Bạn không có quyền xóa file này' });
    }

    // Delete from Cloudinary
    if (file.public_id) {
      const resourceType = getResourceType(file.mime_type || 'application/octet-stream');
      await cloudinary.uploader.destroy(file.public_id, { resource_type: resourceType });
    }

    await file.destroy();

    const io = req.app.get('io');
    io.to(`project_${file.project_id}`).emit('file:deleted', { id: req.params.id });

    res.json({ message: 'Xóa file thành công' });
  } catch (error) {
    next(error);
  }
};

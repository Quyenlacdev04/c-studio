const express = require('express');
const router = express.Router();

router.use('/auth', require('./auth.routes'));
router.use('/projects', require('./project.routes'));
router.use('/tasks', require('./task.routes'));
router.use('/notifications', require('./notification.routes'));
router.use('/users', require('./user.routes'));

// Nested routes under projects
const authenticate = require('../middlewares/auth');
router.use('/projects/:project_id/files', require('./file.routes'));
router.use('/projects/:project_id/comments', require('./comment.routes'));

// Standalone file delete
router.delete('/files/:id', authenticate, require('../controllers/fileController').deleteFile);

module.exports = router;

const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const authenticate = require('../middlewares/auth');
const roleGuard = require('../middlewares/roleGuard');
const upload = require('../middlewares/upload');

router.use(authenticate);

router.get('/stats', projectController.getDashboardStats);
router.get('/', projectController.getProjects);
router.post('/', upload.single('thumbnail'), projectController.createProject);
router.get('/:id', projectController.getProject);
router.put('/:id', upload.single('thumbnail'), projectController.updateProject);
router.delete('/:id', roleGuard('admin'), projectController.deleteProject);

module.exports = router;

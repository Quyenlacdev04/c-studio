const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const authenticate = require('../middlewares/auth');
const roleGuard = require('../middlewares/roleGuard');

router.use(authenticate);

router.get('/', taskController.getTasks);
router.post('/', roleGuard('admin', 'editor'), taskController.createTask);
router.put('/:id', taskController.updateTask);
router.patch('/:id/status', taskController.updateTaskStatus);
router.delete('/:id', roleGuard('admin'), taskController.deleteTask);

module.exports = router;

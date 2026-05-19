const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authenticate = require('../middlewares/auth');
const roleGuard = require('../middlewares/roleGuard');
const upload = require('../middlewares/upload');

router.use(authenticate);

router.get('/editors', userController.getEditors);
router.get('/me', (req, res) => res.json({ user: req.user }));
router.put('/me', upload.single('avatar'), userController.updateUser);
router.get('/', roleGuard('admin'), userController.getUsers);
router.get('/:id', roleGuard('admin'), userController.getUser);
router.put('/:id', roleGuard('admin'), upload.single('avatar'), userController.updateUser);
router.patch('/:id/toggle-active', roleGuard('admin'), userController.toggleActive);

module.exports = router;

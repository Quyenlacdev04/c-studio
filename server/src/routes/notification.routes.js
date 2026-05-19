const express = require('express');
const router = express.Router();
const notifController = require('../controllers/notificationController');
const authenticate = require('../middlewares/auth');

router.use(authenticate);

router.get('/', notifController.getNotifications);
router.patch('/:id/read', notifController.markRead);
router.patch('/read-all', notifController.markAllRead);
router.delete('/:id', notifController.deleteNotification);

module.exports = router;

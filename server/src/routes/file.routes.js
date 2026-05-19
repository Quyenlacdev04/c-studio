const express = require('express');
const router = express.Router({ mergeParams: true });
const fileController = require('../controllers/fileController');
const authenticate = require('../middlewares/auth');
const upload = require('../middlewares/upload');

router.use(authenticate);

router.get('/', fileController.getFiles);
router.post('/', upload.single('file'), fileController.uploadFile);
router.delete('/:id', fileController.deleteFile);

module.exports = router;

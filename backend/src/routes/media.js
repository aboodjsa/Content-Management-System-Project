const express = require('express');
const router = express.Router();
const mediaController = require('../controllers/mediaController');
const { authenticate, authorize } = require('../middleware/auth');
const { upload, handleUploadError } = require('../middleware/upload');
const { idParamValidation } = require('../middleware/validation');

router.get('/statistics', authenticate, authorize('admin'), mediaController.getMediaStatistics);
router.get('/', authenticate, mediaController.getAllMedia);
router.get('/:id', authenticate, idParamValidation, mediaController.getMedia);
router.post('/upload', authenticate, authorize('admin', 'editor', 'author'), upload.single('file'), handleUploadError, mediaController.uploadFile);
router.put('/:id', authenticate, idParamValidation, mediaController.updateMedia);
router.delete('/:id', authenticate, idParamValidation, mediaController.deleteMedia);

module.exports = router;

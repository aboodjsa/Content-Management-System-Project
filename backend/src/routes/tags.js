const express = require('express');
const router = express.Router();
const tagController = require('../controllers/tagController');
const { authenticate, authorize } = require('../middleware/auth');
const { createTagValidation, updateTagValidation, idParamValidation } = require('../middleware/validation');

router.get('/popular', tagController.getPopularTags);
router.get('/', tagController.getTags);
router.get('/:id', idParamValidation, tagController.getTag);
router.post('/', authenticate, authorize('admin', 'editor'), createTagValidation, tagController.createTag);
router.put('/:id', authenticate, authorize('admin', 'editor'), idParamValidation, updateTagValidation, tagController.updateTag);
router.delete('/:id', authenticate, authorize('admin'), idParamValidation, tagController.deleteTag);

module.exports = router;

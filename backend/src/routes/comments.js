const express = require('express');
const router = express.Router();
const commentController = require('../controllers/commentController');
const { authenticate, authorize } = require('../middleware/auth');
const { createCommentValidation, updateCommentValidation, idParamValidation, paginationValidation } = require('../middleware/validation');

router.get('/statistics', authenticate, authorize('admin', 'editor'), commentController.getCommentStatistics);
router.get('/', authenticate, authorize('admin', 'editor'), paginationValidation, commentController.getAllComments);
router.get('/post/:postId', authenticate, paginationValidation, commentController.getPostComments);
router.post('/post/:postId', authenticate, createCommentValidation, commentController.createComment);
router.put('/:id', authenticate, idParamValidation, updateCommentValidation, commentController.updateComment);
router.put('/:id/status', authenticate, authorize('admin', 'editor'), idParamValidation, commentController.updateCommentStatus);
router.delete('/:id', authenticate, idParamValidation, commentController.deleteComment);

module.exports = router;

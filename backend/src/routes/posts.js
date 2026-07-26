const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const { authenticate, authorize, optionalAuth } = require('../middleware/auth');
const { createPostValidation, updatePostValidation, idParamValidation, paginationValidation } = require('../middleware/validation');

router.get('/statistics', authenticate, authorize('admin', 'editor'), postController.getPostStatistics);
router.get('/slug/:slug', optionalAuth, postController.getPostBySlug);
router.get('/', optionalAuth, paginationValidation, postController.getPosts);
router.get('/:id', optionalAuth, idParamValidation, postController.getPost);
router.post('/', authenticate, authorize('admin', 'editor', 'author'), createPostValidation, postController.createPost);
router.put('/:id', authenticate, authorize('admin', 'editor', 'author'), idParamValidation, updatePostValidation, postController.updatePost);
router.delete('/:id', authenticate, authorize('admin', 'editor'), idParamValidation, postController.deletePost);

module.exports = router;

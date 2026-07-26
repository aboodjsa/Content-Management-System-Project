const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { authenticate, authorize } = require('../middleware/auth');
const { createCategoryValidation, updateCategoryValidation, idParamValidation } = require('../middleware/validation');

router.get('/tree', categoryController.getCategoryTree);
router.get('/', categoryController.getCategories);
router.get('/:id', idParamValidation, categoryController.getCategory);
router.post('/', authenticate, authorize('admin', 'editor'), createCategoryValidation, categoryController.createCategory);
router.put('/:id', authenticate, authorize('admin', 'editor'), idParamValidation, updateCategoryValidation, categoryController.updateCategory);
router.delete('/:id', authenticate, authorize('admin'), idParamValidation, categoryController.deleteCategory);

module.exports = router;

const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');
const { idParamValidation, updateUserRoleValidation, paginationValidation } = require('../middleware/validation');

router.get('/statistics', authenticate, authorize('admin'), userController.getUserStatistics);
router.get('/', authenticate, authorize('admin'), paginationValidation, userController.getUsers);
router.get('/:id', authenticate, authorize('admin'), idParamValidation, userController.getUser);
router.put('/:id/role', authenticate, authorize('admin'), idParamValidation, updateUserRoleValidation, userController.updateUserRole);
router.put('/:id/toggle-status', authenticate, authorize('admin'), idParamValidation, userController.toggleUserStatus);
router.delete('/:id', authenticate, authorize('admin'), idParamValidation, userController.deleteUser);

module.exports = router;

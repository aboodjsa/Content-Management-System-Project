const User = require('../models/User');
const { successResponse, errorResponse, paginate, getPaginationMeta } = require('../utils/helpers');
const logger = require('../utils/logger');

const getUsers = async (req, res) => {
  try {
    const { page, limit, role, search, is_active } = req.query;
    const { page: pageNum, limit: limitNum, offset } = paginate(page, limit);

    const result = await User.findAll({
      page: pageNum, limit: limitNum, offset,
      role: role || undefined,
      search: search || undefined,
      is_active: is_active !== undefined ? is_active === 'true' : undefined
    });

    const pagination = getPaginationMeta(result.total, pageNum, limitNum);
    res.json(successResponse({ users: result.users, pagination }));
  } catch (error) {
    logger.error('Get users error:', error);
    res.status(500).json(errorResponse('Failed to fetch users'));
  }
};

const getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json(errorResponse('User not found'));
    }
    res.json(successResponse({ user }));
  } catch (error) {
    logger.error('Get user error:', error);
    res.status(500).json(errorResponse('Failed to fetch user'));
  }
};

const updateUserRole = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json(errorResponse('User not found'));
    }

    const { role } = req.body;
    const updatedUser = await User.updateRole(req.params.id, role);
    logger.info(`User role updated: ${updatedUser.username} -> ${role}`);
    res.json(successResponse({ user: updatedUser }, 'User role updated successfully'));
  } catch (error) {
    logger.error('Update user role error:', error);
    res.status(500).json(errorResponse('Failed to update user role'));
  }
};

const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json(errorResponse('User not found'));
    }

    if (user.user_id === req.user.user_id) {
      return res.status(400).json(errorResponse('Cannot deactivate yourself'));
    }

    const updatedUser = await User.update(req.params.id, { is_active: !user.is_active });
    logger.info(`User ${updatedUser.username} ${updatedUser.is_active ? 'activated' : 'deactivated'}`);
    res.json(successResponse({ user: updatedUser }, `User ${updatedUser.is_active ? 'activated' : 'deactivated'} successfully`));
  } catch (error) {
    logger.error('Toggle user status error:', error);
    res.status(500).json(errorResponse('Failed to toggle user status'));
  }
};

const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json(errorResponse('User not found'));
    }

    if (user.user_id === req.user.user_id) {
      return res.status(400).json(errorResponse('Cannot delete yourself'));
    }

    await User.delete(req.params.id);
    logger.info(`User deleted: ${user.username}`);
    res.json(successResponse(null, 'User deleted successfully'));
  } catch (error) {
    logger.error('Delete user error:', error);
    res.status(500).json(errorResponse('Failed to delete user'));
  }
};

const getUserStatistics = async (req, res) => {
  try {
    const statistics = await User.getStatistics();
    res.json(successResponse({ statistics }));
  } catch (error) {
    logger.error('Get user statistics error:', error);
    res.status(500).json(errorResponse('Failed to fetch user statistics'));
  }
};

module.exports = { getUsers, getUser, updateUserRole, toggleUserStatus, deleteUser, getUserStatistics };

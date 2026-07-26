const { body, param, query, validationResult } = require('express-validator');
const { errorResponse } = require('../utils/helpers');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map(err => ({
      field: err.path,
      message: err.msg
    }));
    return res.status(400).json(errorResponse('Validation failed', formattedErrors));
  }
  next();
};

const registerValidation = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 50 }).withMessage('Username must be between 3 and 50 characters')
    .matches(/^[a-zA-Z0-9_]+$/).withMessage('Username can only contain letters, numbers, and underscores'),
  body('email')
    .trim()
    .isEmail().withMessage('Valid email is required')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
    .matches(/[A-Z]/).withMessage('Password must contain an uppercase letter')
    .matches(/[0-9]/).withMessage('Password must contain a number'),
  body('first_name').optional().trim().isLength({ max: 50 }),
  body('last_name').optional().trim().isLength({ max: 50 }),
  handleValidationErrors
];

const loginValidation = [
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidationErrors
];

const createPostValidation = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 255 }),
  body('content').notEmpty().withMessage('Content is required'),
  body('category_id').optional().isInt().withMessage('Invalid category'),
  body('status').optional().isIn(['draft', 'published', 'archived']).withMessage('Invalid status'),
  body('meta_title').optional().isLength({ max: 255 }),
  body('meta_description').optional().isLength({ max: 500 }),
  body('meta_keywords').optional(),
  body('is_featured').optional().isBoolean(),
  body('allow_comments').optional().isBoolean(),
  handleValidationErrors
];

const updatePostValidation = [
  body('title').optional().trim().notEmpty().withMessage('Title cannot be empty').isLength({ max: 255 }),
  body('content').optional().notEmpty().withMessage('Content cannot be empty'),
  body('category_id').optional({ nullable: true }).isInt().withMessage('Invalid category'),
  body('status').optional().isIn(['draft', 'published', 'archived']).withMessage('Invalid status'),
  body('meta_title').optional().isLength({ max: 255 }),
  body('meta_description').optional().isLength({ max: 500 }),
  body('is_featured').optional().isBoolean(),
  body('allow_comments').optional().isBoolean(),
  handleValidationErrors
];

const createCategoryValidation = [
  body('name').trim().notEmpty().withMessage('Category name is required').isLength({ max: 100 }),
  body('description').optional().trim(),
  body('parent_id').optional({ nullable: true }).isInt().withMessage('Invalid parent category'),
  body('display_order').optional().isInt({ min: 0 }).withMessage('Display order must be a positive number'),
  handleValidationErrors
];

const updateCategoryValidation = [
  body('name').optional().trim().notEmpty().withMessage('Category name cannot be empty').isLength({ max: 100 }),
  body('description').optional().trim(),
  body('parent_id').optional({ nullable: true }).isInt().withMessage('Invalid parent category'),
  body('display_order').optional().isInt({ min: 0 }).withMessage('Display order must be a positive number'),
  body('is_active').optional().isBoolean(),
  handleValidationErrors
];

const createTagValidation = [
  body('name').trim().notEmpty().withMessage('Tag name is required').isLength({ max: 50 }),
  body('description').optional().trim(),
  handleValidationErrors
];

const updateTagValidation = [
  body('name').optional().trim().notEmpty().withMessage('Tag name cannot be empty').isLength({ max: 50 }),
  body('description').optional().trim(),
  handleValidationErrors
];

const createCommentValidation = [
  body('content').trim().notEmpty().withMessage('Comment content is required').isLength({ max: 5000 }),
  body('parent_id').optional({ nullable: true }).isInt().withMessage('Invalid parent comment'),
  handleValidationErrors
];

const updateCommentValidation = [
  body('content').optional().trim().notEmpty().withMessage('Comment content cannot be empty').isLength({ max: 5000 }),
  handleValidationErrors
];

const updateUserValidation = [
  body('first_name').optional().trim().isLength({ max: 50 }),
  body('last_name').optional().trim().isLength({ max: 50 }),
  body('bio').optional().trim().isLength({ max: 1000 }),
  body('avatar').optional().trim(),
  handleValidationErrors
];

const updateUserRoleValidation = [
  body('role').isIn(['admin', 'editor', 'author', 'subscriber']).withMessage('Invalid role'),
  handleValidationErrors
];

const idParamValidation = [
  param('id').isInt({ min: 1 }).withMessage('Invalid ID'),
  handleValidationErrors
];

const paginationValidation = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  handleValidationErrors
];

module.exports = {
  registerValidation, loginValidation,
  createPostValidation, updatePostValidation,
  createCategoryValidation, updateCategoryValidation,
  createTagValidation, updateTagValidation,
  createCommentValidation, updateCommentValidation,
  updateUserValidation, updateUserRoleValidation,
  idParamValidation, paginationValidation
};

const Category = require('../models/Category');
const { successResponse, errorResponse, paginate, getPaginationMeta, generateSlug } = require('../utils/helpers');
const logger = require('../utils/logger');

const createCategory = async (req, res) => {
  try {
    const { name, description, parent_id, display_order } = req.body;

    const slug = generateSlug(name);
    const slugExists = await Category.checkSlugExists(slug);
    if (slugExists) {
      return res.status(400).json(errorResponse('Category with this name already exists'));
    }

    const category = await Category.create({ name, slug, description, parent_id, display_order });
    logger.info(`Category created: ${category.name}`);
    res.status(201).json(successResponse({ category }, 'Category created successfully'));
  } catch (error) {
    logger.error('Create category error:', error);
    res.status(500).json(errorResponse('Failed to create category'));
  }
};

const getCategories = async (req, res) => {
  try {
    const { page, limit, is_active } = req.query;

    if (!page && !limit) {
      const allCategories = await Category.findAll({ is_active: is_active !== undefined ? is_active === 'true' : undefined });
      return res.json(successResponse({ categories: allCategories.categories }));
    }

    const { page: pageNum, limit: limitNum, offset } = paginate(page, limit);
    const result = await Category.findAll({
      page: pageNum, limit: limitNum, offset,
      is_active: is_active !== undefined ? is_active === 'true' : undefined
    });

    const pagination = getPaginationMeta(result.total, pageNum, limitNum);
    res.json(successResponse({ categories: result.categories, pagination }));
  } catch (error) {
    logger.error('Get categories error:', error);
    res.status(500).json(errorResponse('Failed to fetch categories'));
  }
};

const getCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json(errorResponse('Category not found'));
    }
    res.json(successResponse({ category }));
  } catch (error) {
    logger.error('Get category error:', error);
    res.status(500).json(errorResponse('Failed to fetch category'));
  }
};

const updateCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json(errorResponse('Category not found'));
    }

    const { name, description, parent_id, display_order, is_active } = req.body;
    const updates = {};

    if (name !== undefined) {
      updates.name = name;
      const slug = generateSlug(name);
      const slugExists = await Category.checkSlugExists(slug, req.params.id);
      if (slugExists) {
        return res.status(400).json(errorResponse('Category with this name already exists'));
      }
      updates.slug = slug;
    }
    if (description !== undefined) updates.description = description;
    if (parent_id !== undefined) updates.parent_id = parent_id || null;
    if (display_order !== undefined) updates.display_order = display_order;
    if (is_active !== undefined) updates.is_active = is_active;

    const updatedCategory = await Category.update(req.params.id, updates);
    logger.info(`Category updated: ${updatedCategory.name}`);
    res.json(successResponse({ category: updatedCategory }, 'Category updated successfully'));
  } catch (error) {
    logger.error('Update category error:', error);
    res.status(500).json(errorResponse('Failed to update category'));
  }
};

const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json(errorResponse('Category not found'));
    }

    await Category.delete(req.params.id);
    logger.info(`Category deleted: ${category.name}`);
    res.json(successResponse(null, 'Category deleted successfully'));
  } catch (error) {
    logger.error('Delete category error:', error);
    res.status(500).json(errorResponse('Failed to delete category'));
  }
};

const getCategoryTree = async (req, res) => {
  try {
    const tree = await Category.getCategoryTree();
    res.json(successResponse({ tree }));
  } catch (error) {
    logger.error('Get category tree error:', error);
    res.status(500).json(errorResponse('Failed to fetch category tree'));
  }
};

module.exports = { createCategory, getCategories, getCategory, updateCategory, deleteCategory, getCategoryTree };

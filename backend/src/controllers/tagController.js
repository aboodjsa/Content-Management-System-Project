const Tag = require('../models/Tag');
const { successResponse, errorResponse, paginate, getPaginationMeta, generateSlug } = require('../utils/helpers');
const logger = require('../utils/logger');

const createTag = async (req, res) => {
  try {
    const { name, description } = req.body;

    const slug = generateSlug(name);
    const slugExists = await Tag.checkSlugExists(slug);
    if (slugExists) {
      return res.status(400).json(errorResponse('Tag with this name already exists'));
    }

    const tag = await Tag.create({ name, slug, description });
    logger.info(`Tag created: ${tag.name}`);
    res.status(201).json(successResponse({ tag }, 'Tag created successfully'));
  } catch (error) {
    logger.error('Create tag error:', error);
    res.status(500).json(errorResponse('Failed to create tag'));
  }
};

const getTags = async (req, res) => {
  try {
    const { page, limit, search } = req.query;

    if (!page && !limit) {
      const allTags = await Tag.findAll({ search: search || undefined });
      return res.json(successResponse({ tags: allTags.tags }));
    }

    const { page: pageNum, limit: limitNum, offset } = paginate(page, limit);
    const result = await Tag.findAll({ page: pageNum, limit: limitNum, offset, search: search || undefined });

    const pagination = getPaginationMeta(result.total, pageNum, limitNum);
    res.json(successResponse({ tags: result.tags, pagination }));
  } catch (error) {
    logger.error('Get tags error:', error);
    res.status(500).json(errorResponse('Failed to fetch tags'));
  }
};

const getTag = async (req, res) => {
  try {
    const tag = await Tag.findById(req.params.id);
    if (!tag) {
      return res.status(404).json(errorResponse('Tag not found'));
    }
    res.json(successResponse({ tag }));
  } catch (error) {
    logger.error('Get tag error:', error);
    res.status(500).json(errorResponse('Failed to fetch tag'));
  }
};

const updateTag = async (req, res) => {
  try {
    const tag = await Tag.findById(req.params.id);
    if (!tag) {
      return res.status(404).json(errorResponse('Tag not found'));
    }

    const { name, description } = req.body;
    const updates = {};

    if (name !== undefined) {
      updates.name = name;
      const slug = generateSlug(name);
      const slugExists = await Tag.checkSlugExists(slug, req.params.id);
      if (slugExists) {
        return res.status(400).json(errorResponse('Tag with this name already exists'));
      }
      updates.slug = slug;
    }
    if (description !== undefined) updates.description = description;

    const updatedTag = await Tag.update(req.params.id, updates);
    logger.info(`Tag updated: ${updatedTag.name}`);
    res.json(successResponse({ tag: updatedTag }, 'Tag updated successfully'));
  } catch (error) {
    logger.error('Update tag error:', error);
    res.status(500).json(errorResponse('Failed to update tag'));
  }
};

const deleteTag = async (req, res) => {
  try {
    const tag = await Tag.findById(req.params.id);
    if (!tag) {
      return res.status(404).json(errorResponse('Tag not found'));
    }

    await Tag.delete(req.params.id);
    logger.info(`Tag deleted: ${tag.name}`);
    res.json(successResponse(null, 'Tag deleted successfully'));
  } catch (error) {
    logger.error('Delete tag error:', error);
    res.status(500).json(errorResponse('Failed to delete tag'));
  }
};

const getPopularTags = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const tags = await Tag.getPopular(limit);
    res.json(successResponse({ tags }));
  } catch (error) {
    logger.error('Get popular tags error:', error);
    res.status(500).json(errorResponse('Failed to fetch popular tags'));
  }
};

module.exports = { createTag, getTags, getTag, updateTag, deleteTag, getPopularTags };

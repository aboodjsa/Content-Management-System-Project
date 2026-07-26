const Comment = require('../models/Comment');
const Post = require('../models/Post');
const { successResponse, errorResponse, paginate, getPaginationMeta } = require('../utils/helpers');
const logger = require('../utils/logger');

const createComment = async (req, res) => {
  try {
    const { content, parent_id } = req.body;
    const postId = req.params.postId;

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json(errorResponse('Post not found'));
    }

    if (post.allow_comments === false) {
      return res.status(403).json(errorResponse('Comments are disabled for this post'));
    }

    const comment = await Comment.create({
      post_id: postId,
      user_id: req.user.user_id,
      parent_id: parent_id || null,
      content,
      ip_address: req.ip,
      user_agent: req.headers['user-agent']
    });

    logger.info(`Comment created on post ${postId} by user ${req.user.user_id}`);
    res.status(201).json(successResponse({ comment }, 'Comment created successfully'));
  } catch (error) {
    logger.error('Create comment error:', error);
    res.status(500).json(errorResponse('Failed to create comment'));
  }
};

const getPostComments = async (req, res) => {
  try {
    const { page, limit, status } = req.query;
    const { page: pageNum, limit: limitNum, offset } = paginate(page, limit);

    const effectiveStatus = req.user && ['admin', 'editor'].includes(req.user.role)
      ? status || undefined
      : 'approved';

    const result = await Comment.findByPost(req.params.postId, {
      page: pageNum, limit: limitNum, offset,
      status: effectiveStatus
    });

    const pagination = getPaginationMeta(result.total, pageNum, limitNum);
    res.json(successResponse({ comments: result.comments, pagination }));
  } catch (error) {
    logger.error('Get post comments error:', error);
    res.status(500).json(errorResponse('Failed to fetch comments'));
  }
};

const getAllComments = async (req, res) => {
  try {
    const { page, limit, status, post_id } = req.query;
    const { page: pageNum, limit: limitNum, offset } = paginate(page, limit);

    const result = await Comment.findAll({
      page: pageNum, limit: limitNum, offset,
      status: status || undefined,
      post_id: post_id || undefined
    });

    const pagination = getPaginationMeta(result.total, pageNum, limitNum);
    res.json(successResponse({ comments: result.comments, pagination }));
  } catch (error) {
    logger.error('Get all comments error:', error);
    res.status(500).json(errorResponse('Failed to fetch comments'));
  }
};

const updateComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json(errorResponse('Comment not found'));
    }

    if (comment.user_id !== req.user.user_id && !['admin', 'editor'].includes(req.user.role)) {
      return res.status(403).json(errorResponse('Not authorized to update this comment'));
    }

    const { content } = req.body;
    if (!content) {
      return res.status(400).json(errorResponse('Content is required'));
    }

    const updatedComment = await Comment.update(req.params.id, { content });
    res.json(successResponse({ comment: updatedComment }, 'Comment updated successfully'));
  } catch (error) {
    logger.error('Update comment error:', error);
    res.status(500).json(errorResponse('Failed to update comment'));
  }
};

const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json(errorResponse('Comment not found'));
    }

    if (comment.user_id !== req.user.user_id && !['admin', 'editor'].includes(req.user.role)) {
      return res.status(403).json(errorResponse('Not authorized to delete this comment'));
    }

    await Comment.delete(req.params.id);
    res.json(successResponse(null, 'Comment deleted successfully'));
  } catch (error) {
    logger.error('Delete comment error:', error);
    res.status(500).json(errorResponse('Failed to delete comment'));
  }
};

const updateCommentStatus = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json(errorResponse('Comment not found'));
    }

    const { status } = req.body;
    if (!['pending', 'approved', 'spam', 'trash'].includes(status)) {
      return res.status(400).json(errorResponse('Invalid status'));
    }

    const updatedComment = await Comment.updateStatus(req.params.id, status);
    res.json(successResponse({ comment: updatedComment }, `Comment ${status} successfully`));
  } catch (error) {
    logger.error('Update comment status error:', error);
    res.status(500).json(errorResponse('Failed to update comment status'));
  }
};

const getCommentStatistics = async (req, res) => {
  try {
    const statistics = await Comment.getStatistics();
    res.json(successResponse({ statistics }));
  } catch (error) {
    logger.error('Get comment statistics error:', error);
    res.status(500).json(errorResponse('Failed to fetch comment statistics'));
  }
};

module.exports = { createComment, getPostComments, getAllComments, updateComment, deleteComment, updateCommentStatus, getCommentStatistics };

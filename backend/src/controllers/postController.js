const Post = require('../models/Post');
const { successResponse, errorResponse, paginate, getPaginationMeta, generateSlug, calculateReadingTime, extractExcerpt } = require('../utils/helpers');
const logger = require('../utils/logger');

const createPost = async (req, res) => {
  try {
    const { title, content, excerpt, category_id, status, tags, meta_title, meta_description, meta_keywords, is_featured, allow_comments } = req.body;

    let slug = generateSlug(title);
    let slugExists = await Post.checkSlugExists(slug);
    if (slugExists) {
      slug = `${slug}-${Date.now()}`;
    }

    const readingTime = calculateReadingTime(content);
    const autoExcerpt = excerpt || extractExcerpt(content);

    const post = await Post.create({
      title, slug, content, excerpt: autoExcerpt, author_id: req.user.user_id,
      category_id, status, meta_title, meta_description, meta_keywords,
      is_featured, allow_comments, reading_time: readingTime
    });

    if (tags && Array.isArray(tags) && tags.length > 0) {
      await Post.setTags(post.post_id, tags);
    }

    logger.info(`Post created: ${post.title} by user ${req.user.user_id}`);
    res.status(201).json(successResponse({ post }, 'Post created successfully'));
  } catch (error) {
    logger.error('Create post error:', error);
    res.status(500).json(errorResponse('Failed to create post'));
  }
};

const getPosts = async (req, res) => {
  try {
    const { page: pageParam, limit: limitParam, status, category_id, author_id, tag_id, search, featured, sort } = req.query;
    const { page, limit, offset } = paginate(pageParam, limitParam);

    // Non-admin users can only see published posts
    const effectiveStatus = (!req.user || req.user.role === 'subscriber') ? 'published' : status;

    const result = await Post.findAll({
      page, limit, offset,
      status: effectiveStatus,
      category_id: category_id || undefined,
      author_id: author_id || undefined,
      tag_id: tag_id || undefined,
      search: search || undefined,
      featured: featured !== undefined ? featured === 'true' : undefined,
      sort: sort || undefined
    });

    const pagination = getPaginationMeta(result.total, page, limit);
    res.json(successResponse({ posts: result.posts, pagination }));
  } catch (error) {
    logger.error('Get posts error:', error);
    res.status(500).json(errorResponse('Failed to fetch posts'));
  }
};

const getPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json(errorResponse('Post not found'));
    }

    // Check access for non-published posts
    if (post.status !== 'published' && (!req.user || req.user.role === 'subscriber')) {
      return res.status(404).json(errorResponse('Post not found'));
    }

    // Increment view count
    await Post.incrementViewCount(post.post_id);
    post.view_count += 1;

    res.json(successResponse({ post }));
  } catch (error) {
    logger.error('Get post error:', error);
    res.status(500).json(errorResponse('Failed to fetch post'));
  }
};

const getPostBySlug = async (req, res) => {
  try {
    const post = await Post.findBySlug(req.params.slug);

    if (!post) {
      return res.status(404).json(errorResponse('Post not found'));
    }

    if (post.status !== 'published') {
      return res.status(404).json(errorResponse('Post not found'));
    }

    await Post.incrementViewCount(post.post_id);
    post.view_count += 1;

    res.json(successResponse({ post }));
  } catch (error) {
    logger.error('Get post by slug error:', error);
    res.status(500).json(errorResponse('Failed to fetch post'));
  }
};

const updatePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json(errorResponse('Post not found'));
    }

    // Check ownership or admin/editor role
    if (post.author_id !== req.user.user_id && !['admin', 'editor'].includes(req.user.role)) {
      return res.status(403).json(errorResponse('Not authorized to update this post'));
    }

    const { title, content, excerpt, category_id, status, tags, meta_title, meta_description, meta_keywords, is_featured, allow_comments } = req.body;

    const updates = {};
    if (title !== undefined) {
      updates.title = title;
      let slug = generateSlug(title);
      let slugExists = await Post.checkSlugExists(slug, req.params.id);
      if (slugExists) {
        slug = `${slug}-${Date.now()}`;
      }
      updates.slug = slug;
    }
    if (content !== undefined) {
      updates.content = content;
      updates.reading_time = calculateReadingTime(content);
    }
    if (excerpt !== undefined) updates.excerpt = excerpt;
    if (category_id !== undefined) updates.category_id = category_id || null;
    if (status !== undefined) updates.status = status;
    if (meta_title !== undefined) updates.meta_title = meta_title;
    if (meta_description !== undefined) updates.meta_description = meta_description;
    if (meta_keywords !== undefined) updates.meta_keywords = meta_keywords;
    if (is_featured !== undefined) updates.is_featured = is_featured;
    if (allow_comments !== undefined) updates.allow_comments = allow_comments;

    const updatedPost = await Post.update(req.params.id, updates);

    if (tags && Array.isArray(tags)) {
      await Post.setTags(req.params.id, tags);
    }

    const finalPost = await Post.findById(req.params.id);
    logger.info(`Post updated: ${finalPost.title}`);
    res.json(successResponse({ post: finalPost }, 'Post updated successfully'));
  } catch (error) {
    logger.error('Update post error:', error);
    res.status(500).json(errorResponse('Failed to update post'));
  }
};

const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json(errorResponse('Post not found'));
    }

    if (post.author_id !== req.user.user_id && !['admin', 'editor'].includes(req.user.role)) {
      return res.status(403).json(errorResponse('Not authorized to delete this post'));
    }

    await Post.delete(req.params.id);
    logger.info(`Post deleted: ${post.title}`);
    res.json(successResponse(null, 'Post deleted successfully'));
  } catch (error) {
    logger.error('Delete post error:', error);
    res.status(500).json(errorResponse('Failed to delete post'));
  }
};

const getPostStatistics = async (req, res) => {
  try {
    const statistics = await Post.getStatistics();
    res.json(successResponse({ statistics }));
  } catch (error) {
    logger.error('Get post statistics error:', error);
    res.status(500).json(errorResponse('Failed to fetch post statistics'));
  }
};

module.exports = { createPost, getPosts, getPost, getPostBySlug, updatePost, deletePost, getPostStatistics };

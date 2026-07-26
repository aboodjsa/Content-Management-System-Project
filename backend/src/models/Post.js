const { query } = require('../config/database');

const Post = {
  create: async (postData) => {
    const { title, slug, content, excerpt, author_id, category_id, status,
            featured_image, meta_title, meta_description, meta_keywords,
            is_featured, allow_comments, reading_time } = postData;

    const result = await query(
      `INSERT INTO posts (title, slug, content, excerpt, author_id, category_id, status,
                          featured_image, meta_title, meta_description, meta_keywords,
                          is_featured, allow_comments, reading_time, published_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14,
               CASE WHEN $7 = 'published' THEN CURRENT_TIMESTAMP ELSE NULL END)
       RETURNING *`,
      [title, slug, content, excerpt || null, author_id, category_id || null,
       status || 'draft', featured_image || null, meta_title || null,
       meta_description || null, meta_keywords || null, is_featured || false,
       allow_comments !== false, reading_time || null]
    );
    return result.rows[0];
  },

  findById: async (id) => {
    const result = await query(
      `SELECT p.*, u.username as author_name, u.email as author_email,
              c.name as category_name, c.slug as category_slug
       FROM posts p
       LEFT JOIN users u ON p.author_id = u.user_id
       LEFT JOIN categories c ON p.category_id = c.category_id
       WHERE p.post_id = $1`,
      [id]
    );
    if (result.rows[0]) {
      const tags = await query(
        `SELECT t.* FROM tags t
         INNER JOIN post_tags pt ON t.tag_id = pt.tag_id
         WHERE pt.post_id = $1`,
        [id]
      );
      result.rows[0].tags = tags.rows;
    }
    return result.rows[0] || null;
  },

  findBySlug: async (slug) => {
    const result = await query(
      `SELECT p.*, u.username as author_name, u.email as author_email,
              c.name as category_name, c.slug as category_slug
       FROM posts p
       LEFT JOIN users u ON p.author_id = u.user_id
       LEFT JOIN categories c ON p.category_id = c.category_id
       WHERE p.slug = $1`,
      [slug]
    );
    if (result.rows[0]) {
      const tags = await query(
        `SELECT t.* FROM tags t
         INNER JOIN post_tags pt ON t.tag_id = pt.tag_id
         WHERE pt.post_id = $1`,
        [result.rows[0].post_id]
      );
      result.rows[0].tags = tags.rows;
    }
    return result.rows[0] || null;
  },

  findAll: async ({ page, limit, offset, status, category_id, author_id, tag_id, search, featured, sort } = {}) => {
    let sql = `SELECT p.*, u.username as author_name,
                      c.name as category_name, c.slug as category_slug
               FROM posts p
               LEFT JOIN users u ON p.author_id = u.user_id
               LEFT JOIN categories c ON p.category_id = c.category_id`;
    const params = [];
    let paramIndex = 1;
    const conditions = [];

    if (tag_id) {
      sql += ` INNER JOIN post_tags pt ON p.post_id = pt.post_id`;
      conditions.push(`pt.tag_id = $${paramIndex++}`);
      params.push(tag_id);
    }

    if (status) {
      conditions.push(`p.status = $${paramIndex++}`);
      params.push(status);
    }
    if (category_id) {
      conditions.push(`p.category_id = $${paramIndex++}`);
      params.push(category_id);
    }
    if (author_id) {
      conditions.push(`p.author_id = $${paramIndex++}`);
      params.push(author_id);
    }
    if (featured !== undefined) {
      conditions.push(`p.is_featured = $${paramIndex++}`);
      params.push(featured);
    }
    if (search) {
      conditions.push(`(p.title ILIKE $${paramIndex} OR p.content ILIKE $${paramIndex} OR p.excerpt ILIKE $${paramIndex})`);
      params.push(`%${search}%`);
      paramIndex++;
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    const countResult = await query(`SELECT COUNT(*) FROM (${sql}) AS count_query`, params);
    const total = parseInt(countResult.rows[0].count);

    switch (sort) {
      case 'oldest': sql += ' ORDER BY p.created_at ASC'; break;
      case 'popular': sql += ' ORDER BY p.view_count DESC'; break;
      case 'title': sql += ' ORDER BY p.title ASC'; break;
      default: sql += ' ORDER BY p.created_at DESC';
    }

    sql += ` LIMIT $${paramIndex++} OFFSET $${paramIndex++}`;
    params.push(limit, offset);

    const result = await query(sql, params);
    return { posts: result.rows, total };
  },

  update: async (id, updates) => {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    const allowedFields = [
      'title', 'slug', 'content', 'excerpt', 'category_id', 'status',
      'featured_image', 'meta_title', 'meta_description', 'meta_keywords',
      'is_featured', 'allow_comments', 'reading_time'
    ];

    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key)) {
        fields.push(`${key} = $${paramIndex++}`);
        values.push(value);
      }
    }

    if (updates.status === 'published') {
      fields.push(`published_at = COALESCE(published_at, CURRENT_TIMESTAMP)`);
    }

    if (fields.length === 0) return null;

    values.push(id);
    const result = await query(
      `UPDATE posts SET ${fields.join(', ')} WHERE post_id = $${paramIndex}
       RETURNING *`,
      values
    );
    return result.rows[0] || null;
  },

  delete: async (id) => {
    const result = await query('DELETE FROM posts WHERE post_id = $1 RETURNING post_id', [id]);
    return result.rows[0] || null;
  },

  incrementViewCount: async (id) => {
    const result = await query(
      'UPDATE posts SET view_count = view_count + 1 WHERE post_id = $1 RETURNING view_count',
      [id]
    );
    return result.rows[0] || null;
  },

  incrementLikeCount: async (id) => {
    const result = await query(
      'UPDATE posts SET like_count = like_count + 1 WHERE post_id = $1 RETURNING like_count',
      [id]
    );
    return result.rows[0] || null;
  },

  addTag: async (postId, tagId) => {
    const result = await query(
      'INSERT INTO post_tags (post_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING *',
      [postId, tagId]
    );
    return result.rows[0] || null;
  },

  removeTag: async (postId, tagId) => {
    const result = await query(
      'DELETE FROM post_tags WHERE post_id = $1 AND tag_id = $2 RETURNING *',
      [postId, tagId]
    );
    return result.rows[0] || null;
  },

  setTags: async (postId, tagIds) => {
    await query('DELETE FROM post_tags WHERE post_id = $1', [postId]);
    for (const tagId of tagIds) {
      await query(
        'INSERT INTO post_tags (post_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [postId, tagId]
      );
    }
  },

  getTags: async (postId) => {
    const result = await query(
      `SELECT t.* FROM tags t
       INNER JOIN post_tags pt ON t.tag_id = pt.tag_id
       WHERE pt.post_id = $1`,
      [postId]
    );
    return result.rows;
  },

  checkSlugExists: async (slug, excludeId = null) => {
    let sql = 'SELECT COUNT(*) FROM posts WHERE slug = $1';
    const params = [slug];
    if (excludeId) {
      sql += ' AND post_id != $2';
      params.push(excludeId);
    }
    const result = await query(sql, params);
    return parseInt(result.rows[0].count) > 0;
  },

  getStatistics: async () => {
    const result = await query(`
      SELECT
        COUNT(*) as total_posts,
        COUNT(CASE WHEN status = 'published' THEN 1 END) as published_posts,
        COUNT(CASE WHEN status = 'draft' THEN 1 END) as draft_posts,
        COUNT(CASE WHEN status = 'archived' THEN 1 END) as archived_posts,
        COALESCE(SUM(view_count), 0) as total_views,
        COALESCE(SUM(like_count), 0) as total_likes,
        COUNT(CASE WHEN is_featured = true THEN 1 END) as featured_posts
      FROM posts
    `);
    return result.rows[0];
  }
};

module.exports = Post;

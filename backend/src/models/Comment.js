const { query } = require('../config/database');

const Comment = {
  create: async (data) => {
    const { post_id, user_id, parent_id, content, ip_address, user_agent } = data;
    const result = await query(
      `INSERT INTO comments (post_id, user_id, parent_id, content, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [post_id, user_id, parent_id || null, content, ip_address || null, user_agent || null]
    );
    return result.rows[0];
  },

  findById: async (id) => {
    const result = await query(
      `SELECT c.*, u.username, u.avatar as user_avatar
       FROM comments c
       LEFT JOIN users u ON c.user_id = u.user_id
       WHERE c.comment_id = $1`,
      [id]
    );
    return result.rows[0] || null;
  },

  findByPost: async (postId, { page, limit, offset, status } = {}) => {
    let sql = `SELECT c.*, u.username, u.avatar as user_avatar,
                      (SELECT COUNT(*) FROM comments replies WHERE replies.parent_id = c.comment_id AND replies.status = 'approved') as reply_count
               FROM comments c
               LEFT JOIN users u ON c.user_id = u.user_id
               WHERE c.post_id = $1`;
    const params = [postId];
    let paramIndex = 2;

    if (status) {
      sql += ` AND c.status = $${paramIndex++}`;
      params.push(status);
    }

    const countResult = await query(`SELECT COUNT(*) FROM (${sql}) AS count_query`, params);
    const total = parseInt(countResult.rows[0].count);

    sql += ` ORDER BY c.created_at DESC LIMIT $${paramIndex++} OFFSET $${paramIndex++}`;
    params.push(limit, offset);

    const result = await query(sql, params);
    return { comments: result.rows, total };
  },

  findByUser: async (userId, { page, limit, offset } = {}) => {
    const params = [userId];
    let sql = `SELECT c.*, p.title as post_title
               FROM comments c
               LEFT JOIN posts p ON c.post_id = p.post_id
               WHERE c.user_id = $1`;

    const countResult = await query(`SELECT COUNT(*) FROM (${sql}) AS count_query`, params);
    const total = parseInt(countResult.rows[0].count);

    sql += ` ORDER BY c.created_at DESC LIMIT $2 OFFSET $3`;
    params.push(limit, offset);

    const result = await query(sql, params);
    return { comments: result.rows, total };
  },

  findAll: async ({ page, limit, offset, status, post_id } = {}) => {
    let sql = `SELECT c.*, u.username, u.avatar as user_avatar, p.title as post_title
               FROM comments c
               LEFT JOIN users u ON c.user_id = u.user_id
               LEFT JOIN posts p ON c.post_id = p.post_id WHERE 1=1`;
    const params = [];
    let paramIndex = 1;

    if (status) {
      sql += ` AND c.status = $${paramIndex++}`;
      params.push(status);
    }
    if (post_id) {
      sql += ` AND c.post_id = $${paramIndex++}`;
      params.push(post_id);
    }

    const countResult = await query(`SELECT COUNT(*) FROM (${sql}) AS count_query`, params);
    const total = parseInt(countResult.rows[0].count);

    sql += ` ORDER BY c.created_at DESC LIMIT $${paramIndex++} OFFSET $${paramIndex++}`;
    params.push(limit, offset);

    const result = await query(sql, params);
    return { comments: result.rows, total };
  },

  update: async (id, updates) => {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    const allowedFields = ['content', 'status'];
    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key)) {
        fields.push(`${key} = $${paramIndex++}`);
        values.push(value);
      }
    }

    if (fields.length === 0) return null;

    values.push(id);
    const result = await query(
      `UPDATE comments SET ${fields.join(', ')} WHERE comment_id = $${paramIndex}
       RETURNING *`,
      values
    );
    return result.rows[0] || null;
  },

  updateStatus: async (id, status) => {
    const result = await query(
      'UPDATE comments SET status = $1 WHERE comment_id = $2 RETURNING *',
      [status, id]
    );
    return result.rows[0] || null;
  },

  delete: async (id) => {
    const result = await query('DELETE FROM comments WHERE comment_id = $1 RETURNING comment_id', [id]);
    return result.rows[0] || null;
  },

  getStatistics: async () => {
    const result = await query(`
      SELECT
        COUNT(*) as total_comments,
        COUNT(CASE WHEN status = 'approved' THEN 1 END) as approved_comments,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_comments,
        COUNT(CASE WHEN status = 'spam' THEN 1 END) as spam_comments
      FROM comments
    `);
    return result.rows[0];
  }
};

module.exports = Comment;

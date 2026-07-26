const { query } = require('../config/database');

const Tag = {
  create: async (data) => {
    const { name, slug, description } = data;
    const result = await query(
      `INSERT INTO tags (name, slug, description)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [name, slug, description || null]
    );
    return result.rows[0];
  },

  findById: async (id) => {
    const result = await query(
      `SELECT t.*,
              (SELECT COUNT(*) FROM post_tags WHERE tag_id = t.tag_id) as post_count
       FROM tags t WHERE t.tag_id = $1`,
      [id]
    );
    return result.rows[0] || null;
  },

  findBySlug: async (slug) => {
    const result = await query(
      `SELECT t.*,
              (SELECT COUNT(*) FROM post_tags WHERE tag_id = t.tag_id) as post_count
       FROM tags t WHERE t.slug = $1`,
      [slug]
    );
    return result.rows[0] || null;
  },

  findAll: async ({ page, limit, offset, search } = {}) => {
    let sql = `SELECT t.*,
                      (SELECT COUNT(*) FROM post_tags WHERE tag_id = t.tag_id) as post_count
               FROM tags t`;
    const params = [];

    if (search) {
      sql += ` WHERE t.name ILIKE $1 OR t.description ILIKE $1`;
      params.push(`%${search}%`);
    }

    const countResult = await query(
      `SELECT COUNT(*) FROM tags${params.length > 0 ? ` WHERE name ILIKE $1 OR description ILIKE $1` : ''}`,
      params
    );
    const total = parseInt(countResult.rows[0].count);

    sql += ` ORDER BY t.name ASC`;
    if (page && limit) {
      sql += ` LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
      params.push(limit, offset);
    }

    const result = await query(sql, params);
    return { tags: result.rows, total };
  },

  update: async (id, updates) => {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    const allowedFields = ['name', 'slug', 'description'];
    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key)) {
        fields.push(`${key} = $${paramIndex++}`);
        values.push(value);
      }
    }

    if (fields.length === 0) return null;

    values.push(id);
    const result = await query(
      `UPDATE tags SET ${fields.join(', ')} WHERE tag_id = $${paramIndex}
       RETURNING *`,
      values
    );
    return result.rows[0] || null;
  },

  delete: async (id) => {
    const result = await query('DELETE FROM tags WHERE tag_id = $1 RETURNING tag_id', [id]);
    return result.rows[0] || null;
  },

  checkSlugExists: async (slug, excludeId = null) => {
    let sql = 'SELECT COUNT(*) FROM tags WHERE slug = $1';
    const params = [slug];
    if (excludeId) {
      sql += ' AND tag_id != $2';
      params.push(excludeId);
    }
    const result = await query(sql, params);
    return parseInt(result.rows[0].count) > 0;
  },

  getPopular: async (limit = 10) => {
    const result = await query(`
      SELECT t.*, COUNT(pt.post_id) as post_count
      FROM tags t
      LEFT JOIN post_tags pt ON t.tag_id = pt.tag_id
      GROUP BY t.tag_id
      ORDER BY post_count DESC
      LIMIT $1
    `, [limit]);
    return result.rows;
  }
};

module.exports = Tag;

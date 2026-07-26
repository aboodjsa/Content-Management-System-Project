const { query } = require('../config/database');

const Category = {
  create: async (data) => {
    const { name, slug, description, parent_id, display_order } = data;
    const result = await query(
      `INSERT INTO categories (name, slug, description, parent_id, display_order)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [name, slug, description || null, parent_id || null, display_order || 0]
    );
    return result.rows[0];
  },

  findById: async (id) => {
    const result = await query(
      `SELECT c.*, p.name as parent_name,
              (SELECT COUNT(*) FROM posts WHERE category_id = c.category_id AND status = 'published') as post_count
       FROM categories c
       LEFT JOIN categories p ON c.parent_id = p.category_id
       WHERE c.category_id = $1`,
      [id]
    );
    return result.rows[0] || null;
  },

  findBySlug: async (slug) => {
    const result = await query(
      `SELECT c.*, p.name as parent_name,
              (SELECT COUNT(*) FROM posts WHERE category_id = c.category_id AND status = 'published') as post_count
       FROM categories c
       LEFT JOIN categories p ON c.parent_id = p.category_id
       WHERE c.slug = $1`,
      [slug]
    );
    return result.rows[0] || null;
  },

  findAll: async ({ page, limit, offset, is_active } = {}) => {
    let sql = `SELECT c.*,
                      p.name as parent_name,
                      (SELECT COUNT(*) FROM posts WHERE category_id = c.category_id) as post_count
               FROM categories c
               LEFT JOIN categories p ON c.parent_id = p.category_id`;
    const params = [];

    if (is_active !== undefined) {
      sql += ` WHERE c.is_active = $1`;
      params.push(is_active);
    }

    const countResult = await query(
      `SELECT COUNT(*) FROM categories${params.length > 0 ? ` WHERE is_active = $1` : ''}`,
      params
    );
    const total = parseInt(countResult.rows[0].count);

    sql += ` ORDER BY c.display_order ASC, c.name ASC`;
    if (page && limit) {
      sql += ` LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
      params.push(limit, offset);
    }

    const result = await query(sql, params);
    return { categories: result.rows, total };
  },

  update: async (id, updates) => {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    const allowedFields = ['name', 'slug', 'description', 'parent_id', 'display_order', 'is_active'];
    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key)) {
        fields.push(`${key} = $${paramIndex++}`);
        values.push(value);
      }
    }

    if (fields.length === 0) return null;

    values.push(id);
    const result = await query(
      `UPDATE categories SET ${fields.join(', ')} WHERE category_id = $${paramIndex}
       RETURNING *`,
      values
    );
    return result.rows[0] || null;
  },

  delete: async (id) => {
    const result = await query(
      'DELETE FROM categories WHERE category_id = $1 RETURNING category_id',
      [id]
    );
    return result.rows[0] || null;
  },

  checkSlugExists: async (slug, excludeId = null) => {
    let sql = 'SELECT COUNT(*) FROM categories WHERE slug = $1';
    const params = [slug];
    if (excludeId) {
      sql += ' AND category_id != $2';
      params.push(excludeId);
    }
    const result = await query(sql, params);
    return parseInt(result.rows[0].count) > 0;
  },

  getCategoryTree: async () => {
    const result = await query(`
      WITH RECURSIVE category_tree AS (
        SELECT category_id, name, slug, parent_id, display_order, 0 as level
        FROM categories WHERE parent_id IS NULL
        UNION ALL
        SELECT c.category_id, c.name, c.slug, c.parent_id, c.display_order, ct.level + 1
        FROM categories c
        INNER JOIN category_tree ct ON c.parent_id = ct.category_id
      )
      SELECT * FROM category_tree ORDER BY display_order, name
    `);
    return result.rows;
  }
};

module.exports = Category;

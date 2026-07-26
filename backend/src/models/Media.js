const { query } = require('../config/database');

const Media = {
  create: async (data) => {
    const { filename, original_name, file_path, file_type, file_size, mime_type, uploaded_by, alt_text, caption, width, height } = data;
    const result = await query(
      `INSERT INTO media (filename, original_name, file_path, file_type, file_size, mime_type, uploaded_by, alt_text, caption, width, height)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [filename, original_name, file_path, file_type || null, file_size || null, mime_type || null,
       uploaded_by, alt_text || null, caption || null, width || null, height || null]
    );
    return result.rows[0];
  },

  findById: async (id) => {
    const result = await query(
      `SELECT m.*, u.username as uploaded_by_name
       FROM media m
       LEFT JOIN users u ON m.uploaded_by = u.user_id
       WHERE m.media_id = $1`,
      [id]
    );
    return result.rows[0] || null;
  },

  findAll: async ({ page, limit, offset, file_type, uploaded_by, search } = {}) => {
    let sql = `SELECT m.*, u.username as uploaded_by_name
               FROM media m
               LEFT JOIN users u ON m.uploaded_by = u.user_id WHERE 1=1`;
    const params = [];
    let paramIndex = 1;

    if (file_type) {
      sql += ` AND m.file_type = $${paramIndex++}`;
      params.push(file_type);
    }
    if (uploaded_by) {
      sql += ` AND m.uploaded_by = $${paramIndex++}`;
      params.push(uploaded_by);
    }
    if (search) {
      sql += ` AND (m.original_name ILIKE $${paramIndex} OR m.alt_text ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    const countResult = await query(`SELECT COUNT(*) FROM (${sql}) AS count_query`, params);
    const total = parseInt(countResult.rows[0].count);

    sql += ` ORDER BY m.created_at DESC LIMIT $${paramIndex++} OFFSET $${paramIndex++}`;
    params.push(limit, offset);

    const result = await query(sql, params);
    return { media: result.rows, total };
  },

  update: async (id, updates) => {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    const allowedFields = ['alt_text', 'caption'];
    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key)) {
        fields.push(`${key} = $${paramIndex++}`);
        values.push(value);
      }
    }

    if (fields.length === 0) return null;

    values.push(id);
    const result = await query(
      `UPDATE media SET ${fields.join(', ')} WHERE media_id = $${paramIndex}
       RETURNING *`,
      values
    );
    return result.rows[0] || null;
  },

  delete: async (id) => {
    const result = await query('DELETE FROM media WHERE media_id = $1 RETURNING *', [id]);
    return result.rows[0] || null;
  },

  getStatistics: async () => {
    const result = await query(`
      SELECT
        COUNT(*) as total_files,
        COUNT(CASE WHEN file_type = 'image' THEN 1 END) as images,
        COUNT(CASE WHEN file_type = 'document' THEN 1 END) as documents,
        COALESCE(SUM(file_size), 0) as total_size_bytes
      FROM media
    `);
    return result.rows[0];
  }
};

module.exports = Media;

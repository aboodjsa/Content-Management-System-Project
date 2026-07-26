const { query, transaction } = require('../config/database');

const User = {
  create: async (userData) => {
    const { username, email, password_hash, first_name, last_name, role, verification_token } = userData;
    const result = await query(
      `INSERT INTO users (username, email, password_hash, first_name, last_name, role, verification_token)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING user_id, username, email, first_name, last_name, role, created_at`,
      [username, email, password_hash, first_name || null, last_name || null, role || 'subscriber', verification_token || null]
    );
    return result.rows[0];
  },

  findById: async (id) => {
    const result = await query(
      `SELECT user_id, username, email, first_name, last_name, role, bio, avatar,
              created_at, updated_at, last_login, is_active, email_verified
       FROM users WHERE user_id = $1`,
      [id]
    );
    return result.rows[0] || null;
  },

  findByEmail: async (email) => {
    const result = await query('SELECT * FROM users WHERE email = $1', [email]);
    return result.rows[0] || null;
  },

  findByUsername: async (username) => {
    const result = await query('SELECT * FROM users WHERE username = $1', [username]);
    return result.rows[0] || null;
  },

  findAll: async ({ page, limit, offset, role, search, is_active } = {}) => {
    let sql = `SELECT user_id, username, email, first_name, last_name, role, bio, avatar,
                      created_at, updated_at, last_login, is_active, email_verified
               FROM users WHERE 1=1`;
    const params = [];
    let paramIndex = 1;

    if (role) {
      sql += ` AND role = $${paramIndex++}`;
      params.push(role);
    }
    if (is_active !== undefined) {
      sql += ` AND is_active = $${paramIndex++}`;
      params.push(is_active);
    }
    if (search) {
      sql += ` AND (username ILIKE $${paramIndex} OR email ILIKE $${paramIndex} OR first_name ILIKE $${paramIndex} OR last_name ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    const countResult = await query(`SELECT COUNT(*) FROM users WHERE 1=1 ${sql.split('WHERE 1=1')[1] ? sql.split('WHERE 1=1')[1].split('ORDER BY')[0] : ''}`, params);
    const total = parseInt(countResult.rows[0].count);

    sql += ` ORDER BY created_at DESC LIMIT $${paramIndex++} OFFSET $${paramIndex++}`;
    params.push(limit, offset);

    const result = await query(sql, params);
    return { users: result.rows, total };
  },

  update: async (id, updates) => {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    const allowedFields = ['first_name', 'last_name', 'bio', 'avatar', 'is_active', 'email_verified', 'verification_token', 'last_login'];
    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key)) {
        fields.push(`${key} = $${paramIndex++}`);
        values.push(value);
      }
    }

    if (updates.password_hash) {
      fields.push(`password_hash = $${paramIndex++}`);
      values.push(updates.password_hash);
    }

    if (fields.length === 0) return null;

    values.push(id);
    const result = await query(
      `UPDATE users SET ${fields.join(', ')} WHERE user_id = $${paramIndex}
       RETURNING user_id, username, email, first_name, last_name, role, bio, avatar, is_active, email_verified`,
      values
    );
    return result.rows[0] || null;
  },

  updateRole: async (id, role) => {
    const result = await query(
      `UPDATE users SET role = $1 WHERE user_id = $2
       RETURNING user_id, username, email, first_name, last_name, role`,
      [role, id]
    );
    return result.rows[0] || null;
  },

  delete: async (id) => {
    const result = await query('DELETE FROM users WHERE user_id = $1 RETURNING user_id', [id]);
    return result.rows[0] || null;
  },

  getStatistics: async () => {
    const result = await query(`
      SELECT 
        COUNT(*) as total_users,
        COUNT(CASE WHEN role = 'admin' THEN 1 END) as admins,
        COUNT(CASE WHEN role = 'editor' THEN 1 END) as editors,
        COUNT(CASE WHEN role = 'author' THEN 1 END) as authors,
        COUNT(CASE WHEN role = 'subscriber' THEN 1 END) as subscribers,
        COUNT(CASE WHEN is_active = true THEN 1 END) as active_users,
        COUNT(CASE WHEN email_verified = true THEN 1 END) as verified_users
      FROM users
    `);
    return result.rows[0];
  }
};

module.exports = User;

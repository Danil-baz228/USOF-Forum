const pool = require("../config/db");

class UserModel {
  static async createUser({ login, email, passwordHash, full_name, role = "user" }) {
    const [result] = await pool.query(
      `INSERT INTO users (login, email, password_hash, full_name, role) VALUES (?, ?, ?, ?, ?)`,
      [login, email, passwordHash, full_name || null, role]
    );
    return result.insertId;
  }


  static async findByLogin(login) {
    const [rows] = await pool.query(`SELECT * FROM users WHERE login = ?`, [login]);
    return rows[0];
  }

  static async findByEmail(email) {
    const [rows] = await pool.query(`SELECT * FROM users WHERE email = ?`, [email]);
    return rows[0];
  }

  static async findById(id) {
    const [rows] = await pool.query(
      `SELECT id, login, full_name, email, avatar, rating, role, hide_likes, about_me, created_at 
     FROM users WHERE id = ?`,
      [id]
    );
    return rows[0];
  }



  static async findAll() {
    const [rows] = await pool.query(
      `SELECT id, login, full_name, email, avatar, rating, role, created_at FROM users`
    );
    return rows;
  }

  static async updateUser(id, fields) {
    const setClause = [];
    const values = [];

    for (const [key, value] of Object.entries(fields)) {
      setClause.push(`${key} = ?`);
      values.push(value);
    }

    if (setClause.length === 0) return null;

    values.push(id);

    const [result] = await pool.query(
      `UPDATE users SET ${setClause.join(", ")} WHERE id = ?`,
      values
    );

    return result.affectedRows > 0;
  }

  static async deleteUser(id) {
    const [result] = await pool.query(`DELETE FROM users WHERE id = ?`, [id]);
    return result.affectedRows > 0;
  }


  static async blockUser(id) {
    const [result] = await pool.query(`UPDATE users SET is_blocked = TRUE WHERE id = ?`, [id]);
    return result.affectedRows > 0;
  }

  static async unblockUser(id) {
    const [result] = await pool.query(`UPDATE users SET is_blocked = FALSE WHERE id = ?`, [id]);
    return result.affectedRows > 0;
  }


}

module.exports = UserModel;

const pool = require("../config/db");

class CategoryModel {
  static async createCategory({ title, description }) {
    const [result] = await pool.query(
      `INSERT INTO categories (title, description) VALUES (?, ?)`,
      [title, description || null]
    );
    return result.insertId;
  }

  static async getAll() {
    const [rows] = await pool.query(`SELECT * FROM categories`);
    return rows;
  }

  static async getById(id) {
    const [rows] = await pool.query(`SELECT * FROM categories WHERE id = ?`, [id]);
    return rows[0];
  }

  static async updateCategory(id, fields) {
  const setClause = [];
  const values = [];

  for (const [key, value] of Object.entries(fields)) {
    if (value !== undefined) {        
      setClause.push(`${key} = ?`);
      values.push(value);
    }
  }

  if (setClause.length === 0) return null;
  values.push(id);

  const [result] = await pool.query(
    `UPDATE categories SET ${setClause.join(", ")} WHERE id = ?`,
    values
  );
  return result.affectedRows > 0;
}


  static async deleteCategory(id) {
    const [result] = await pool.query(`DELETE FROM categories WHERE id = ?`, [id]);
    return result.affectedRows > 0;
  }

  static async getPosts(id) {
    const [rows] = await pool.query(
      `SELECT p.* FROM posts p 
       JOIN post_categories pc ON p.id = pc.post_id 
       WHERE pc.category_id = ?`,
      [id]
    );
    return rows;
  }
}

module.exports = CategoryModel;

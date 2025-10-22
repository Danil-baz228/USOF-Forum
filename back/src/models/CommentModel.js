const pool = require("../config/db");

class CommentModel {
  static async createComment({ post_id, author_id, content, parent_id = null }) {
    const [result] = await pool.query(
      `INSERT INTO comments (post_id, author_id, content, parent_id) VALUES (?, ?, ?, ?)`,
      [post_id, author_id, content, parent_id]
    );
    return result.insertId;
  }

  static async findByPost(post_id) {
    const [rows] = await pool.query(
      `SELECT c.*, u.login AS author 
       FROM comments c
       JOIN users u ON c.author_id = u.id
       WHERE c.post_id = ? AND c.status = 'active'
       ORDER BY c.created_at ASC`,
      [post_id]
    );
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.query(`SELECT * FROM comments WHERE id = ?`, [id]);
    return rows[0];
  }

  static async findChildren(parent_id) {
    const [rows] = await pool.query(`SELECT id FROM comments WHERE parent_id = ?`, [parent_id]);
    return rows;
  }

  // 🧨 Рекурсивне видалення
  static async deleteCommentCascade(id) {
    // Знаходимо всіх дочірніх коментарів
    const children = await this.findChildren(id);

    // Рекурсивно видаляємо дітей (якщо є)
    for (const child of children) {
      await this.deleteCommentCascade(child.id);
    }

    // Видаляємо сам коментар
    const [result] = await pool.query(`DELETE FROM comments WHERE id = ?`, [id]);
    return result.affectedRows > 0;
  }

  static async updateComment(id, fields) {
    const setClause = [];
    const values = [];

    for (const [key, value] of Object.entries(fields)) {
      setClause.push(`${key} = ?`);
      values.push(value);
    }

    if (setClause.length === 0) return null;
    values.push(id);

    const [result] = await pool.query(
      `UPDATE comments SET ${setClause.join(", ")} WHERE id = ?`,
      values
    );
    return result.affectedRows > 0;
  }
}

module.exports = CommentModel;

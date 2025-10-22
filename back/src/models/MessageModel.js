const pool = require("../config/db");

class MessageModel {
  static async sendMessage(sender_id, receiver_id, content, type = "text", image_url = null) {
    const [result] = await pool.query(
      `INSERT INTO messages (sender_id, receiver_id, content, type, image_url) VALUES (?, ?, ?, ?, ?)`,
      [sender_id, receiver_id, content, type, image_url]
    );
    return result.insertId;
  }

  static async getConversation(user1, user2) {
    const [rows] = await pool.query(
      `SELECT * FROM messages
       WHERE (sender_id = ? AND receiver_id = ?)
          OR (sender_id = ? AND receiver_id = ?)
       ORDER BY created_at ASC`,
      [user1, user2, user2, user1]
    );
    return rows;
  }

  static async getChats(userId) {
    const [rows] = await pool.query(`
      SELECT 
        CASE 
          WHEN sender_id = ? THEN receiver_id 
          ELSE sender_id 
        END AS chat_with,
        (SELECT full_name FROM users WHERE id = chat_with) AS full_name,
        (SELECT login FROM users WHERE id = chat_with) AS login,
        (SELECT avatar FROM users WHERE id = chat_with) AS avatar,
        MAX(created_at) AS last_time,
        SUBSTRING_INDEX(GROUP_CONCAT(content ORDER BY created_at DESC), ',', 1) AS last_message
      FROM messages
      WHERE sender_id = ? OR receiver_id = ?
      GROUP BY chat_with
      ORDER BY last_time DESC
    `, [userId, userId, userId]);
    return rows;
  }

  static async markAsRead(sender_id, receiver_id) {
    await pool.query(
      `UPDATE messages SET is_read = TRUE 
       WHERE sender_id = ? AND receiver_id = ? AND is_read = FALSE`,
      [sender_id, receiver_id]
    );
  }

  static async deleteMessage(id, userId) {
    const [rows] = await pool.query(`SELECT * FROM messages WHERE id = ?`, [id]);
    if (!rows.length) return null;
    const message = rows[0];
    if (message.sender_id !== userId) return "forbidden";
    await pool.query(`DELETE FROM messages WHERE id = ?`, [id]);
    return "deleted";
  }
}

module.exports = MessageModel;

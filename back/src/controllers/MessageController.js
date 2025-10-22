const pool = require("../config/db");
const path = require("path");
const fs = require("fs");

class MessageController {
  // === 📤 Надсилання повідомлення / фото / стікера ===
  static async send(req, res) {
    try {
      const sender_id = req.user.id;
      const { receiver_id, content, type } = req.body;
      let image_url = null;

      if (!receiver_id)
        return res.status(400).json({ error: "receiver_id is required" });

      // якщо передано файл — зберігаємо URL
      if (req.file) {
        image_url = `/uploads/messages/${req.file.filename}`;
      }

      const msgType = type || (image_url ? "image" : "text");

      const [result] = await pool.query(
        `INSERT INTO messages (sender_id, receiver_id, content, type, image_url) VALUES (?, ?, ?, ?, ?)`,
        [sender_id, receiver_id, content || "", msgType, image_url]
      );

      const newMsg = {
        id: result.insertId,
        sender_id,
        receiver_id,
        content,
        type: msgType,
        image_url,
        created_at: new Date(),
        is_read: false,
      };

      res.json(newMsg);
    } catch (err) {
      console.error("SendMessage error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  // === 🧾 Отримати всі чати ===
  static async getChats(req, res) {
    try {
      const userId = req.user.id;
      const [rows] = await pool.query(
        `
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
        `,
        [userId, userId, userId]
      );
      res.json(rows);
    } catch (err) {
      console.error("GetChats error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  // === 💬 Отримати історію ===
  static async getConversation(req, res) {
    try {
      const user1 = req.user.id;
      const { userId } = req.params;
      const [rows] = await pool.query(
        `
        SELECT * FROM messages
        WHERE (sender_id = ? AND receiver_id = ?)
           OR (sender_id = ? AND receiver_id = ?)
        ORDER BY created_at ASC
        `,
        [user1, userId, userId, user1]
      );
      res.json(rows);
    } catch (err) {
      console.error("GetConversation error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  // === 📖 Позначити прочитаними ===
  static async markRead(req, res) {
    try {
      const user1 = req.user.id;
      const { userId } = req.params;
      await pool.query(
        `UPDATE messages SET is_read = TRUE 
         WHERE sender_id = ? AND receiver_id = ? AND is_read = FALSE`,
        [userId, user1]
      );
      res.json({ success: true });
    } catch (err) {
      console.error("MarkRead error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  // === 🔍 Пошук користувачів ===
  static async searchUsers(req, res) {
    try {
      const userId = req.user.id;
      const { q } = req.query;
      if (!q || q.trim() === "") return res.json([]);

      const [rows] = await pool.query(
        `
        SELECT id, login, full_name, avatar 
        FROM users
        WHERE (login LIKE ? OR full_name LIKE ?)
          AND id != ?
        ORDER BY login ASC
        LIMIT 10;
        `,
        [`%${q}%`, `%${q}%`, userId]
      );

      res.json(rows);
    } catch (err) {
      console.error("SearchUsers error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  // === 🗑 Видалити повідомлення ===
  static async delete(req, res) {
    try {
      const userId = req.user.id;
      const { id } = req.params;

      // Отримуємо повідомлення
      const [rows] = await pool.query(
        `SELECT * FROM messages WHERE id = ? AND sender_id = ?`,
        [id, userId]
      );
      if (rows.length === 0)
        return res.status(404).json({ error: "Message not found" });

      const msg = rows[0];

      // Якщо є зображення — видаляємо файл
      if (msg.image_url) {
        const filePath = path.join(__dirname, "..", msg.image_url);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      }

      await pool.query(`DELETE FROM messages WHERE id = ?`, [id]);
      res.json({ success: true });
    } catch (err) {
      console.error("DeleteMessage error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }
}

module.exports = MessageController;

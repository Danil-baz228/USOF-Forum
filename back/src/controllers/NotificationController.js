const pool = require("../config/db");

class NotificationController {
  static async createNotification(userId, type, message, link) {
    try {
      await pool.query(
        `INSERT INTO notifications (user_id, type, message, link) VALUES (?, ?, ?, ?)`,
        [userId, type, message, link]
      );
    } catch (err) {
      console.error("createNotification error:", err);
    }
  }

  static async getUserNotifications(req, res) {
    try {
      const userId = req.user.id;
      const [rows] = await pool.query(
        `SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC`,
        [userId]
      );
      res.json(rows);
    } catch (err) {
      console.error("getUserNotifications error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  static async markAllAsRead(req, res) {
    try {
      const userId = req.user.id;
      await pool.query(
        `UPDATE notifications SET is_read = TRUE WHERE user_id = ?`,
        [userId]
      );
      res.json({ success: true });
    } catch (err) {
      console.error("markAllAsRead error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }
}

module.exports = NotificationController;

const pool = require("../config/db");

class SubscriptionModel {
    static async subscribe(userId, postId) {
        await pool.query(
            `INSERT IGNORE INTO subscriptions (user_id, post_id) VALUES (?, ?)`,
            [userId, postId]
        );
    }

    static async unsubscribe(userId, postId) {
        await pool.query(
            `DELETE FROM subscriptions WHERE user_id = ? AND post_id = ?`,
            [userId, postId]
        );
    }

    static async list(userId) {
        const [rows] = await pool.query(
            `SELECT p.* 
             FROM subscriptions s 
             JOIN posts p ON p.id = s.post_id 
             WHERE s.user_id = ?`,
            [userId]
        );
        return rows;
    }
}

module.exports = SubscriptionModel;

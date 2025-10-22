const pool = require("../config/db");

class FavoriteModel {
  
    static async add(userId, postId) {
        await pool.query(
            `INSERT IGNORE INTO favorites (user_id, post_id) VALUES (?, ?)`,
            [userId, postId]
        );
    }

   
    static async remove(userId, postId) {
        await pool.query(
            `DELETE FROM favorites WHERE user_id = ? AND post_id = ?`,
            [userId, postId]
        );
    }

   
    static async list(userId) {
        const [rows] = await pool.query(
            `SELECT p.* 
             FROM favorites f 
             JOIN posts p ON p.id = f.post_id 
             WHERE f.user_id = ?`,
            [userId]
        );
        return rows;
    }
}

module.exports = FavoriteModel;

const pool = require("../config/db");
const NotificationController = require("./NotificationController");

class FollowController {
    // === Підписка на користувача ===
    static async followUser(req, res) {
        try {
            const followerId = req.user.id;
            const { id: targetUserId } = req.params;

            if (Number(followerId) === Number(targetUserId)) {
                return res.status(400).json({ error: "Не можна підписатися на себе" });
            }

            // Перевіряємо, чи вже є підписка
            const [exists] = await pool.query(
                "SELECT * FROM follows WHERE follower_id = ? AND following_id = ?",
                [followerId, targetUserId]
            );

            if (exists.length > 0) {
                return res.status(400).json({ error: "Ви вже підписані" });
            }

            await pool.query(
                "INSERT INTO follows (follower_id, following_id) VALUES (?, ?)",
                [followerId, targetUserId]
            );

            // Отримуємо дані користувача, який підписався
            const [followerRows] = await pool.query(
                "SELECT id, login, full_name FROM users WHERE id = ?",
                [followerId]
            );
            const follower = followerRows[0];

            // Створюємо сповіщення
            await NotificationController.createNotification(
                targetUserId,
                "follow",
                `${follower.full_name || follower.login} підписався на вас.`,
                `/profile/${follower.id}`
            );

            res.json({ message: "Підписка оформлена" });
        } catch (err) {
            console.error("Follow error:", err);
            res.status(500).json({ error: "Помилка під час підписки" });
        }
    }

    // === Відписка ===
    static async unfollowUser(req, res) {
        try {
            const followerId = req.user.id;
            const { targetId } = req.params;

            await pool.query(
                `DELETE FROM follows WHERE follower_id = ? AND following_id = ?`,
                [followerId, targetId]
            );

            res.json({ success: true, message: "Ви відписалися від користувача" });
        } catch (err) {
            console.error("unfollowUser error:", err);
            res.status(500).json({ error: "Внутрішня помилка сервера" });
        }
    }

    // === Отримати підписників ===
    static async getFollowers(req, res) {
        try {
            const { id } = req.params;
            const [rows] = await pool.query(
                `SELECT u.id, u.login, u.avatar
                 FROM follows f
                 JOIN users u ON f.follower_id = u.id
                 WHERE f.following_id = ?`,
                [id]
            );
            res.json(rows);
        } catch (err) {
            console.error("getFollowers error:", err);
            res.status(500).json({ error: "Внутрішня помилка сервера" });
        }
    }

    // === Отримати список користувачів, на яких підписаний ===
    static async getFollowing(req, res) {
        try {
            const { id } = req.params;
            const [rows] = await pool.query(
                `SELECT u.id, u.login, u.avatar
                 FROM follows f
                 JOIN users u ON f.following_id = u.id
                 WHERE f.follower_id = ?`,
                [id]
            );
            res.json(rows);
        } catch (err) {
            console.error("getFollowing error:", err);
            res.status(500).json({ error: "Внутрішня помилка сервера" });
        }
    }

    // === Підрахунок кількості підписок і підписників ===
    static async getFollowCounts(req, res) {
        try {
            const { id } = req.params;
            const [[counts]] = await pool.query(
                `SELECT
                    (SELECT COUNT(*) FROM follows WHERE following_id = ?) AS followersCount,
                    (SELECT COUNT(*) FROM follows WHERE follower_id = ?) AS followingCount`,
                [id, id]
            );
            res.json(counts);
        } catch (err) {
            console.error("getFollowCounts error:", err);
            res.status(500).json({ error: "Внутрішня помилка сервера" });
        }
    }
}

module.exports = FollowController;

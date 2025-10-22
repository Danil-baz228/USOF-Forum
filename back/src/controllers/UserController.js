const UserModel = require("../models/UserModel");
const pool = require("../config/db");
const PostModel = require("../models/PostModel");

class UserController {

    static async getAll(req, res) {
        try {
            if (req.user.role !== "admin") {
                return res.status(403).json({ error: "Access denied: admin only" });
            }
            const users = await UserModel.findAll();
            res.json(users);
        } catch (err) {
            console.error("GetAllUsers error:", err);
            res.status(500).json({ error: "Internal server error" });
        }
    }


    static async getById(req, res) {
        try {
            const { id } = req.params;
            const user = await UserModel.findById(id);

            if (!user) {
                return res.status(404).json({ error: "User not found" });
            }

            res.json(user);
        } catch (err) {
            console.error("GetUserById error:", err);
            res.status(500).json({ error: "Internal server error" });
        }
    }


    static async update(req, res) {
        try {
            const { id } = req.params;

            if (req.user.role !== "admin" && req.user.id != id) {
                return res.status(403).json({ error: "Access denied" });
            }

            const allowedFields = ["full_name", "email", "avatar", "about_me"];
            if (req.user.role === "admin") allowedFields.push("role");

            const fieldsToUpdate = {};
            for (const field of allowedFields) {
                if (req.body[field] !== undefined) {
                    fieldsToUpdate[field] = req.body[field];
                }
            }

            if (Object.keys(fieldsToUpdate).length === 0) {
                return res.status(400).json({ error: "No valid fields to update" });
            }

            const success = await UserModel.updateUser(id, fieldsToUpdate);
            if (!success) return res.status(404).json({ error: "User not found" });

            res.json({ message: "Profile updated successfully", fieldsToUpdate });
        } catch (err) {
            console.error("UpdateUser error:", err);
            res.status(500).json({ error: "Internal server error" });
        }
    }



    static async delete(req, res) {
        try {
            const { id } = req.params;


            if (req.user.role !== "admin" && req.user.id != id) {
                return res.status(403).json({ error: "Access denied" });
            }

            const success = await UserModel.deleteUser(id);
            if (!success) {
                return res.status(404).json({ error: "User not found" });
            }

            res.json({ message: "User deleted successfully" });
        } catch (err) {
            console.error("DeleteUser error:", err);
            res.status(500).json({ error: "Internal server error" });
        }
    }

    static async getMe(req, res) {
        try {
            const userId = req.user.id;

            const [rows] = await pool.execute("SELECT id, login, full_name, email, avatar, role FROM users WHERE id = ?", [userId]);

            if (rows.length === 0) {
                return res.status(404).json({ error: "User not found" });
            }

            res.json({ user: rows[0] });
        } catch (err) {
            console.error("getMe error:", err);
            res.status(500).json({ error: "Internal server error" });
        }
    }


    static async uploadAvatar(req, res) {
        try {
            if (!req.file) {
                return res.status(400).json({ error: "No file uploaded" });
            }

            const avatarPath = `/uploads/avatars/${req.file.filename}`;

            const success = await UserModel.updateUser(req.user.id, { avatar: avatarPath });
            if (!success) {
                return res.status(404).json({ error: "User not found" });
            }

            res.json({ message: "Avatar uploaded successfully", avatar: avatarPath });
            console.log("📸 UploadAvatar triggered. File:", req.file);

        } catch (err) {
            console.error("UploadAvatar error:", err);
            res.status(500).json({ error: "Internal server error" });
        }
    }

    static async getLikedPosts(req, res) {
        try {
            const { id } = req.params;
            const viewerId = req.user.id;

            // 1️⃣ Получаем данные о пользователе
            const [rows] = await pool.query(
                `SELECT hide_likes FROM users WHERE id = ?`,
                [id]
            );

            if (!rows.length) {
                return res.status(404).json({ error: "User not found" });
            }

            const hideLikes = !!rows[0].hide_likes;

            // 2️⃣ Проверяем приватность
            if (hideLikes && viewerId != id) {
                return res.json([]); // 👈 скрываем лайки от чужих пользователей
            }

            // 3️⃣ Если не скрыто, получаем лайкнутые посты
            const posts = await PostModel.getLikedPostsByUser(id);
            res.json(posts);
        } catch (err) {
            console.error("GetLikedPosts error:", err);
            res.status(500).json({ error: "Internal server error" });
        }
    }



    static async toggleHideLikes(req, res) {
        try {
            const userId = req.user.id;
            const { hide } = req.body;

            if (typeof hide !== "boolean") {
                return res.status(400).json({ error: "Field 'hide' must be boolean" });
            }

            const [result] = await pool.query(
                `UPDATE users SET hide_likes = ? WHERE id = ?`,
                [hide, userId]
            );

            if (result.affectedRows === 0) {
                return res.status(404).json({ error: "User not found" });
            }

            res.json({ success: true, hide_likes: hide });
        } catch (err) {
            console.error("toggleHideLikes error:", err);
            res.status(500).json({ error: "Internal server error" });
        }
    }


    static async block(req, res) {
        try {
            if (req.user.role !== "admin") {
                return res.status(403).json({ error: "Access denied: admin only" });
            }

            const { id } = req.params;
            const success = await UserModel.blockUser(id);
            if (!success) return res.status(404).json({ error: "User not found" });

            res.json({ message: "User blocked successfully" });
        } catch (err) {
            console.error("BlockUser error:", err);
            res.status(500).json({ error: "Internal server error" });
        }
    }

    static async unblock(req, res) {
        try {
            if (req.user.role !== "admin") {
                return res.status(403).json({ error: "Access denied: admin only" });
            }

            const { id } = req.params;
            const success = await UserModel.unblockUser(id);
            if (!success) return res.status(404).json({ error: "User not found" });

            res.json({ message: "User unblocked successfully" });
        } catch (err) {
            console.error("UnblockUser error:", err);
            res.status(500).json({ error: "Internal server error" });
        }
    }
    static async toggleBlock(req, res) {
        try {
            const { id } = req.params;

            const [rows] = await pool.query(`SELECT is_blocked FROM users WHERE id = ?`, [id]);
            if (rows.length === 0) return res.status(404).json({ error: "User not found" });

            const newStatus = !rows[0].is_blocked;
            await pool.query(`UPDATE users SET is_blocked = ? WHERE id = ?`, [newStatus, id]);

            res.json({
                message: newStatus ? "User blocked" : "User unblocked",
                is_blocked: newStatus,
            });
        } catch (err) {
            console.error("toggleBlock error:", err);
            res.status(500).json({ error: "Internal server error" });
        }
    }
    static async toggleAdmin(req, res) {
        try {
            const { id } = req.params;

            const [rows] = await pool.query(`SELECT role FROM users WHERE id = ?`, [id]);
            if (rows.length === 0) return res.status(404).json({ error: "User not found" });

            const newRole = rows[0].role === "admin" ? "user" : "admin";

            await pool.query(`UPDATE users SET role = ? WHERE id = ?`, [newRole, id]);

            res.json({
                message: newRole === "admin" ? "User promoted to admin" : "Admin role removed",
                role: newRole,
            });
        } catch (err) {
            console.error("toggleAdmin error:", err);
            res.status(500).json({ error: "Internal server error" });
        }
    }


}


module.exports = UserController;

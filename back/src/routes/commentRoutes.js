const { Router } = require("express");
const CommentController = require("../controllers/CommentController");
const authMiddleware = require("../middleware/authMiddleware");
const checkBlocked = require("../middleware/checkBlocked"); // ✅ додано

const router = Router();

// === 💬 Створити коментар ===
router.post("/", authMiddleware, checkBlocked, CommentController.create);

// === 📜 Отримати коментарі до поста ===
router.get("/post/:post_id", CommentController.getByPost);

// === ✏️ Оновити коментар ===
router.patch("/:id", authMiddleware, checkBlocked, CommentController.updateComment);

// === ❌ Видалити коментар ===
router.delete("/:id", authMiddleware, checkBlocked, CommentController.delete);

// === ❤️ Лайк / дизлайк коментаря ===
router.post("/:id/like", authMiddleware, checkBlocked, CommentController.likeComment);
router.delete("/:id/like", authMiddleware, checkBlocked, CommentController.deleteLike);

// === 🔢 Отримати кількість лайків ===
router.get("/:id/likes", CommentController.getCommentLikes);

module.exports = router;

const { Router } = require("express");
const PostController = require("../controllers/PostController");
const FavoriteController = require("../controllers/FavoriteController");
const SubscriptionController = require("../controllers/SubscriptionController");
const authMiddleware = require("../middleware/authMiddleware");
const checkBlocked = require("../middleware/checkBlocked");
const upload = require("../middleware/postUpload"); // ✅ upload для зображень

const router = Router();

// === 📝 Створення поста з картинкою ===
router.post("/", authMiddleware, checkBlocked, upload.single("image"), PostController.create);

// === 📄 Отримання всіх постів ===
router.get("/", PostController.getAll);

// === 🔍 Пошук постів ===
router.get("/search", PostController.search);

// === 🧑 Пости конкретного користувача ===
router.get("/users/:id/posts", PostController.getByUser);

// === ⭐ Улюблені пости ===
router.get("/favorites", authMiddleware, FavoriteController.list);
router.post("/:post_id/favorite", authMiddleware, checkBlocked, FavoriteController.add);
router.delete("/:post_id/favorite", authMiddleware, checkBlocked, FavoriteController.remove);

// === 🔔 Підписки ===
router.get("/subscriptions", authMiddleware, SubscriptionController.list);
router.post("/:post_id/subscribe", authMiddleware, checkBlocked, SubscriptionController.subscribe);
router.delete("/:post_id/subscribe", authMiddleware, checkBlocked, SubscriptionController.unsubscribe);

// === 💬 Коментарі до поста ===
router.post("/:post_id/comments", authMiddleware, checkBlocked, PostController.createComment);
router.get("/:post_id/comments", PostController.getCommentsForPost);

// === ❤️ Лайки ===
router.post("/:post_id/like", authMiddleware, checkBlocked, PostController.likePost);
router.get("/:post_id/like", PostController.getPostLikes);
router.delete("/:post_id/like", authMiddleware, checkBlocked, PostController.deleteLike);

// === 🔧 Оновлення / видалення поста ===
router.get("/:id", PostController.getById);
router.patch("/:id", authMiddleware, checkBlocked, PostController.update);
router.delete("/:id", authMiddleware, checkBlocked, PostController.delete);

module.exports = router;

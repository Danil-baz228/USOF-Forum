const { Router } = require("express");
const CategoryController = require("../controllers/CategoryController");
const authMiddleware = require("../middleware/authMiddleware");
const requireAdmin = require("../middleware/requireAdmin");

const router = Router();

// 🧑‍💼 Тільки адміністратор може створювати / змінювати / видаляти
router.post("/", authMiddleware, requireAdmin, CategoryController.create);
router.patch("/:category_id", authMiddleware, requireAdmin, CategoryController.update);
router.delete("/:category_id", authMiddleware, requireAdmin, CategoryController.delete);

// 🌍 Перегляд усім
router.get("/", CategoryController.getAll);
router.get("/:category_id", CategoryController.getById);
router.get("/:category_id/posts", CategoryController.getPosts);

module.exports = router;

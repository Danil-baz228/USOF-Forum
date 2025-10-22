const { Router } = require("express");
const UserController = require("../controllers/UserController");
const authMiddleware = require("../middleware/authMiddleware");
const checkBlocked = require("../middleware/checkBlocked");
const requireAdmin = require("../middleware/requireAdmin");
const avatarUpload = require("../middleware/avatarUpload");

const router = Router();

// === 🧑‍💻 Користувачі ===
router.get("/", authMiddleware, UserController.getAll);

// ⚡️ Перенесено ВИЩЕ, щоб /avatar не перехоплювалося як :id
router.patch(
  "/avatar",
  authMiddleware,
  avatarUpload.single("avatar"),
  UserController.uploadAvatar
);

router.get("/me", authMiddleware, UserController.getMe);
router.patch("/settings/hide-likes", authMiddleware, UserController.toggleHideLikes);
router.get("/:id/liked", authMiddleware, UserController.getLikedPosts);
router.get("/:id", authMiddleware, UserController.getById);
router.patch("/:id", authMiddleware, UserController.update);
router.delete("/:id", authMiddleware, UserController.delete);

// === 🛡️ Блокування користувачів (лише для адміна) ===
router.patch("/:id/toggle-block", authMiddleware, requireAdmin, UserController.toggleBlock);
router.patch("/:id/toggle-admin", authMiddleware, requireAdmin, UserController.toggleAdmin);
router.post("/:id/unblock", authMiddleware, UserController.unblock);

module.exports = router;

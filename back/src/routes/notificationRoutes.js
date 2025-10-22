const { Router } = require("express");
const NotificationController = require("../controllers/NotificationController");
const authMiddleware = require("../middleware/authMiddleware");

const router = Router();

router.get("/", authMiddleware, NotificationController.getUserNotifications);
router.patch("/mark-all-read", authMiddleware, NotificationController.markAllAsRead);

module.exports = router;

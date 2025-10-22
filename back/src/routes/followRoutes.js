const express = require("express");
const router = express.Router();
const FollowController = require("../controllers/FollowController");
const authMiddleware = require("../middleware/authMiddleware");

// Подписаться
router.post("/:id", authMiddleware, FollowController.followUser);

// Отписаться
router.delete("/:id", authMiddleware, FollowController.unfollowUser);

// Списки
router.get("/:id/followers", FollowController.getFollowers);
router.get("/:id/following", FollowController.getFollowing);

// Подсчёт
router.get("/:id/counts", FollowController.getFollowCounts);

module.exports = router;

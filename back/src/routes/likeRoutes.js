const { Router } = require("express");
const LikeController = require("../controllers/LikeController");
const authMiddleware = require("../middleware/authMiddleware");

const router = Router();


router.post("/post/:post_id", authMiddleware, LikeController.likePost);


router.post("/comment/:comment_id", authMiddleware, LikeController.likeComment);


router.get("/post/:id", LikeController.getPostLikes);


router.get("/comment/:id", LikeController.getCommentLikes);

module.exports = router;

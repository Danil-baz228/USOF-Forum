const { Router } = require("express");
const authRoutes = require("./authRoutes");
const userRoutes = require("./userRoutes");
const postRoutes = require("./postRoutes");
const commentRoutes = require("./commentRoutes");
const likeRoutes = require("./likeRoutes");
const categoryRoutes = require("./categoryRoutes");
const authMiddleware = require("../middleware/authMiddleware");
const followRoutes = require("../routes/followRoutes");
const notificationRoutes = require("../routes/notificationRoutes");

const messageRoutes = require("./messageRoutes");



const router = Router();

router.get("/ping", (req, res) => {
  res.json({ status: "ok" });
});

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/posts", postRoutes);

router.get("/me", authMiddleware, (req, res) => {
  res.json({ user: req.user });
});


router.use("/comments", commentRoutes);
router.use("/likes", likeRoutes);
router.use("/categories", categoryRoutes);
router.use("/follows", followRoutes);
router.use("/notifications", notificationRoutes);
router.use("/messages", messageRoutes);

module.exports = router;

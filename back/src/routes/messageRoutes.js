const { Router } = require("express");
const MessageController = require("../controllers/MessageController");
const authMiddleware = require("../middleware/authMiddleware");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const router = Router();

// === Налаштування multer ===
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, "../uploads/messages");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + "-" + Math.round(Math.random() * 1e9) + ext);
  },
});
const upload = multer({ storage });

// === Роути ===
router.post("/", authMiddleware, upload.single("image"), MessageController.send);
router.delete("/:id", authMiddleware, MessageController.delete);
router.get("/chats", authMiddleware, MessageController.getChats);
router.get("/conversation/:userId", authMiddleware, MessageController.getConversation);
router.patch("/read/:userId", authMiddleware, MessageController.markRead);
router.get("/search", authMiddleware, MessageController.searchUsers);

module.exports = router;

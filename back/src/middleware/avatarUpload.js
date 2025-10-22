const multer = require("multer");
const path = require("path");
const fs = require("fs");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, "../uploads/avatars");
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
      console.log("📁 Папка створена:", uploadPath);
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `avatar_${uniqueSuffix}${ext}`);
  },
});

const avatarUpload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    console.log("🖼️ Перевірка файлу:", file.originalname, file.mimetype);

    const allowed = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
      "image/heic",
      "image/heif",
    ];

    if (!allowed.includes(file.mimetype)) {
      console.log("❌ MIME-тип не дозволений:", file.mimetype);
      return cb(new Error("❌ Дозволені лише JPG, PNG, WEBP, HEIC"));
    }

    console.log("✅ MIME-тип OK");
    cb(null, true);
  },
});

module.exports = avatarUpload;

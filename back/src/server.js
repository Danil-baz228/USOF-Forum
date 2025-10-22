// ==============================
// 🚀 USOF Forum — Server with Socket.IO Chat
// ==============================
const express = require("express");
const dotenv = require("dotenv");
const pool = require("./config/db");
const routes = require("./routes");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

dotenv.config();

const app = express();
const server = http.createServer(app);

// ==============================
// 🌐 CORS
// ==============================
app.use(
  cors({
    origin: [
      "http://localhost:4001",
      "http://localhost:4002",
      "http://localhost:5173",
    ],
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// ==============================
// 📦 Middleware
// ==============================
app.use(express.json());

// === 🖼 Статичні файли ===
// Головна роздача для всього нового
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Старі шляхи для сумісності
app.use("/avatars", express.static(path.join(__dirname, "uploads/avatars")));
app.use("/posts", express.static(path.join(__dirname, "uploads/posts")));
app.use("/messages", express.static(path.join(__dirname, "uploads/messages")));

// Резерв — якщо звертаються без /uploads
app.use(express.static(path.join(__dirname, "uploads")));

// ==============================
// 🧭 Routes
// ==============================
app.get("/", (req, res) => {
  res.json({ message: "USOF backend API running..." });
});
app.use("/api", routes);

// ==============================
// 💬 Socket.IO — для чату
// ==============================
const io = new Server(server, {
  cors: {
    origin: [
      "http://localhost:5173",
      "http://localhost:4001",
      "http://localhost:4002",
    ],
    methods: ["GET", "POST"],
    credentials: true,
  },
});

io.on("connection", (socket) => {
  console.log("🟢 User connected:", socket.id);

  // 🔹 користувач приєднується до своєї кімнати
  socket.on("join", (userId) => {
    socket.join(`user_${userId}`);
    console.log(`👤 User ${userId} joined their room`);
  });

  // 🔹 приватне повідомлення
  socket.on("private_message", ({ senderId, receiverId, content }) => {
    console.log(`📩 Message from ${senderId} to ${receiverId}:`, content);

    // Відправити отримувачу
    io.to(`user_${receiverId}`).emit("private_message", {
      senderId,
      content,
      created_at: new Date(),
    });
  });

  // 🔹 відключення
  socket.on("disconnect", () => {
    console.log("🔴 User disconnected:", socket.id);
  });
});

// ==============================
// 🚀 Start Server
// ==============================
const PORT = process.env.PORT || 4000;

async function start() {
  try {
    const [rows] = await pool.query("SELECT 1 AS test");
    console.log("MySQL connected:", rows);

    server.listen(PORT, () => {
      console.log(`✅ Server running with Socket.IO on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("❌ DB connection failed:", err.message);
    process.exit(1);
  }
}

start();

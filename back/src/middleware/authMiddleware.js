const jwt = require("jsonwebtoken");

function authMiddleware(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "No token provided" });
  }

  try {
    console.log("🔍 TOKEN CHECK START");

    const decoded = jwt.verify(token, process.env.JWT_SECRET || "supersecret");
    console.log("✅ Token decoded:", decoded);

    req.user = decoded; 
    next();
  } catch (err) {
    console.error("❌ Token error:", err.message);

    return res.status(403).json({ error: "Invalid or expired token" });
  }
}

module.exports = authMiddleware;

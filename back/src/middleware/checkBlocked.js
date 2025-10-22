const pool = require("../config/db");

async function checkBlocked(req, res, next) {
  try {
    const [rows] = await pool.query(`SELECT is_blocked FROM users WHERE id = ?`, [req.user.id]);
    if (rows.length === 0) return res.status(404).json({ error: "User not found" });
    if (rows[0].is_blocked) {
      return res.status(403).json({ error: "Your account is blocked. Contact the administrator." });
    }
    next();
  } catch (err) {
    console.error("checkBlocked error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
}

module.exports = checkBlocked;

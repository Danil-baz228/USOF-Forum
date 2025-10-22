const pool = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const UserModel = require("../models/UserModel");

class AuthController {
    static async register(req, res) {
        try {
            const { login, email, password, full_name } = req.body;

            if (!login || !email || !password) {
                return res.status(400).json({ error: "Login, email and password are required" });
            }

            const existingLogin = await UserModel.findByLogin(login);
            if (existingLogin) {
                return res.status(400).json({ error: "Login already taken" });
            }

            const existingEmail = await UserModel.findByEmail(email);
            if (existingEmail) {
                return res.status(400).json({ error: "Email already registered" });
            }

            const passwordHash = await bcrypt.hash(password, 10);

            const userId = await UserModel.createUser({
                login,
                email,
                passwordHash,
                full_name,
                role: req.body.role || "user", 
            });


            return res.status(201).json({
                message: "User registered successfully",
                userId,
            });
        } catch (err) {
            console.error("Register error:", err);
            res.status(500).json({ error: "Internal server error" });
        }
    }

    static async login(req, res) {
        try {
            const { login, password } = req.body;

            if (!login || !password) {
                return res.status(400).json({ error: "Login and password are required" });
            }

            const user = await UserModel.findByLogin(login);
            if (!user) {
                return res.status(400).json({ error: "Invalid credentials" });
            }

            const isMatch = await bcrypt.compare(password, user.password_hash);
            if (!isMatch) {
                return res.status(400).json({ error: "Invalid credentials" });
            }


            const token = jwt.sign(
                { id: user.id, role: user.role },
                process.env.JWT_SECRET || "supersecret",
                { expiresIn: "1h" }
            );

            return res.json({
                message: "Login successful",
                accessToken: token,
            });

        } catch (err) {
            console.error("Login error:", err);
            res.status(500).json({ error: "Internal server error" });
        }
    }

    static logout(req, res) {
        try {

            res.json({ message: "Logout successful" });
        } catch (err) {
            console.error("Logout error:", err);
            res.status(500).json({ error: "Internal server error" });
        }
    }

    static async requestPasswordReset(req, res) {
        try {
            const { email } = req.body;
            if (!email) return res.status(400).json({ error: "Email required" });

            const [rows] = await pool.query(`SELECT id FROM users WHERE email = ?`, [email]);
            if (rows.length === 0) return res.status(404).json({ error: "User not found" });

            const userId = rows[0].id;
            const token = crypto.randomBytes(20).toString("hex");
            const expires = Date.now() + 3600000; // 1 час

            await pool.query(
                `UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE id = ?`,
                [token, expires, userId]
            );

            // === Настройка nodemailer ===
            const nodemailer = require("nodemailer");
            const transporter = nodemailer.createTransport({
                host: "smtp.ethereal.email",
                port: 587,
                auth: {
                    user: "theron32@ethereal.email", // твой логин
                    pass: "VFDbjjTK4WaHGqZ84x",      // твой пароль
                },
            });

            const resetLink = `http://localhost:4001/reset-password/${token}`;


            const mailOptions = {
                from: '"USOF Forum" <no-reply@usof.local>',
                to: email,
                subject: "🔐 Сброс пароля — USOF Forum",
                html: `
        <h2>Здравствуйте!</h2>
        <p>Вы запросили сброс пароля на сайте <b>USOF Forum</b>.</p>
        <p>Чтобы установить новый пароль, перейдите по ссылке:</p>
        <p><a href="${resetLink}" target="_blank">${resetLink}</a></p>
        <p>Если вы не запрашивали сброс пароля — просто игнорируйте это письмо.</p>
        <hr>
        <p style="font-size:12px;color:#888">Ссылка действительна 1 час.</p>
      `,
            };

            const info = await transporter.sendMail(mailOptions);

            console.log("📧 Reset email sent:", nodemailer.getTestMessageUrl(info));

            res.json({
                message: "📧 Ссылка на сброс отправлена (проверь консоль сервера)",
                preview: nodemailer.getTestMessageUrl(info),
            });
        } catch (err) {
            console.error("RequestPasswordReset error:", err);
            res.status(500).json({ error: "Internal server error" });
        }
    }



    // === сброс пароля по токену ===
    static async resetPassword(req, res) {
        try {
            const { token } = req.params;
            const { newPassword } = req.body;
            if (!newPassword) return res.status(400).json({ error: "New password required" });

            const [rows] = await pool.query(`SELECT id, reset_token_expires FROM users WHERE reset_token = ?`, [token]);
            if (rows.length === 0) return res.status(400).json({ error: "Invalid token" });

            const user = rows[0];
            if (Date.now() > user.reset_token_expires) return res.status(400).json({ error: "Token expired" });

            const hashed = await bcrypt.hash(newPassword, 10);
            await pool.query(
                `UPDATE users SET password_hash = ?, reset_token = NULL, reset_token_expires = NULL WHERE id = ?`,
                [hashed, user.id]
            );

            res.json({ message: "Password reset successful" });
        } catch (err) {
            console.error("ResetPassword error:", err);
            res.status(500).json({ error: "Internal server error" });
        }
    }

}

module.exports = AuthController;

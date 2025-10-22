const { Router } = require("express");
const AuthController = require("../controllers/AuthController");
const authMiddleware = require("../middleware/authMiddleware");

const router = Router();

router.post("/register", AuthController.register);
router.post("/login", AuthController.login);
router.post("/logout", authMiddleware, AuthController.logout);
router.post("/password-reset", AuthController.requestPasswordReset);
router.post("/password-reset/:token", AuthController.resetPassword);

module.exports = router;

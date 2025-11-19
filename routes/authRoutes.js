// ===============================================
// 📦 Imports
// ===============================================
import express from "express";
import {
  adminDashboardGet,
  registerGet,
  registerPost,
  loginGet,
  loginPost,
  logout,
  verifyOtpGet,
  verifyOtpPost
} from "../controllers/authController.js";
import { authMiddleware, adminMiddleware } from "../middleware/authMiddleware.js";

// ===============================================
// 🚏 Initialize Router
// ===============================================
const router = express.Router();

// =========================
// 👑 Admin Routes
// =========================
router.get("/admin", authMiddleware, adminMiddleware, adminDashboardGet);

// =========================
// 🧾 Auth Routes
// =========================
router.get("/register", registerGet);
router.post("/register", registerPost);

router.get("/login", loginGet);
router.post("/login", loginPost);

router.post("/logout", logout);

// =========================
// 🔐 OTP Routes
// =========================
router.get("/verify-otp", verifyOtpGet);
router.post("/verify-otp", verifyOtpPost);

router.get("/otp-login", (req, res) => {
  res.render("otpLogin");
});

// ===============================================
// 🚀 Export Router
// ===============================================
export default router;

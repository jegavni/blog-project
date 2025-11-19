import express from "express";
import { resendOTP, verifyOTP } from "../controllers/otpController.js";

const router = express.Router();

// Routes
router.post("/resend-otp", resendOTP);
router.post("/verify-otp", verifyOTP);

export default router;

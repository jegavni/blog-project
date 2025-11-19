import express from "express";
import {
  forgotPasswordGet, forgotPasswordPost,
  resetPasswordGet, resetPasswordPost
} from "../controllers/passwordController.js";

const router = express.Router();

router.get("/forgot-password", forgotPasswordGet);
router.post("/forgot-password", forgotPasswordPost);

router.get("/reset-password", resetPasswordGet);
router.post("/reset-password", resetPasswordPost);

export default router;

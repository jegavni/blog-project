import express from "express";
import { chatPage,getChatHistory } from "../controllers/chatController.js";

const router = express.Router();
router.get("/", chatPage);
// Route to fetch old messages
router.get("/history/:receiverId", getChatHistory);

export default router;

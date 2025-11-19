import express from "express";
import { addComment } from "../controllers/commentController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { deleteComment } from "../controllers/commentController.js";

const router = express.Router();

// POST: Add a comment


router.post("/:postId/:commentId/delete", authMiddleware, deleteComment);

export default router;

import express from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import {
  showAllPosts,
  showCreateForm,
  showSinglePost,
  createPost,
  likePost,
  addComment,
  showEditForm,
  updatePost,
  deletePost,
} from "../controllers/postController.js";

const router = express.Router();

// All post-related routes
router.get("/", authMiddleware, showAllPosts);
router.get("/new", authMiddleware, showCreateForm);
router.get("/:id", showSinglePost);
router.post("/", authMiddleware, createPost);
router.post("/:id/like", authMiddleware, likePost);
router.post("/:id/comments", authMiddleware, addComment);
router.get("/:id/edit", authMiddleware, showEditForm);
router.post("/:id/edit", authMiddleware, updatePost);
router.post("/:id/delete", authMiddleware, deletePost);

export default router;

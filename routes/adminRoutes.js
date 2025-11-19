import express from "express";
import User from "../models/User.js";
import Post from "../models/Post.js";
import { authMiddleware } from "../middleware/authMiddleware.js";




import {
  adminDashboardGet,
  manageUsersGet,
  viewUserGet,
  deleteUser,
  deletePost,
} from "../controllers/adminController.js";

const router = express.Router();

// ✅ Admin authorization middleware
const isAdmin = (req, res, next) => {
  if (!req.session.user || req.session.user.role !== "admin") {
    return res.status(403).json({ success: false, message: "Admins only" });
  }
  next();
};

// ✅ Dashboard
router.get("/dashboard", authMiddleware, isAdmin, adminDashboardGet);

// GET Single User (JSON)



// ✅ Manage Users
router.get("/manageUsers", authMiddleware, isAdmin, manageUsersGet);

// ✅ View a single User
router.get("/users/:id", authMiddleware, isAdmin, viewUserGet);

// ✅ Delete User/Post/Comment (AJAX)
router.post("/users/:id/delete", authMiddleware, isAdmin, deleteUser);
router.post("/posts/:id/delete", authMiddleware, isAdmin, deletePost);


export default router;

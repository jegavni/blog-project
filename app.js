import express from "express";
import http from "http";
import { Server } from "socket.io";
import chatSocket from "./socket/chatSocket.js"; // your socket file
const app = express();


// Create HTTP server from Express
const server = http.createServer(app);

// Attach Socket.IO to the server
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

// Initialize socket logic
chatSocket(io);
import dotenv from "dotenv";
dotenv.config();

const PORT = process.env.PORT || 3000;
console.log("→ PORT:", PORT);
console.log("→ SMTP_USER:", process.env.SMTP_USER || "Missing");
console.log("→ SMTP_PASS:", process.env.SMTP_PASS ? "Loaded" : "Missing");

// ===============================================
// ⚙️ Core Imports
// ===============================================
import session from "express-session";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
import expressLayouts from "express-ejs-layouts";
import bodyParser from "body-parser";
import speakeasy from "speakeasy";
import qrcode from "qrcode";
import Chat from "./models/Chat.js";
import fileUpload from "express-fileupload";
// ===============================================
// 🧩 Route Imports
// ===============================================
import authRoutes from "./routes/authRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import passwordRoutes from "./routes/passWordRoutes.js";
import otpRoutes from "./routes/otpRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";

// ===============================================
// 🚀 Initialize App + Server
// ===============================================

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ===============================================
// 💾 MongoDB Connection
// ===============================================
mongoose
  .connect("mongodb://127.0.0.1:27017/blog_project")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB Connection Error:", err));

// ===============================================
// 🧱 Middleware Setup
// ===============================================
app.use(fileUpload()); // ✅ must come first (before express.json/urlencoded)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ✅ Serve uploads and public folder
app.use("/uploads", express.static(path.join(process.cwd(), "public/uploads")));
app.use(express.static(path.join(__dirname, "public")));
// ✅ Session Setup
app.use(
  session({
    secret: process.env.SESSION_SECRET || "secretkey",
    resave: false,
    saveUninitialized: false,
  })
);

// ✅ Make session data available in all EJS templates
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.error = null;
  next();
});

// ✅ Serve Static Files
app.use(express.static(path.join(__dirname, "public")));

// ===============================================
// 🎨 View Engine (EJS + Layouts)
// ===============================================
app.use(expressLayouts);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.set("layout", "layout");

const users = {}; // Temporary in-memory store



// 🚏 App Routes
app.get("/", (req, res) => {
  res.render("home", { currentUser: req.session.user || null });
});

app.use("/auth", authRoutes);
app.use("/comments", commentRoutes);
app.use("/auth", passwordRoutes);
app.use("/posts", postRoutes);
app.use("/admin", adminRoutes);
app.use("/otp", otpRoutes);
app.use("/chat", chatRoutes);



// Optional: New Post Page
app.get("/posts/new", (req, res) => {
  res.render("newPost");
});

// 🚀 Start Server
// ===============================================
server.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});

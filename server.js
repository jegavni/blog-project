import express from "express";
import http from "http";
import { Server } from "socket.io";
import chatSocket from "./socket/chatSocket.js"; // your socket file
import dotenv from "dotenv";
dotenv.config();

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

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});

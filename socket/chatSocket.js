import Chat from "../models/Chat.js";

export default function chatSocket(io) {
  const onlineUsers = new Map(); // userId -> socketId

  io.on("connection", (socket) => {
    console.log("🟢 User connected:", socket.id);

    // Register user on connect
   socket.on("registerUser", (userId) => {
  console.log("🟣 registerUser event received!");
  console.log("🟣 userId from frontend:", userId);
  console.log("🟣 socket.id:", socket.id);

  onlineUsers.set(userId, socket.id);

  console.log(`✅ Registered user ${userId} -> socket ${socket.id}`);
});


    // Handle message sending
    socket.on("sendMessage", async ({ senderId, receiverId, message }) => {
      console.log("🟡 senderId:", senderId);
      console.log("🟡 receiverId:", receiverId);
      console.log("🟡 message:", message);

      try {
        const chat = await Chat.create({ senderId, receiverId, message });

        const populatedChat = await Chat.findById(chat._id).populate(
          "senderId receiverId",
          "username"
        );

        console.log("📨 Message saved:", populatedChat);

        // Emit to sender
        socket.emit("receiveMessage", populatedChat);

        // Emit to receiver if online
        const receiverSocketId = onlineUsers.get(receiverId);
        if (receiverSocketId) {
          io.to(receiverSocketId).emit("receiveMessage", populatedChat);
        }
      } catch (err) {
        console.error("❌ Error saving message:", err);
      }
    });

    // Cleanup on disconnect
    socket.on("disconnect", () => {
      for (const [userId, id] of onlineUsers.entries()) {
        if (id === socket.id) {
          onlineUsers.delete(userId);
          break;
        }
      }
      console.log("🔴 User disconnected:", socket.id);
    });
  });
}

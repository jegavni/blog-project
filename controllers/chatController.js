import Chat from "../models/Chat.js";
import User from "../models/User.js";

// 🟢 Render chat page
export const chatPage = async (req, res) => {
  try {
    const currentUser = req.session.user;
    if (!currentUser) return res.redirect("/auth/login");

    const users = await User.find({ _id: { $ne: currentUser._id } }).select("username _id");

    res.render("Chat", { currentUser, users });
  } catch (err) {
    console.error("Error rendering chat page:", err);
    res.status(500).send("Error loading chat page");
  }
};

// 🟡 Get chat history between two users
export const getChatHistory = async (req, res) => {
  try {
    if (!req.session.user)
      return res.status(401).json({ success: false, message: "Not logged in" });

    const currentUserId = req.session.user._id;
    const receiverId = req.params.receiverId;

    const messages = await Chat.find({
      $or: [
        { senderId: currentUserId, receiverId },
        { senderId: receiverId, receiverId: currentUserId }
      ]
    })
      .populate("senderId", "username")
      .populate("receiverId", "username")
      .sort({ timestamp: 1 });

    res.json({ success: true, messages });
  } catch (err) {
    console.error("Error fetching chat history:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// 🟣 Save message helper
export const saveMessage = async ({ senderId, receiverId, message }) => {
  console.log("Saving message:", { senderId, receiverId, message });
  const chat = await Chat.create({ senderId, receiverId, message });
  return await chat.populate(["senderId", "receiverId"]);
};

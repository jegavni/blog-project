
import User from "../models/User.js";
import Post from "../models/Post.js";


// ✅ Admin Dashboard
export const adminDashboardGet = async (req, res) => {
  try {
    const users = await User.find();
    const posts = await Post.find().populate("author", "username").lean();

    // Collect ALL comments from all posts
    let comments = [];

    posts.forEach(post => {
      post.comments.forEach(c => {
        comments.push({
          text: c.text,
          author: c.author,
          createdAt: c.createdAt,
          postTitle: post.title
        });
      });
    });

    res.render("adminDashboard", {
      users,
      posts,
      comments,    // << now comments exists
      currentUser: req.session.user || null,
    });

  } catch (err) {
    console.error("Error loading dashboard:", err);
    res.status(500).send("Error loading dashboard");
  }
};



// ✅ Manage Users Page
export const manageUsersGet = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.render("manageUsers", {
      users,
      currentUser: req.session.user || null,
    });
  } catch (error) {
    console.error("Error loading manage users:", error);
    res.status(500).send("Error loading manage users page");
  }
};

// ✅ View User + Their Posts
export const viewUserGet = async (req, res) => {
  try {
    const userId = req.params.id;

    const user = await User.findById(userId);
    if (!user) return res.status(404).send("User not found");

    const posts = await Post.find({ author: userId })
      .sort({ createdAt: -1 })
      .lean();

    res.render("viewUser", {
      user,
      posts
    });

  } catch (err) {
    console.error("Error loading user details:", err);
    res.status(500).send("Error loading user details");
  }
};







// ✅ Delete User

// ----------------------
// DELETE USER + Data
// ----------------------
export const deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;

    // 1️⃣ Find user
    const user = await User.findById(userId);
    if (!user) {
      return res.json({ success: false, message: "User not found" });
    }

    // 2️⃣ Delete avatar file if exists
    if (user.avatar) {
      const filePath = path.join(process.cwd(), "public/uploads", user.avatar);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    // 3️⃣ Delete user's posts
    await Post.deleteMany({ author: userId });

    // 4️⃣ Delete user's comments
    await Comment.deleteMany({ userId });

    // 5️⃣ Delete user record
    await User.findByIdAndDelete(userId);

    return res.json({
      success: true,
      message: "User, posts, and comments deleted successfully",
    });

  } catch (error) {
    console.error("❌ Admin Delete User Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while deleting user",
    });
  }
};

// ✅ Delete Post
export const deletePost = async (req, res) => {
  try {
    await Post.findByIdAndDelete(req.params.id);
    await Comment.deleteMany({ postId: req.params.id });
    res.json({ success: true, id: req.params.id });
  } catch (err) {
    console.error("Error deleting post:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};






// Manage Users
export const getUsers = async (req, res) => {
  const users = await User.find();
  res.json(users);
};

export const updateUser = async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!user) return res.status(404).send("User not found");
  res.json(user);
};


// Manage Posts
export const getAllPosts = async (req, res) => {
  const posts = await Post.find().populate("author", "username");
  res.json(posts);
};

export const deleteAnyPost = async (req, res) => {
  await Post.findByIdAndDelete(req.params.id);
  res.json({ message: "Post deleted by admin" });
};

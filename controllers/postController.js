import Post from "../models/Post.js";

// Show all posts
export const showAllPosts = async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("author")
      .sort({ createdAt: -1 });

    const groupedPosts = posts.reduce((groups, post) => {
      const username = post.author ? post.author.username : "public Author";
      if (!groups[username]) groups[username] = [];
      groups[username].push(post);
      return groups;
    }, {});

    res.render("posts", { user: req.session.user, groupedPosts });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error loading posts");
  }
};

// Show create form
export const showCreateForm = (req, res) => {
  res.render("newPost");
};

// Show single post
export const showSinglePost = async (req, res) => {
  try {
    console.log("➡️ /posts/:id route hit");

    const post = await Post.findById(req.params.id)
      .populate("author", "username")

    if (!post) return res.status(404).send("Post not found");

    // comments are inside post
    const comments = post.comments.sort((a, b) => b.createdAt - a.createdAt);

    res.render("post", {
      post,
      comments,
      currentUser: req.session.user || null,
    });

  } catch (err) {
    console.error("❌ Error loading post:", err);
    res.status(500).send("Server Error");
  }
};


// Create new post
export const createPost = async (req, res) => {
  try {
    await Post.create({
      title: req.body.title,
      content: req.body.content,
      author: req.session.user._id,
    });

    res.redirect("/posts");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error creating post");
  }
};

// Like or Unlike a post
export const likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: "Post not found" });

    const userId = req.session.user.id;
    post.likes = post.likes || [];
    const alreadyLiked = post.likes.includes(userId);

    if (alreadyLiked) post.likes.pull(userId);
    else post.likes.push(userId);

    await post.save();

    res.json({
      success: true,
      likesCount: post.likes.length,
      liked: !alreadyLiked,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Add a comment
export const addComment = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || text.trim() === "") {
      return res.status(400).json({ success: false, message: "Comment is empty" });
    }

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: "Post not found" });

    const newComment = {
      text: text.trim(),
      author: {
        _id: req.session.user.id,
        username: req.session.user.username,
      },
    };

    post.comments.push(newComment);
    await post.save();

    res.json({ success: true, comment: newComment });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Show edit form
export const showEditForm = async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).send("Post not found");
  if (post.author.toString() !== req.session.user._id) return res.status(403).send("Not authorized");

  res.render("editPost", { post, user: req.session.user });
};

// Update post
export const updatePost = async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).send("Post not found");
  if (post.author.toString() !== req.session.user._id) return res.status(403).send("Not authorized");

  post.title = req.body.title;
  post.content = req.body.content;
  await post.save();

  // req.flash("success", "Post updated successfully!");
res.redirect("/posts");


};

// Delete post
export const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: "Post not found" });

    // ✅ Author OR admin can delete
    if (post.author.toString() !== req.session.user.id && req.session.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    await post.deleteOne();
    await Comment.deleteMany({ postId: post._id });

    res.json({ success: true, message: "Post deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


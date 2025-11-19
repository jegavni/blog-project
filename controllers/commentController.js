import Post from "../models/Post.js";
/**
 * @desc Add a new comment to a post
 * @route POST /comments/:postId
 * @access Public (or protect with authMiddleware if needed)
 */
export const addComment = async (req, res) => {
  try {
    const { username, content } = req.body;

    if (!username || !content) {
      return res.status(400).send("Username and comment content are required.");
    }

    await Comment.create({
      postId: req.params.postId,
      username,
      content,
    });

    res.redirect(`/posts/${req.params.postId}`);
  } catch (err) {
    console.error("Error adding comment:", err);
    res.status(500).send("Error adding comment");
  }
};

// ✅ Delete Comment

export const deleteComment = async (req, res) => {
  try {
    
    const { postId, commentId } = req.params;


    if (!postId || !commentId) {
      return res.status(400).json({ success: false, message: "postId missing" });
    }

    await Post.findByIdAndUpdate(
      postId,
      { $pull: { comments: { _id: commentId } } }
    );

    res.json({ success: true, message: "Comment deleted" });
  } catch (err) {
    console.error("Delete comment error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
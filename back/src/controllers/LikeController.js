const LikeModel = require("../models/LikeModel");

class LikeController {
  static async likePost(req, res) {
  try {
    const { type } = req.body;
    const { post_id } = req.params;

    if (!post_id || !["like", "dislike"].includes(type)) {
      return res.status(400).json({ error: "Post ID and type ('like' or 'dislike') required" });
    }

    await LikeModel.likePost(req.user.id, post_id, type);
    res.json({ message: `Post ${type}d successfully` });
  } catch (err) {
    console.error("LikePost error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
}


  static async likeComment(req, res) {
    try {
      const { type } = req.body;
      const { comment_id } = req.params;

      if (!comment_id || !["like", "dislike"].includes(type)) {
        return res.status(400).json({ error: "Comment ID and type ('like' or 'dislike') required" });
      }

      await LikeModel.likeComment(req.user.id, comment_id, type);
      res.json({ message: `Comment ${type}d successfully` });
    } catch (err) {
      console.error("LikeComment error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  static async getPostLikes(req, res) {
    try {
      const { id } = req.params;
      const counts = await LikeModel.countPostLikes(id);
      res.json(counts);
    } catch (err) {
      console.error("GetPostLikes error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  static async getCommentLikes(req, res) {
    try {
      const { id } = req.params;
      const counts = await LikeModel.countCommentLikes(id);
      res.json(counts);
    } catch (err) {
      console.error("GetCommentLikes error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }
}

module.exports = LikeController;

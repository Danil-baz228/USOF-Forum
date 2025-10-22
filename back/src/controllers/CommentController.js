const CommentModel = require("../models/CommentModel");
const LikeModel = require("../models/LikeModel");
const NotificationController = require("./NotificationController");
class CommentController {
  // 📝 Створити коментар (підтримує parent_id)
  static async create(req, res) {
    try {
      const { post_id, content, parent_id = null } = req.body;

      if (!post_id || !content)
        return res.status(400).json({ error: "Post ID and content required" });

      const commentId = await CommentModel.createComment({
        post_id,
        author_id: req.user.id,
        content,
        parent_id,
      });

      res.status(201).json({ message: "Comment created", commentId });
    } catch (err) {
      console.error("CreateComment error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  // 💬 Отримати всі коментарі до поста
  static async getByPost(req, res) {
    try {
      const { post_id } = req.params;
      const comments = await CommentModel.findByPost(post_id);
      res.json(comments);
    } catch (err) {
      console.error("GetComments error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  // ✏️ Оновити коментар
  static async updateComment(req, res) {
    try {
      const commentId = req.params.id;
      const { content } = req.body;

      const comment = await CommentModel.findById(commentId);
      if (!comment) return res.status(404).json({ error: "Comment not found" });

      if (comment.author_id !== req.user.id)
        return res.status(403).json({ error: "You can only edit your own comments" });

      const success = await CommentModel.updateComment(commentId, { content });
      if (success) res.json({ message: "Comment updated successfully" });
      else res.status(400).json({ error: "Update failed" });
    } catch (err) {
      console.error("Update comment error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  // ❌ Видалити коментар (з усіма дочірніми)
  static async delete(req, res) {
    try {
      const { id } = req.params;
      const comment = await CommentModel.findById(id);
      if (!comment) return res.status(404).json({ error: "Comment not found" });

      if (req.user.role !== "admin" && comment.author_id != req.user.id)
        return res.status(403).json({ error: "Access denied" });

      await CommentModel.deleteCommentCascade(id);
      res.json({ message: "Comment and all replies deleted successfully" });
    } catch (err) {
      console.error("DeleteComment error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  static async likeComment(req, res) {
    try {
      const { id } = req.params; // id коментаря
      const { type } = req.body;

      if (!["like", "dislike"].includes(type))
        return res.status(400).json({ error: 'Type must be "like" or "dislike"' });

      await LikeModel.likeComment(req.user.id, id, type);

      // ✅ Отримуємо автора коментаря
      const comment = await CommentModel.findById(id);

      if (comment && comment.author_id !== req.user.id && type === "like") {
        await NotificationController.createNotification(
          comment.author_id,
          "comment_like",
          `${req.user.login || "Користувач"} вподобав ваш коментар: "${comment.content.slice(0, 50)}..."`,
          `/posts/${comment.post_id}`
        );
      }

      res.json({ message: `Comment ${type}d successfully` });
    } catch (err) {
      console.error("LikeComment error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  // 💔 Видалити лайк з коментаря
  static async deleteLike(req, res) {
    try {
      const { id } = req.params;
      const removed = await LikeModel.deleteCommentLike(req.user.id, id);
      if (!removed) return res.status(404).json({ error: "Like not found" });
      res.json({ message: "Like removed successfully" });
    } catch (err) {
      console.error("DeleteCommentLike error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  // 📊 Отримати кількість лайків/дизлайків
  static async getCommentLikes(req, res) {
    try {
      const { id } = req.params;
      const rows = await LikeModel.countCommentLikes(id);
      const likes = rows.find((r) => r.type === "like")?.count || 0;
      const dislikes = rows.find((r) => r.type === "dislike")?.count || 0;
      res.json({ likes, dislikes });
    } catch (err) {
      console.error("GetCommentLikes error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }
}

module.exports = CommentController;

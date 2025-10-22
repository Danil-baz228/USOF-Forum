const pool = require("../config/db");
const LikeModel = require("../models/LikeModel");
const PostModel = require("../models/PostModel");
const CommentModel = require("../models/CommentModel");
const NotificationController = require("./NotificationController");

class PostController {
  // === 📝 Створення поста ===
  static async create(req, res) {
    try {
      const { title, content } = req.body;

      let categories = [];
      const rawCategories = req.body.categories ?? req.body.category_id ?? null;

      if (rawCategories) {
        try {
          const parsed = JSON.parse(rawCategories);
          categories = Array.isArray(parsed)
            ? parsed.map(Number)
            : [Number(parsed)];
        } catch {
          categories = String(rawCategories)
            .split(",")
            .map((x) => Number(x.trim()))
            .filter((x) => !isNaN(x));
        }
      }

      if (!title || !content) {
        return res.status(400).json({ error: "Title and content are required" });
      }

      let imagePath = null;
      if (req.file) {
        imagePath = `/uploads/posts/${req.file.filename}`;
      }

      const postId = await PostModel.createPost({
        author_id: req.user.id,
        title,
        content,
        categories,
        image: imagePath,
      });

      const post = await PostModel.findById(postId);

      res.status(201).json({
        message: "Post created successfully",
        post,
      });
    } catch (err) {
      console.error("CreatePost error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  // === 📜 Отримання всіх постів (із сортуванням та фільтрами) ===
  static async getAll(req, res) {
    try {
      const {
        title = "",
        category_id,
        sort = "date", // 🧩 "likes-desc", "comments-asc", "comments-desc" и т.д.
      } = req.query;

      let categories = [];
      if (Array.isArray(category_id)) {
        categories = category_id.map(Number);
      } else if (typeof category_id === "string") {
        categories = category_id
          .split(",")
          .map((x) => Number(x.trim()))
          .filter((x) => !isNaN(x));
      } else if (!isNaN(Number(category_id))) {
        categories = [Number(category_id)];
      }

      // ✅ Передаємо sort далі в модель
      const posts = await PostModel.findAllWithFilters({ title, categories, sort });

      res.set("Cache-Control", "no-store, no-cache, must-revalidate");
      res.set("Pragma", "no-cache");

      return res.json(posts);
    } catch (err) {
      console.error("GetAllPosts error:", err);
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  // === 🔍 Отримання одного поста ===
  static async getById(req, res) {
    try {
      const { id } = req.params;

      const [rows] = await pool.query(
        `
        SELECT 
          p.*,
          u.full_name AS author,
          u.email AS author_email,
          u.avatar AS author_avatar
        FROM posts p
        JOIN users u ON u.id = p.author_id
        WHERE p.id = ?
      `,
        [id]
      );

      if (!rows.length) {
        return res.status(404).json({ error: "Post not found" });
      }

      const post = rows[0];

      const [categories] = await pool.query(
        `
        SELECT c.id, c.title 
        FROM post_categories pc
        JOIN categories c ON c.id = pc.category_id
        WHERE pc.post_id = ?
      `,
        [id]
      );

      post.categories = categories;

      res.json(post);
    } catch (err) {
      console.error("GetPostById error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  // === 🔧 Оновлення поста ===
  static async update(req, res) {
    try {
      const { id } = req.params;
      const post = await PostModel.findById(id);

      if (!post) {
        return res.status(404).json({ error: "Post not found" });
      }

      if (req.user.role !== "admin" && post.author_id != req.user.id) {
        return res.status(403).json({ error: "Access denied" });
      }

      const { title, content, status } = req.body;
      const fieldsToUpdate = {};

      if (title) fieldsToUpdate.title = title;
      if (content) fieldsToUpdate.content = content;
      if (status && ["active", "inactive"].includes(status))
        fieldsToUpdate.status = status;

      if (Object.keys(fieldsToUpdate).length === 0) {
        return res.status(400).json({ error: "No valid fields to update" });
      }

      await PostModel.updatePost(id, fieldsToUpdate);

      const updatedPost = await PostModel.findById(id);
      res.json({ message: "Post updated successfully", post: updatedPost });
    } catch (err) {
      console.error("UpdatePost error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  // === 🗑️ Видалення поста ===
  static async delete(req, res) {
    try {
      const { id } = req.params;
      const post = await PostModel.findById(id);

      if (!post) {
        return res.status(404).json({ error: "Post not found" });
      }

      if (req.user.role !== "admin" && post.author_id != req.user.id) {
        return res.status(403).json({ error: "Access denied" });
      }

      await PostModel.deletePost(id);
      res.json({ message: "Post deleted successfully" });
    } catch (err) {
      console.error("DeletePost error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  // === ❤️ Лайк поста ===
  static async likePost(req, res) {
    try {
      const { type } = req.body;
      const { post_id } = req.params;

      if (!post_id || !["like", "dislike"].includes(type)) {
        return res
          .status(400)
          .json({ error: 'Post ID and type ("like"/"dislike") required' });
      }

      await LikeModel.likePost(req.user.id, post_id, type);

      const [rows] = await pool.query(
        `SELECT author_id, title FROM posts WHERE id = ?`,
        [post_id]
      );
      const post = rows[0];

      if (post && post.author_id !== req.user.id && type === "like") {
        await NotificationController.createNotification(
          post.author_id,
          "like",
          `${req.user.login || "Користувач"} вподобав ваш пост "${post.title}"`,
          `/posts/${post_id}`
        );
      }

      res.json({ message: `Post ${type}d successfully` });
    } catch (err) {
      console.error("LikePost error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  static async deleteLike(req, res) {
    try {
      const { post_id } = req.params;

      const removed = await LikeModel.deletePostLike(req.user.id, post_id);
      if (!removed) return res.status(404).json({ error: "Like not found" });

      res.json({ message: "Like removed successfully" });
    } catch (err) {
      console.error("DeletePostLike error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  static async getPostLikes(req, res) {
    try {
      const { post_id } = req.params;
      const counts = await LikeModel.countPostLikes(post_id);
      res.json(counts);
    } catch (err) {
      console.error("GetPostLikes error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  static async createComment(req, res) {
    try {
      const { post_id } = req.params;
      const { content } = req.body;

      if (!content)
        return res.status(400).json({ error: "Content required" });

      const commentId = await CommentModel.createComment({
        post_id,
        author_id: req.user.id,
        content,
      });

      res.status(201).json({ message: "Comment created", commentId });
    } catch (err) {
      console.error("CreateComment error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  static async getCommentsForPost(req, res) {
    try {
      const { post_id } = req.params;

      const [comments] = await pool.query(
        `SELECT c.*, u.full_name AS author
         FROM comments c
         JOIN users u ON u.id = c.author_id
         WHERE c.post_id = ?`,
        [post_id]
      );

      res.json(comments);
    } catch (err) {
      console.error("GetCommentsForPost error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  static async search(req, res) {
    try {
      const { q } = req.query;
      if (!q) return res.status(400).json({ error: "Search query required" });

      const [rows] = await pool.query(
        `SELECT * FROM posts WHERE title LIKE ? OR content LIKE ?`,
        [`%${q}%`, `%${q}%`]
      );
      res.json(rows);
    } catch (err) {
      console.error("SearchPosts error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  static async getByUser(req, res) {
    try {
      const { id } = req.params;

      const [posts] = await pool.query(
        `SELECT p.*, 
          u.full_name AS author, 
          u.email AS author_email, 
          u.avatar AS author_avatar
         FROM posts p
         JOIN users u ON u.id = p.author_id
         WHERE p.author_id = ?
         ORDER BY p.created_at DESC`,
        [id]
      );

      if (!posts.length) return res.json([]);

      const postIds = posts.map((p) => p.id);
      if (postIds.length > 0) {
        const [cats] = await pool.query(
          `SELECT pc.post_id, c.id, c.title
           FROM post_categories pc
           JOIN categories c ON c.id = pc.category_id
           WHERE pc.post_id IN (${postIds.map(() => "?").join(",")})`,
          postIds
        );

        const catsMap = {};
        for (const cat of cats) {
          if (!catsMap[cat.post_id]) catsMap[cat.post_id] = [];
          catsMap[cat.post_id].push({ id: cat.id, title: cat.title });
        }

        for (const post of posts)
          post.categories = catsMap[post.id] || [];
      }

      res.json(posts);
    } catch (err) {
      console.error("GetByUser error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }
}

module.exports = PostController;

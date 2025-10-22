const pool = require("../config/db");

class PostModel {
  static async createPost({ author_id, title, content, categories = [], image = null }) {
    const [result] = await pool.query(
      `INSERT INTO posts (author_id, title, content, image) VALUES (?, ?, ?, ?)`,
      [author_id, title, content, image]
    );
    const postId = result.insertId;

    if (categories && Array.isArray(categories) && categories.length) {
      for (const catId of categories) {
        await pool.query(
          `INSERT INTO post_categories (post_id, category_id) VALUES (?, ?)`,
          [postId, catId]
        );
      }
    }

    return postId;
  }

  static async findById(id) {
    const [[post]] = await pool.query(
      `SELECT p.*, u.login as author
       FROM posts p
       JOIN users u ON p.author_id = u.id
       WHERE p.id = ?`,
      [id]
    );

    if (!post) return null;

    const [categories] = await pool.query(
      `SELECT c.id, c.title
       FROM categories c
       JOIN post_categories pc ON pc.category_id = c.id
       WHERE pc.post_id = ?`,
      [id]
    );

    post.categories = categories;
    return post;
  }

  static async findAll() {
    const [rows] = await pool.query(
      `SELECT p.*, u.login as author 
       FROM posts p 
       JOIN users u ON p.author_id = u.id
       WHERE p.status = 'active'
       ORDER BY p.created_at DESC`
    );
    return rows;
  }

  static async updatePost(id, fields) {
    const setClause = [];
    const values = [];

    for (const [key, value] of Object.entries(fields)) {
      setClause.push(`${key} = ?`);
      values.push(value);
    }

    if (setClause.length === 0) return null;

    values.push(id);

    const [result] = await pool.query(
      `UPDATE posts SET ${setClause.join(", ")} WHERE id = ?`,
      values
    );

    return result.affectedRows > 0;
  }

  static async deletePost(id) {
    const [result] = await pool.query(`DELETE FROM posts WHERE id = ?`, [id]);
    return result.affectedRows > 0;
  }

  // === 🔧 Исправленный метод фильтрации и сортировки ===
  static async findAllWithFilters({ title = '', categories = [], sort = 'date' } = {}) {
    const values = [];
    let where = "WHERE p.status = 'active'";
    let joinCategories = "";

    if (title) {
      where += " AND p.title LIKE ?";
      values.push(`%${title}%`);
    }

    if (categories.length > 0) {
      joinCategories = "JOIN post_categories pc ON pc.post_id = p.id";
      where += ` AND pc.category_id IN (${categories.map(() => '?').join(',')})`;
      values.push(...categories);
    }

    // 🧮 Правильный подсчёт лайков, дизлайков и комментариев
    let sql = `
      SELECT 
        p.*, 
        u.full_name AS author,
        u.avatar AS author_avatar,
        COALESCE(likes_table.likes_count, 0) AS likes_count,
        COALESCE(dislikes_table.dislikes_count, 0) AS dislikes_count,
        COALESCE(c.comments_count, 0) AS comments_count
      FROM posts p
      JOIN users u ON u.id = p.author_id
      ${joinCategories}
      LEFT JOIN (
        SELECT post_id, COUNT(*) AS likes_count
        FROM likes
        WHERE type = 'like'
        GROUP BY post_id
      ) likes_table ON likes_table.post_id = p.id
      LEFT JOIN (
        SELECT post_id, COUNT(*) AS dislikes_count
        FROM likes
        WHERE type = 'dislike'
        GROUP BY post_id
      ) dislikes_table ON dislikes_table.post_id = p.id
      LEFT JOIN (
        SELECT post_id, COUNT(*) AS comments_count
        FROM comments
        GROUP BY post_id
      ) c ON c.post_id = p.id
      ${where}
    `;

    // ⚙️ Сортировка
    switch (sort) {
      case "likes-desc":
        sql += " ORDER BY likes_count DESC, p.created_at DESC";
        break;
      case "likes-asc":
        sql += " ORDER BY likes_count ASC, p.created_at DESC";
        break;
      case "comments-desc":
        sql += " ORDER BY comments_count DESC, p.created_at DESC";
        break;
      case "comments-asc":
        sql += " ORDER BY comments_count ASC, p.created_at DESC";
        break;
      default:
        sql += " ORDER BY p.created_at DESC";
    }

    const [posts] = await pool.query(sql, values);

    // 🏷️ Категории
    if (posts.length) {
      const ids = posts.map(p => p.id);
      const [cats] = await pool.query(
        `SELECT pc.post_id, c.id, c.title
         FROM post_categories pc
         JOIN categories c ON c.id = pc.category_id
         WHERE pc.post_id IN (${ids.map(() => '?').join(',')})`,
        ids
      );
      const map = {};
      for (const row of cats) {
        (map[row.post_id] ??= []).push({ id: row.id, title: row.title });
      }
      for (const p of posts) p.categories = map[p.id] || [];
    }

    return posts;
  }

  static async getLikedPostsByUser(userId) {
    const [posts] = await pool.query(
      `
      SELECT 
        p.*, 
        u.full_name AS author,
        u.avatar AS author_avatar,
        (SELECT COUNT(*) FROM likes l2 WHERE l2.post_id = p.id AND l2.type = 'like') AS likes_count
      FROM likes l
      JOIN posts p ON p.id = l.post_id
      JOIN users u ON u.id = p.author_id
      WHERE l.author_id = ? AND l.type = 'like'
      ORDER BY p.created_at DESC
      `,
      [userId]
    );

    if (posts.length) {
      const ids = posts.map(p => p.id);
      const [cats] = await pool.query(
        `SELECT pc.post_id, c.id, c.title
         FROM post_categories pc
         JOIN categories c ON c.id = pc.category_id
         WHERE pc.post_id IN (${ids.map(() => '?').join(',')})`,
        ids
      );
      const map = {};
      for (const row of cats) {
        (map[row.post_id] ??= []).push({ id: row.id, title: row.title });
      }
      for (const p of posts) p.categories = map[p.id] || [];
    }

    return posts;
  }
}

module.exports = PostModel;

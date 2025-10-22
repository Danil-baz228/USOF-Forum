const pool = require("../config/db");

class LikeModel {
 
  static async likePost(authorId, postId, type) {
    const [existing] = await pool.query(
      `SELECT * FROM likes WHERE post_id = ? AND author_id = ?`,
      [postId, authorId]
    );

    if (existing.length) {
      await pool.query(
        `UPDATE likes SET type = ? WHERE post_id = ? AND author_id = ?`,
        [type, postId, authorId]
      );
    } else {
      await pool.query(
        `INSERT INTO likes (post_id, author_id, type) VALUES (?, ?, ?)`,
        [postId, authorId, type]
      );
    }
  }


  static async likeComment(authorId, commentId, type) {
    const [existing] = await pool.query(
      `SELECT * FROM likes WHERE comment_id = ? AND author_id = ?`,
      [commentId, authorId]
    );

    if (existing.length) {
      await pool.query(
        `UPDATE likes SET type = ? WHERE comment_id = ? AND author_id = ?`,
        [type, commentId, authorId]
      );
    } else {
      await pool.query(
        `INSERT INTO likes (comment_id, author_id, type) VALUES (?, ?, ?)`,
        [commentId, authorId, type]
      );
    }
  }


  static async countPostLikes(postId) {
    const [rows] = await pool.query(
      `SELECT type, COUNT(*) as count FROM likes WHERE post_id = ? GROUP BY type`,
      [postId]
    );
    return rows;
  }


  static async countCommentLikes(commentId) {
    const [rows] = await pool.query(
      `SELECT type, COUNT(*) as count FROM likes WHERE comment_id = ? GROUP BY type`,
      [commentId]
    );
    return rows;
  }


  static async deletePostLike(authorId, postId) {
    const [existing] = await pool.query(
      `SELECT id FROM likes WHERE post_id = ? AND author_id = ?`,
      [postId, authorId]
    );

    if (!existing.length) return 0;

    await pool.query(`DELETE FROM likes WHERE id = ?`, [existing[0].id]);
    return 1;
  }

 
  static async deleteCommentLike(authorId, commentId) {
    const [existing] = await pool.query(
      `SELECT id FROM likes WHERE comment_id = ? AND author_id = ?`,
      [commentId, authorId]
    );

    if (!existing.length) return 0;

    await pool.query(`DELETE FROM likes WHERE id = ?`, [existing[0].id]);
    return 1;
  }
}

module.exports = LikeModel;

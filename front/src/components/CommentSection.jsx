import { useEffect, useState } from "react";
import { useAuth } from "../lib/AuthContext";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

export default function CommentSection({ postId, limit }) {
  const { user } = useAuth();
  const { t } = useTranslation();

  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState("");
  const [replyTo, setReplyTo] = useState(null);
  const [replyText, setReplyText] = useState({});

  useEffect(() => {
    loadComments();
  }, []);

  const loadComments = async () => {
    try {
      const res = await fetch(`http://localhost:4000/api/posts/${postId}/comments`);
      const data = await res.json();

      const withLikes = await Promise.all(
        data.map(async (c) => {
          const resLikes = await fetch(`http://localhost:4000/api/comments/${c.id}/likes`);
          const likeData = await resLikes.json();
          return {
            ...c,
            likes: likeData.likes || 0,
            dislikes: likeData.dislikes || 0,
          };
        })
      );

      // === Формирование дерева вложенности ===
      const byId = {};
      withLikes.forEach((c) => (byId[c.id] = { ...c, children: [] }));
      const roots = [];
      withLikes.forEach((c) => {
        if (c.parent_id) byId[c.parent_id]?.children.push(byId[c.id]);
        else roots.push(byId[c.id]);
      });

      setComments(roots);
    } catch (err) {
      console.error(t("commentError"), err);
    }
  };

  const sendComment = async (parentId = null) => {
    const token = localStorage.getItem("accessToken");
    const content = parentId ? replyText[parentId] : text;
    if (!content?.trim()) return;

    try {
      const res = await fetch(`http://localhost:4000/api/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ post_id: postId, content, parent_id: parentId }),
      });

      if (res.ok) {
        if (parentId) {
          setReplyText((prev) => ({ ...prev, [parentId]: "" }));
          setReplyTo(null);
        } else setText("");
        loadComments();
      }
    } catch {
      console.error(t("commentError"));
    }
  };

  const deleteComment = async (id) => {
    const token = localStorage.getItem("accessToken");
    try {
      const res = await fetch(`http://localhost:4000/api/comments/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) loadComments();
    } catch {
      console.error(t("deleteError"));
    }
  };

  const saveEdit = async () => {
    if (!editText.trim()) return;
    const token = localStorage.getItem("accessToken");
    try {
      const res = await fetch(`http://localhost:4000/api/comments/${editId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content: editText }),
      });
      if (res.ok) {
        setEditId(null);
        setEditText("");
        loadComments();
      }
    } catch {
      console.error(t("editError"));
    }
  };

  const toggleLike = async (commentId, type) => {
    const token = localStorage.getItem("accessToken");
    if (!token) return;
    try {
      const res = await fetch(`http://localhost:4000/api/comments/${commentId}/like`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ type }),
      });
      if (res.ok) loadComments();
    } catch (err) {
      console.error("Like error", err);
    }
  };

  // === Рекурсивный рендер ===
  const renderComments = (items, depth = 0) =>
    items.map((c) => {
      const isAuthor = user?.id === c.author_id;
      const isAdmin = user?.role === "admin";
      const canManage = isAuthor || isAdmin;

      return (
        <motion.li
          key={c.id}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className={`rounded-xl p-3 mt-3 border border-[var(--accent-color)]/40 
          bg-[var(--dropdown-bg)]/70 shadow-[0_0_10px_var(--accent-color)]/20 
          backdrop-blur-sm transition-all duration-300 
          ${depth > 0 ? "ml-4 sm:ml-6" : ""}`}
        >
          {/* === Редактирование === */}
          {editId === c.id ? (
            <div>
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                className="w-full p-2 rounded-lg bg-[var(--dropdown-bg)] border border-[var(--accent-color)]/40 text-[var(--accent-color-light)] mb-2 focus:border-[var(--accent-color)] focus:ring-1 focus:ring-[var(--accent-color)]"
              />
              <div className="flex gap-2 flex-wrap">
                <button
                  onClick={saveEdit}
                  className="px-3 py-1 rounded-lg bg-[var(--accent-color)] text-white shadow-[0_0_8px_var(--accent-color)]"
                >
                  {t("save")}
                </button>
                <button
                  onClick={() => {
                    setEditId(null);
                    setEditText("");
                  }}
                  className="px-3 py-1 rounded-lg bg-[var(--accent-color)]/20 hover:bg-[var(--accent-color)]/40 text-[var(--accent-color-light)]"
                >
                  {t("cancel")}
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* === Верхняя часть комментария === */}
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 sm:gap-0">
                <p className="leading-relaxed break-words text-sm sm:text-base">
                  <strong className="text-[var(--accent-color)]">{c.author}</strong>
                  <span className="opacity-80">: {c.content}</span>
                </p>

                <div className="flex gap-3 mt-1 sm:mt-0 flex-wrap">
                  {user && (
                    <button
                      onClick={() => setReplyTo(c.id)}
                      className="text-[var(--accent-color)] hover:underline text-xs sm:text-sm"
                    >
                      💬 {t("reply", "Відповісти")}
                    </button>
                  )}

                  {canManage && (
                    <>
                      <button
                        onClick={() => {
                          setEditId(c.id);
                          setEditText(c.content);
                        }}
                        className="text-[var(--accent-color-light)] hover:text-[var(--accent-color)] text-xs sm:text-sm"
                      >
                         {t("edit")}
                      </button>
                      <button
                        onClick={() => deleteComment(c.id)}
                        className="text-red-400 hover:text-red-500 text-xs sm:text-sm"
                      >
                         {t("delete")}
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* === Лайки === */}
              <div className="flex items-center gap-4 mt-3 ml-1">
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{
                    scale: 1.4,
                    color: "var(--accent-color)",
                    textShadow: "0 0 10px var(--accent-color)",
                  }}
                  onClick={() => toggleLike(c.id, "like")}
                  className="flex items-center gap-1 text-[var(--accent-color)] hover:opacity-80 text-sm"
                >
                  ❤️ <span>{c.likes}</span>
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{
                    scale: 1.3,
                    color: "var(--accent-color-light)",
                    textShadow: "0 0 10px var(--accent-color-light)",
                  }}
                  onClick={() => toggleLike(c.id, "dislike")}
                  className="flex items-center gap-1 text-[var(--accent-color-light)] hover:opacity-80 text-sm"
                >
                  👎 <span>{c.dislikes}</span>
                </motion.button>
              </div>

              {/* === Поле для ответа === */}
              {replyTo === c.id && (
                <div className="flex flex-col sm:flex-row gap-2 mt-3">
                  <input
                    type="text"
                    value={replyText[c.id] || ""}
                    onChange={(e) =>
                      setReplyText((prev) => ({ ...prev, [c.id]: e.target.value }))
                    }
                    placeholder={t("writeReply", "Написати відповідь...")}
                    className="flex-1 px-3 py-2 rounded-lg bg-[var(--dropdown-bg)] border border-[var(--accent-color)]/40 text-[var(--accent-color-light)] placeholder-[var(--accent-color)]/50 focus:border-[var(--accent-color)] outline-none text-sm sm:text-base"
                  />
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => sendComment(c.id)}
                    className="px-4 py-2 rounded-lg bg-[var(--accent-color)] text-white shadow-[0_0_10px_var(--accent-color)] text-sm sm:text-base"
                  >
                    {t("send")}
                  </motion.button>
                </div>
              )}

              {/* === Дочерние комментарии === */}
              {c.children?.length > 0 && (
                <ul className="ml-4 sm:ml-6 border-l border-[var(--accent-color)]/20 pl-3 mt-2">
                  {renderComments(c.children, depth + 1)}
                </ul>
              )}
            </>
          )}
        </motion.li>
      );
    });

  const visible = limit ? comments.slice(0, limit) : comments;

  return (
    <div className="mt-6 border-t border-[var(--accent-color)]/40 pt-4 text-[var(--accent-color-light)]">
      <h4 className="text-lg sm:text-xl font-semibold text-[var(--accent-color)] mb-3">
         {t("commentsTitle", "Коментарі")}
      </h4>

      {visible.length === 0 ? (
        <p className="opacity-60 text-sm sm:text-base">{t("noComments")}</p>
      ) : (
        <ul>{renderComments(visible)}</ul>
      )}

      {limit && comments.length > limit && (
        <div className="text-right mt-2">
          <Link
            to={`/posts/${postId}`}
            className="text-[var(--accent-color)] hover:underline text-sm sm:text-base"
          >
            {t("viewAllComments", "Переглянути всі коментарі →")}
          </Link>
        </div>
      )}

      {user && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col sm:flex-row gap-2 sm:gap-3 mt-5"
        >
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t("writeComment", "Написати коментар...")}
            className="flex-1 px-4 py-2 rounded-lg bg-[var(--dropdown-bg)] border border-[var(--accent-color)]/40 
            text-[var(--accent-color-light)] placeholder-[var(--accent-color)]/50 
            focus:border-[var(--accent-color)] focus:ring-1 focus:ring-[var(--accent-color)] outline-none text-sm sm:text-base"
          />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => sendComment(null)}
            className="px-5 py-2 rounded-lg bg-[var(--accent-color)] text-white shadow-[0_0_12px_var(--accent-color)] text-sm sm:text-base"
          >
            {t("send")}
          </motion.button>
        </motion.div>
      )}
    </div>
  );
}

import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import CommentSection from "./CommentSection";

// === Утилита для путей к изображениям ===
function normalizePath(path) {
  if (!path) return "";
  if (path.startsWith("/uploads")) return path;
  return `/uploads${path}`;
}

export default function PostItem({ post }) {
  const { user: currentUser } = useAuth();
  const { t } = useTranslation();
  const [likes, setLikes] = useState({ like: 0, dislike: 0 });
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(post.title);
  const [editContent, setEditContent] = useState(post.content);
  const navigate = useNavigate();
  const token = localStorage.getItem("accessToken");

  // === Загружаем лайки ===
  useEffect(() => {
    fetchLikes();
  }, []);

  const fetchLikes = async () => {
    try {
      const res = await fetch(`http://localhost:4000/api/posts/${post.id}/like`);
      const data = await res.json();
      const like = data.find((el) => el.type === "like")?.count || 0;
      const dislike = data.find((el) => el.type === "dislike")?.count || 0;
      setLikes({ like, dislike });
    } catch (err) {
      console.error("Ошибка при загрузке лайков:", err);
    }
  };

  // === Обработка лайков ===
  const handleLike = async (type) => {
    try {
      const res = await fetch(`http://localhost:4000/api/posts/${post.id}/like`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ type }),
      });
      if (res.ok) fetchLikes();
    } catch (err) {
      console.error("Ошибка при лайке:", err);
    }
  };

  // === Удаление поста ===
  const handleDelete = async () => {
    try {
      const response = await fetch(`http://localhost:4000/api/posts/${post.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error("Ошибка при удалении поста");
      window.location.reload();
    } catch (error) {
      console.error(error.message);
    }
  };

  // === Сохранение изменений ===
  const saveEdit = async () => {
    try {
      const response = await fetch(`http://localhost:4000/api/posts/${post.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title: editTitle, content: editContent }),
      });
      if (response.ok) {
        setEditing(false);
        window.location.reload();
      }
    } catch (err) {
      console.error("Ошибка при редактировании:", err);
    }
  };

  // === Проверка прав управления ===
  const isAuthor = currentUser?.id === post.author_id;
  const isAdmin = currentUser?.role === "admin";
  const canManage = isAuthor || isAdmin;

  // === Анимации кнопок лайков ===
  const likeVariants = {
    tap: {
      scale: [1, 1.3, 1],
      color: "var(--accent-color)",
      textShadow: "0 0 10px var(--accent-color)",
      transition: { duration: 0.3 },
    },
  };
  const dislikeVariants = {
    tap: {
      scale: [1, 1.2, 1],
      color: "var(--accent-color-light)",
      textShadow: "0 0 10px var(--accent-color)",
      transition: { duration: 0.3 },
    },
  };

  // === Переход на страницу поста ===
  const handlePostClick = (e) => {
    const tag = e.target.tagName.toLowerCase();
    if (["button", "a", "svg", "path", "input", "textarea"].includes(tag)) return;
    navigate(`/posts/${post.id}`);
  };

  return (
    <motion.div
      onClick={handlePostClick}
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.4 }}
      className="bg-[var(--dropdown-bg)]/80 border border-[var(--accent-color)]/40 rounded-2xl 
      p-4 sm:p-6 shadow-[0_0_25px_var(--accent-color)] hover:shadow-[0_0_40px_var(--accent-color)] 
      transition-all duration-300 mb-6 sm:mb-8 text-[var(--accent-color-light)] cursor-pointer 
      overflow-hidden break-words"
    >
      <AnimatePresence>
        {editing ? (
          <motion.div
            key="editForm"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="space-y-3"
          >
            <input
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="input-pink w-full"
              placeholder={t("postTitle", "Заголовок поста")}
            />
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              rows={4}
              className="input-pink w-full"
              placeholder={t("postContent", "Текст поста")}
            />
            <div className="flex flex-col sm:flex-row gap-2">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={saveEdit}
                className="btn-pink flex-1"
              >
                {t("save", "Сохранить")}
              </motion.button>
              <button
                onClick={() => setEditing(false)}
                className="flex-1 bg-[var(--accent-color)]/20 hover:bg-[var(--accent-color)]/30 
                rounded-lg py-2 transition"
              >
                {t("cancel", "Отмена")}
              </button>
            </div>
          </motion.div>
        ) : (
          <>
            {/* === Заголовок поста === */}
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--accent-color)] 
            drop-shadow-[0_0_6px_var(--accent-color)] mb-3 leading-snug break-words">
              {post.title}
            </h2>

            {/* === Категории === */}
            {post.categories?.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {post.categories.map((cat) => (
                  <motion.span
                    whileHover={{
                      scale: 1.08,
                      textShadow: "0 0 8px var(--accent-color)",
                      color: "var(--accent-color-light)",
                    }}
                    key={cat.id}
                    className="px-3 py-1 text-xs sm:text-sm rounded-full 
                    bg-[var(--dropdown-bg)]/70 border border-[var(--accent-color)]/40 
                    text-[var(--accent-color-light)] transition"
                  >
                    #{cat.title}
                  </motion.span>
                ))}
              </div>
            )}

            {/* === Контент === */}
            <p className="opacity-90 mb-4 leading-relaxed text-sm sm:text-base break-words">
              {post.content}
            </p>

            {/* === Изображение поста === */}
            {post.image && (
              <motion.img
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
                src={`http://localhost:4000${normalizePath(post.image)}`}
                alt="Изображение поста"
                className="rounded-xl mt-3 border border-[var(--accent-color)]/30 
                shadow-[0_0_15px_var(--accent-color)] max-w-full h-auto object-cover"
              />
            )}
          </>
        )}
      </AnimatePresence>

      {/* === Автор и управление === */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mt-5 text-sm">
        {/* Автор */}
        <Link
          to={`/profile/${post.author_id}`}
          onClick={(e) => e.stopPropagation()}
          className="flex items-center gap-2 hover:text-[var(--accent-color)] transition"
        >
          <motion.img
            whileHover={{ scale: 1.1 }}
            src={
              post.author_avatar
                ? `http://localhost:4000${normalizePath(post.author_avatar)}`
                : "https://cdn-icons-png.flaticon.com/512/149/149071.png"
            }
            alt="Автор"
            className="w-8 h-8 rounded-full border border-[var(--accent-color)]/40 object-cover"
          />
          <span className="truncate max-w-[140px] sm:max-w-none">{post.author}</span>
        </Link>

        {/* Кнопки действий */}
        <div className="flex items-center flex-wrap gap-3 sm:gap-4">
          <motion.button
            variants={likeVariants}
            whileTap="tap"
            onClick={(e) => {
              e.stopPropagation();
              handleLike("like");
            }}
            className="flex items-center gap-1 text-[var(--accent-color)] hover:opacity-80"
          >
            ❤️ <span>{likes.like}</span>
          </motion.button>

          <motion.button
            variants={dislikeVariants}
            whileTap="tap"
            onClick={(e) => {
              e.stopPropagation();
              handleLike("dislike");
            }}
            className="flex items-center gap-1 text-[var(--accent-color-light)] hover:opacity-80"
          >
            👎 <span>{likes.dislike}</span>
          </motion.button>

          {canManage && !editing && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setEditing(true);
                }}
                className="text-[var(--accent-color-light)] hover:text-[var(--accent-color)] transition"
              >
                 {t("edit", "Изменить")}
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete();
                }}
                className="text-red-400 hover:text-red-500 transition"
              >
                 {t("delete", "Удалить")}
              </button>
            </>
          )}
        </div>
      </div>

      {/* === Комментарии === */}
      <div className="mt-5 sm:mt-6">
        <CommentSection postId={post.id} limit={3} />
      </div>
    </motion.div>
  );
}

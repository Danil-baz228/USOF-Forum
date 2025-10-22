import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Header from "../components/Header";
import CommentSection from "../components/CommentSection";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useAuth } from "../lib/AuthContext";

function normalizePath(path) {
  if (!path) return "";
  if (path.startsWith("/uploads")) return path;
  return `/uploads${path}`;
}

export default function PostPage() {
  const { id } = useParams();
  const { t } = useTranslation();
  const { user: currentUser } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [likes, setLikes] = useState({ like: 0, dislike: 0 });
  const token = localStorage.getItem("accessToken");

  useEffect(() => {
    fetchPost();
  }, [id]);

  const fetchPost = async () => {
    try {
      const res = await fetch(`http://localhost:4000/api/posts/${id}`);
      const data = await res.json();
      setPost(data);
      await fetchLikes();
    } catch (err) {
      console.error("Помилка завантаження поста:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchLikes = async () => {
    try {
      const res = await fetch(`http://localhost:4000/api/posts/${id}/like`);
      const data = await res.json();
      const like = data.find((el) => el.type === "like")?.count || 0;
      const dislike = data.find((el) => el.type === "dislike")?.count || 0;
      setLikes({ like, dislike });
    } catch (err) {
      console.error("Помилка при отриманні лайків:", err);
    }
  };

  const handleLike = async (type) => {
    if (!token) return alert("Увійдіть, щоб поставити лайк!");
    try {
      const res = await fetch(`http://localhost:4000/api/posts/${id}/like`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ type }),
      });
      if (res.ok) fetchLikes();
    } catch (err) {
      console.error("Помилка при лайку:", err);
    }
  };

  const likeVariants = {
    tap: {
      scale: [1, 1.4, 1],
      rotate: [0, -10, 10, 0],
      color: "var(--accent-color)",
      textShadow: "0 0 12px var(--accent-color)",
      transition: { duration: 0.4 },
    },
  };

  const dislikeVariants = {
    tap: {
      scale: [1, 1.3, 1],
      rotate: [0, 8, -8, 0],
      color: "var(--accent-color-light)",
      textShadow: "0 0 10px var(--accent-color)",
      transition: { duration: 0.4 },
    },
  };

  if (loading)
    return (
      <div className="text-center text-[var(--accent-color-light)] mt-20">
        {t("loading", "Завантаження...")}
      </div>
    );

  if (!post)
    return (
      <div className="text-center text-red-400 mt-20">
        {t("postNotFound", "Пост не знайдено")}
      </div>
    );

  return (
    <>
      <Header scrolled />
      <div className="min-h-screen bg-gradient-to-b from-[var(--dropdown-bg)] to-[var(--header-bg)] px-4 py-16 text-[var(--accent-color-light)] transition-colors duration-500">
        <div className="max-w-3xl mx-auto bg-[var(--dropdown-bg)]/80 backdrop-blur-lg p-8 rounded-2xl shadow-[0_0_30px_var(--accent-color)] border border-[var(--accent-color)]/30">
          {/* 🔙 Назад */}
          <div className="mb-6">
            <Link
              to="/"
              className="text-[var(--accent-color)] hover:underline text-sm"
            >
              ← {t("backToHome", "Повернутися на головну")}
            </Link>
          </div>

          {/* 🧩 Заголовок поста */}
          <h1 className="text-3xl font-bold text-[var(--accent-color)] drop-shadow-[0_0_8px_var(--accent-color)] mb-4">
            {post.title}
          </h1>

          {/* 🧩 Категорії */}
          {post.categories?.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {post.categories.map((cat) => (
                <motion.span
                  whileHover={{
                    scale: 1.1,
                    textShadow: "0 0 8px var(--accent-color)",
                    color: "var(--accent-color-light)",
                  }}
                  transition={{ duration: 0.2 }}
                  key={cat.id}
                  className="px-3 py-1 text-xs rounded-full bg-[var(--dropdown-bg)]/70 border border-[var(--accent-color)]/40 text-[var(--accent-color-light)] transition"
                >
                  #{cat.title}
                </motion.span>
              ))}
            </div>
          )}

          {/* 🧩 Контент */}
          <p className="opacity-90 mb-6 leading-relaxed whitespace-pre-wrap">
            {post.content}
          </p>

          {/* 🖼 Зображення */}
          {post.image && (
            <motion.img
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              src={`http://localhost:4000${normalizePath(post.image)}`}
              alt="Зображення поста"
              className="rounded-xl mb-6 border border-[var(--accent-color)]/30 shadow-[0_0_15px_var(--accent-color)] max-w-full"
            />
          )}

          {/* 👤 Автор + ❤️ Лайки */}
          <div className="flex justify-between items-center mt-4 mb-6 text-sm opacity-90">
            <Link
              to={`/profile/${post.author_id}`}
              className="flex items-center gap-2 hover:text-[var(--accent-color)] transition"
            >
              <motion.img
                whileHover={{ scale: 1.1 }}
                src={
                  post.author_avatar
                    ? `http://localhost:4000${normalizePath(post.author_avatar)}`
                    : "https://cdn-icons-png.flaticon.com/512/149/149071.png"
                }
                onError={(e) => {
                  console.warn("❌ Аватар не загрузился:", post.author_avatar);
                  e.target.src = "https://cdn-icons-png.flaticon.com/512/149/149071.png";
                }}
                alt="Автор"
                className="w-8 h-8 rounded-full border border-[var(--accent-color)]/40 object-cover"
              />

              <span>{post.author}</span>
            </Link>

            {/* ❤️ Лайки / дизлайки */}
            <div className="flex items-center gap-3">
              <motion.button
                variants={likeVariants}
                whileTap="tap"
                whileHover={{ scale: 1.1 }}
                onClick={() => handleLike("like")}
                className="flex items-center gap-1 text-[var(--accent-color)] hover:opacity-80"
              >
                ❤️ <span>{likes.like}</span>
              </motion.button>

              <motion.button
                variants={dislikeVariants}
                whileTap="tap"
                whileHover={{ scale: 1.1 }}
                onClick={() => handleLike("dislike")}
                className="flex items-center gap-1 text-[var(--accent-color-light)] hover:opacity-80"
              >
                👎 <span>{likes.dislike}</span>
              </motion.button>
            </div>
          </div>

          {/* 💬 Всі коментарі */}
          <CommentSection postId={id} />
        </div>
      </div>
    </>
  );
}

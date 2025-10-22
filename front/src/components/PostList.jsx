import { useEffect, useState, useRef } from "react";
import { fetchPosts } from "../lib/api";

export default function PostList() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortType, setSortType] = useState("none");
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    async function load() {
      try {
        const data = await fetchPosts();
        setPosts(data);
      } catch (err) {
        console.error("Ошибка загрузки постов:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // === Закриття меню при кліку поза ним ===
  useEffect(() => {
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // === Сортування постів ===
  const sortedPosts = [...posts].sort((a, b) => {
    switch (sortType) {
      case "likes-desc":
        return (b.likes || 0) - (a.likes || 0);
      case "likes-asc":
        return (a.likes || 0) - (b.likes || 0);
      case "comments-desc":
        return (b.comments_count || 0) - (a.comments_count || 0);
      case "comments-asc":
        return (a.comments_count || 0) - (b.comments_count || 0);
      default:
        return 0;
    }
  });

  const handleSort = (type) => {
    setSortType(type);
    setShowMenu(false);
  };

  if (loading)
    return (
      <p className="text-[var(--accent-color-light)] text-center mt-10 animate-pulse">
        Загрузка постов...
      </p>
    );

  if (!posts.length)
    return (
      <p className="text-[var(--accent-color-light)] text-center mt-10">
        Постов пока нет 😢
      </p>
    );

  return (
    <div className="flex flex-col gap-6 mt-10 px-3 sm:px-0">
      {/* === Верхня панель з кнопкою сортування === */}
      <div className="flex justify-end relative" ref={menuRef}>
        <button
          onClick={() => setShowMenu(!showMenu)}
          className="px-4 py-2 rounded-full bg-gradient-to-r from-[var(--accent-color)] to-purple-600 text-white font-semibold hover:opacity-90 shadow-[0_0_15px_var(--accent-color)] transition-all"
        >
          🔽 Сортувати
        </button>

        {showMenu && (
          <div className="absolute right-0 top-12 bg-[var(--dropdown-bg)]/90 border border-[var(--accent-color)]/40 rounded-xl shadow-[0_0_20px_var(--accent-color)] backdrop-blur-md w-60 p-2 z-50 animate-fade-in">
            <h4 className="text-[var(--accent-color)] font-semibold mb-2 px-2">
              Обрати порядок:
            </h4>
            <ul className="flex flex-col gap-1 text-[var(--accent-color-light)]">
              <li>
                <button
                  onClick={() => handleSort("likes-desc")}
                  className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-[var(--accent-color)]/20 transition-all"
                >
                  👍 Більше лайків
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleSort("likes-asc")}
                  className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-[var(--accent-color)]/20 transition-all"
                >
                  👍 Менше лайків
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleSort("comments-desc")}
                  className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-[var(--accent-color)]/20 transition-all"
                >
                  💬 Більше коментарів
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleSort("comments-asc")}
                  className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-[var(--accent-color)]/20 transition-all"
                >
                  💬 Менше коментарів
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleSort("none")}
                  className="w-full text-left px-3 py-1.5 text-gray-400 hover:bg-[var(--accent-color)]/10 transition-all"
                >
                  ❌ Без сортування
                </button>
              </li>
            </ul>
          </div>
        )}
      </div>

      {/* === Список постів === */}
      {sortedPosts.map((post) => (
        <div
          key={post.id}
          className="bg-[var(--dropdown-bg)]/80 backdrop-blur-md 
          border border-[var(--accent-color)]/40 rounded-2xl p-5 sm:p-6 
          text-[var(--accent-color-light)] shadow-[0_0_25px_var(--accent-color)] 
          hover:shadow-[0_0_35px_var(--accent-color)] transition-all duration-300"
        >
          <h3 className="text-lg sm:text-xl font-semibold text-[var(--accent-color)] drop-shadow-[0_0_6px_var(--accent-color)] mb-2 break-words">
            {post.title}
          </h3>

          <p className="text-[var(--accent-color-light)]/80 mb-4 leading-relaxed break-words">
            {post.content}
          </p>

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-sm text-[var(--accent-color-light)]/70">
            <span>👤 {post.author_login || "аноним"}</span>
            <span>
              👍 {post.likes || 0} | 💬 {post.comments_count || 0}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

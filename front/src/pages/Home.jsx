import { useEffect, useState, useRef } from "react";
import { usePostStore } from "../lib/postStore";
import PostItem from "../components/PostItem";
import CategoryList from "../components/CategoryList";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";
import { Link } from "react-router-dom";
import Header from "../components/Header";
import { useTranslation } from "react-i18next";
import LogoAnimation from "../components/LogoAnimation";

export default function Home() {
  const {
    posts,
    loading,
    fetchPosts,
    search,
    setSearch,
    categories,
    setCategoryFilter,
    setPosts,
    sortType,
    setSortType,
  } = usePostStore();

  const [scrolled, setScrolled] = useState(false);
  const [showSort, setShowSort] = useState(false);
  const { t } = useTranslation();
  const menuRef = useRef(null);

  // === Обработка скролла ===
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.5);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // === Автообновление постов ===
  useEffect(() => {
    const delay = setTimeout(() => fetchPosts(), 500);
    return () => clearTimeout(delay);
  }, [search, categories, sortType]);

  // === Закрытие меню при клике вне ===
  useEffect(() => {
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setShowSort(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const scrollToPosts = () => {
    document.getElementById("posts")?.scrollIntoView({ behavior: "smooth" });
  };

  // === Сортировка ===
  const handleSort = (type) => {
    setSortType(type);
    setShowSort(false);

    const sorted = [...posts].sort((a, b) => {
      switch (type) {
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
    setPosts(sorted);
  };

  return (
    <>
      <Header scrolled={scrolled} />

      {/* === 🦄 HERO SECTION === */}
      <section
        className="min-h-[80vh] sm:h-screen flex flex-col justify-center items-center 
        bg-gradient-to-b from-[var(--header-bg)] to-[var(--dropdown-bg)] 
        text-center text-[var(--accent-color-light)] px-5 sm:px-10 py-16 sm:py-0 
        transition-colors duration-500"
      >
        <LogoAnimation />
        <p className="text-base sm:text-lg opacity-80 max-w-[90%] sm:max-w-xl leading-relaxed mt-5">
          {t("welcome")}
        </p>

        <button
          onClick={scrollToPosts}
          className="mt-8 sm:mt-10 px-7 sm:px-8 py-3 sm:py-3 text-base sm:text-lg font-semibold rounded-full 
          bg-gradient-to-r from-[var(--accent-color)] to-purple-600 text-white 
          shadow-[0_0_15px_var(--accent-color)] hover:shadow-[0_0_25px_var(--accent-color)] 
          transition-all duration-300 hover:scale-105 active:scale-95"
        >
          {t("toPosts")}
        </button>
      </section>

      {/* === 📚 POSTS SECTION === */}
      <div
        id="posts"
        className="min-h-screen bg-gradient-to-b from-[var(--dropdown-bg)] to-[var(--header-bg)] 
        px-3 sm:px-6 py-8 sm:py-20 text-[var(--accent-color-light)] transition-colors duration-500"
      >
        <div
          className="max-w-4xl mx-auto bg-[var(--dropdown-bg)]/80 backdrop-blur-lg 
          p-4 sm:p-8 rounded-2xl shadow-[0_0_20px_var(--accent-color)] 
          border border-[var(--accent-color)]/30"
        >
          {/* === Заголовок + кнопка === */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-3 sm:gap-5 mb-6 sm:mb-8 text-center sm:text-left">
            <h1 className="text-2xl sm:text-3xl font-bold text-[var(--accent-color)] drop-shadow-[0_0_8px_var(--accent-color)]">
              {t("newPosts")}
            </h1>

            <Link
              to="/new"
              className="px-5 sm:px-6 py-2 sm:py-3 rounded-xl bg-gradient-to-r from-[var(--accent-color)] to-purple-600 
              text-white font-medium hover:scale-105 hover:shadow-[0_0_15px_var(--accent-color)] 
              transition-all duration-300 w-full sm:w-auto text-center"
            >
              {t("createPost")}
            </Link>
          </div>

          {/* === Категории === */}
          <div className="overflow-x-auto scrollbar-hide mb-4">
            <CategoryList
              selected={categories}
              onToggleCategory={(id) => {
                const next = categories.includes(id)
                  ? categories.filter((c) => c !== id)
                  : [...categories, id];
                setCategoryFilter(next);
              }}
            />
          </div>

          {/* === Поиск + Сортировка === */}
          <div className="flex items-center gap-3 mt-5 mb-6 relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("searchPlaceholder")}
              className="flex-1 p-3 rounded-lg bg-[var(--dropdown-bg)]/70 
                         border border-[var(--accent-color)]/50 text-[var(--accent-color-light)] 
                         placeholder:text-[var(--accent-color)]/50 focus:border-[var(--accent-color)] 
                         outline-none transition text-sm sm:text-base"
            />

            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setShowSort(!showSort)}
                className="px-4 py-2 rounded-lg bg-gradient-to-r 
                           from-[var(--accent-color)] to-purple-600 text-white font-semibold 
                           hover:opacity-90 shadow-[0_0_15px_var(--accent-color)] transition-all"
              >
                🔽{" "}
                {sortType === "none"
                  ? t("sort", "Сортувати")
                  : sortType.includes("likes")
                  ? `👍 ${sortType.includes("desc") ? "↓" : "↑"}`
                  : `💬 ${sortType.includes("desc") ? "↓" : "↑"}`}
              </button>

              {showSort && (
                <div className="absolute right-0 top-12 bg-[var(--dropdown-bg)]/90 border border-[var(--accent-color)]/40 
                                rounded-xl shadow-[0_0_20px_var(--accent-color)] backdrop-blur-md w-56 p-2 z-50">
                  <h4 className="text-[var(--accent-color)] font-semibold mb-2 px-2">
                    Обрати порядок:
                  </h4>
                  <ul className="flex flex-col gap-1 text-[var(--accent-color-light)] text-sm">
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
          </div>

          {/* === Список постов === */}
          {loading ? (
            <Loader />
          ) : posts.length === 0 ? (
            <EmptyState message={t("noPosts")} />
          ) : (
            <div className="flex flex-col gap-4 sm:gap-6">
              {posts.map((p) => (
                <PostItem key={p.id} post={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

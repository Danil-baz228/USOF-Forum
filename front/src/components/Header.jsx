import { Link } from "react-router-dom";
import { useAuth } from "../lib/AuthContext";
import { useEffect, useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import api from "../lib/api";
import { useTheme } from "../lib/useTheme";
import { FaPalette } from "react-icons/fa";

export default function Header({ scrolled, fixedTop = false }) {
  const { user, logout, loading } = useAuth();
  const [userData, setUserData] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  const notifRef = useRef(null);
  const themeRef = useRef(null);
  const { t, i18n } = useTranslation();
  const { theme, accent, toggleTheme, changeAccent } = useTheme();

  // === 🧑 Дані користувача ===
  useEffect(() => {
    async function fetchUserData() {
      if (user?.id) {
        try {
          const data = await api.getUserById(user.id);
          setUserData(data);
        } catch (err) {
          console.error("Помилка при отриманні користувача:", err);
        }
      }
    }
    fetchUserData();
  }, [user]);

  // === 🔔 Сповіщення ===
  useEffect(() => {
    async function fetchNotifications() {
      if (user?.id) {
        try {
          const res = await api.get("/notifications");
          setNotifications(res.data);
        } catch (err) {
          console.error("Помилка при отриманні сповіщень:", err);
        }
      }
    }
    fetchNotifications();
  }, [user]);

  // === 💬 Закриття меню при кліку поза ===
  useEffect(() => {
    function handleClickOutside(e) {
      if (notifRef.current && !notifRef.current.contains(e.target))
        setShowNotifs(false);
      if (themeRef.current && !themeRef.current.contains(e.target))
        setShowThemeMenu(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // === 📱 Відстеження мобільної ширини ===
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const toggleLang = () => {
    const next = i18n.language === "ua" ? "en" : "ua";
    i18n.changeLanguage(next);
    localStorage.setItem("lang", next);
  };

  const toggleNotifMenu = () => setShowNotifs((p) => !p);

  const markAllAsRead = async () => {
    try {
      await api.patch("/notifications/mark-all-read");
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } catch (err) {
      console.error("MarkAllAsRead error:", err);
    }
  };

  // === 📍 Позиція хедера ===
  const positionClass = isMobile
    ? "fixed top-0" // 📱 на мобілці завжди зверху
    : fixedTop || scrolled
    ? "fixed top-0"
    : "absolute bottom-0";

  const bgClass =
    scrolled || fixedTop || isMobile
      ? "bg-[var(--header-bg)]/80 backdrop-blur-md border-b border-[var(--accent-color)]/40 shadow-[0_0_20px_var(--accent-color)]"
      : "bg-transparent";

  return (
    <header
      className={`w-full z-50 transition-all duration-500 ease-in-out ${positionClass} ${bgClass}`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex justify-between items-center relative">
        {/* === ⚡ ЛОГО === */}
        <Link
          to="/"
          className="text-[var(--accent-color)] text-lg sm:text-xl font-bold tracking-wide hover:opacity-80 transition drop-shadow-[0_0_6px_var(--accent-color)]"
        >
          ⚡ USOF Forum
        </Link>

        {/* === 🖥️ Десктопне меню === */}
        {!loading && (
          <nav className="hidden md:flex items-center gap-5 text-[var(--accent-color-light)] font-medium relative">
            {!user ? (
              <>
                <Link to="/login" className="hover:text-[var(--accent-color)] transition">
                  {t("login")}
                </Link>
                <Link to="/register" className="hover:text-[var(--accent-color)] transition">
                  {t("register")}
                </Link>
              </>
            ) : (
              <>
                {userData && (
                  <Link
                    to={`/profile/${user.id}`}
                    className="px-3 py-1 rounded-full bg-[var(--accent-color)]/20 border border-[var(--accent-color)]/30 hover:bg-[var(--accent-color)]/30 transition"
                  >
                    👤 {userData.full_name || userData.login}
                  </Link>
                )}

                <Link
                  to="/new"
                  className="px-4 py-1 rounded-xl bg-gradient-to-r from-[var(--accent-color)] to-purple-600 text-white hover:scale-105 shadow-[0_0_10px_var(--accent-color)] transition"
                >
                  {t("createPost")}
                </Link>

                {/* 🔔 Сповіщення */}
                <div ref={notifRef} className="relative">
                  <button
                    onClick={toggleNotifMenu}
                    className="relative text-2xl hover:text-[var(--accent-color)] transition"
                  >
                    🔔
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-2 bg-[var(--accent-color)] text-xs font-bold px-1.5 py-0.5 rounded-full text-white">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {showNotifs && (
                    <div className="absolute right-0 mt-3 w-80 bg-[var(--dropdown-bg)] border border-[var(--accent-color)]/40 rounded-xl shadow-lg z-50 overflow-hidden animate-fadeIn">
                      <div className="flex justify-between items-center px-4 py-2 border-b border-[var(--accent-color)]/40">
                        <span className="text-[var(--accent-color)] font-semibold">
                          {t("notifications")}
                        </span>
                        {unreadCount > 0 && (
                          <button
                            onClick={markAllAsRead}
                            className="text-xs text-[var(--accent-color-light)] hover:text-[var(--accent-color)]"
                          >
                            {t("markAllRead")}
                          </button>
                        )}
                      </div>
                      {notifications.length === 0 ? (
                        <p className="text-center text-[var(--accent-color-light)] py-4">
                          {t("noNotifications")}
                        </p>
                      ) : (
                        <ul className="max-h-80 overflow-y-auto">
                          {notifications.map((n) => (
                            <li
                              key={n.id}
                              className={`px-4 py-3 border-b border-[var(--accent-color)]/30 hover:bg-[var(--accent-color)]/10 transition ${
                                !n.is_read ? "bg-[var(--accent-color)]/5" : ""
                              }`}
                            >
                              <Link
                                to={n.link || "#"}
                                onClick={() => setShowNotifs(false)}
                                className="block text-[var(--accent-color-light)] hover:text-white"
                              >
                                {n.message}
                              </Link>
                              <p className="text-xs text-[var(--accent-color)] mt-1">
                                {new Date(n.created_at).toLocaleString(
                                  i18n.language === "ua" ? "uk-UA" : "en-US"
                                )}
                              </p>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>

                <Link
                  to="/direct"
                  className="relative text-2xl hover:text-[var(--accent-color)] transition"
                  title="Direct"
                >
                  💬
                </Link>

                <button onClick={logout} className="hover:text-red-400 transition">
                  {t("logout")}
                </button>
              </>
            )}

            {/* ⚙️ Тема + 🌐 Мова */}
            <div className="flex items-center gap-3" ref={themeRef}>
              <button
                onClick={() => setShowThemeMenu((p) => !p)}
                className="text-xl hover:text-[var(--accent-color)] transition"
                title="Theme settings"
              >
                <FaPalette />
              </button>
              {showThemeMenu && (
                <div
                  className="absolute right-0 top-full mt-3 
                  bg-[var(--dropdown-bg)]/95 border border-[var(--accent-color)]/40 
                  rounded-2xl shadow-[0_0_25px_var(--accent-color)] p-4 w-60 backdrop-blur-md animate-fadeIn 
                  z-[9999] translate-y-0"
                  style={{ transform: "translateY(10px)" }}
                >
                  <p className="text-sm font-semibold mb-2 text-[var(--accent-color-light)]">
                    {t("accentColor", "Акцентний колір")}
                  </p>
                  <div className="flex gap-3 justify-between items-center mb-3">
                    {["pink", "blue", "purple", "green", "orange"].map((c) => (
                      <button
                        key={c}
                        onClick={() => changeAccent(c)}
                        className={`w-7 h-7 rounded-full border-2 transition-transform ${
                          accent === c
                            ? "border-white scale-110"
                            : "border-transparent hover:scale-105"
                        }`}
                        style={{ backgroundColor: `var(--${c}-color, ${c})` }}
                      />
                    ))}
                    <label
                      className="w-7 h-7 rounded-full border-2 border-[var(--accent-color)] flex items-center justify-center cursor-pointer hover:scale-105 transition-transform"
                      title="Custom color"
                    >
                      <input
                        type="color"
                        className="absolute opacity-0 w-7 h-7 cursor-pointer"
                        onChange={(e) => {
                          const color = e.target.value;
                          changeAccent(color);
                          localStorage.setItem("customAccent", color);
                        }}
                      />
                      🎨
                    </label>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-[var(--accent-color-light)]">
                      {theme === "dark" ? t("darkTheme") : t("lightTheme")}
                    </span>
                    <button
                      onClick={toggleTheme}
                      className="px-3 py-1 rounded-lg border border-[var(--accent-color)]/30 hover:bg-[var(--accent-color)]/20 transition text-lg"
                    >
                      {theme === "dark" ? "🌙" : "☀️"}
                    </button>
                  </div>
                </div>
              )}
              <button
                onClick={toggleLang}
                className="px-3 py-1 rounded-full border border-[var(--accent-color)]/30 hover:bg-[var(--accent-color)]/20 transition text-lg"
              >
                {i18n.language === "ua" ? "🇬🇧" : "🇺🇦"}
              </button>
            </div>
          </nav>
        )}

        {/* === 📱 Мобільне меню (бургер) === */}
        {!loading && (
          <div className="md:hidden flex items-center gap-3">
            <button
              onClick={() => setMobileOpen((p) => !p)}
              className="text-2xl text-[var(--accent-color)] focus:outline-none"
            >
              {mobileOpen ? "✖️" : "☰"}
            </button>
          </div>
        )}
      </div>

      {/* === 📱 Меню, що випадає === */}
      {mobileOpen && (
        <div className="md:hidden flex flex-col items-center gap-4 py-5 bg-[var(--dropdown-bg)]/95 backdrop-blur-xl border-t border-[var(--accent-color)]/30 text-[var(--accent-color-light)] animate-fadeIn">
          {!user ? (
            <>
              <Link to="/login" onClick={() => setMobileOpen(false)} className="hover:text-[var(--accent-color)] transition">{t("login")}</Link>
              <Link to="/register" onClick={() => setMobileOpen(false)} className="hover:text-[var(--accent-color)] transition">{t("register")}</Link>
            </>
          ) : (
            <>
              <Link to={`/profile/${user.id}`} onClick={() => setMobileOpen(false)} className="text-[var(--accent-color)] font-semibold">
                👤 {userData?.full_name || userData?.login}
              </Link>
              <Link to="/new" onClick={() => setMobileOpen(false)} className="px-4 py-2 rounded-lg bg-gradient-to-r from-[var(--accent-color)] to-purple-600 text-white shadow-md">
                {t("createPost")}
              </Link>
              <Link to="/direct" onClick={() => setMobileOpen(false)} className="text-xl">
                💬 Direct
              </Link>
              <button onClick={() => { logout(); setMobileOpen(false); }} className="text-red-400">{t("logout")}</button>
            </>
          )}
          <div className="flex gap-3 mt-2">
            <button onClick={toggleLang} className="text-lg">{i18n.language === "ua" ? "🇬🇧" : "🇺🇦"}</button>
            <button onClick={toggleTheme} className="text-lg">{theme === "dark" ? "🌙" : "☀️"}</button>
          </div>
        </div>
      )}
    </header>
  );
}

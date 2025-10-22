import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../lib/AuthContext";
import { useTranslation } from "react-i18next";

export default function Login() {
  const [form, setForm] = useState({ login: "", password: "" });
  const [error, setError] = useState(null);
  const { login: loginUser, loading } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  // 🧩 для відновлення пароля
  const [showReset, setShowReset] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [resetPreview, setResetPreview] = useState(null);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      await loginUser(form);
      navigate("/");
    } catch {
      setError(t("loginError", "Невірний логін або пароль"));
    }
  };

  const handlePasswordReset = async () => {
    if (!resetEmail.trim()) return alert(t("enterEmail", "Введіть пошту"));
    try {
      setSending(true);
      const res = await fetch("http://localhost:4000/api/auth/password-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resetEmail }),
      });

      if (!res.ok) throw new Error("Error");
      const data = await res.json();

      alert(t("resetSent", "Лист для відновлення пароля надіслано"));
      if (data.preview) setResetPreview(data.preview);
    } catch {
      alert(t("resetError", "Помилка при відправленні листа"));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)] text-[var(--accent-color-light)] transition-colors duration-300">
      <div className="auth-box p-10 rounded-2xl bg-[var(--dropdown-bg)]/90 border border-[var(--accent-color)]/40 shadow-[0_0_25px_var(--accent-color)] backdrop-blur-md transition-all w-full max-w-md">
        <h2 className="text-3xl font-bold text-center text-[var(--accent-color)] mb-6 drop-shadow-[0_0_6px_var(--accent-color)]">
          {t("loginTitle", "Вхід")}
        </h2>

        <form onSubmit={onSubmit}>
          <input
            className="input-pink w-full"
            name="login"
            placeholder={t("loginPlaceholder", "Логін або пошта")}
            onChange={onChange}
          />
          <input
            className="input-pink w-full"
            type="password"
            name="password"
            placeholder={t("passwordPlaceholder", "Пароль")}
            onChange={onChange}
          />

          {error && (
            <p className="text-[var(--accent-color)] text-sm mt-2 text-center">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-pink mt-6 w-full bg-[var(--accent-color)] text-white hover:brightness-110 shadow-[0_0_15px_var(--accent-color)] transition-all rounded-lg py-2 font-semibold"
          >
            {loading ? t("loggingIn", "Вхід...") : t("loginButton", "Увійти")}
          </button>
        </form>

        <div className="text-center mt-5">
          <button
            onClick={() => setShowReset(true)}
            className="text-[var(--accent-color)] hover:underline text-sm"
          >
            {t("forgotPassword", "Забули пароль?")}
          </button>
        </div>

        <p className="text-[var(--accent-color-light)] text-center mt-6">
          {t("noAccount", "Немає акаунта?")}{" "}
          <Link
            to="/register"
            className="text-[var(--accent-color)] hover:opacity-80 underline"
          >
            {t("registerHere", "Зареєструватися")}
          </Link>
        </p>
      </div>

      {/* === 🔑 Модальне вікно для відновлення пароля === */}
      {showReset && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="auth-box p-8 rounded-2xl bg-[var(--dropdown-bg)]/90 border border-[var(--accent-color)]/40 shadow-[0_0_25px_var(--accent-color)] relative w-full max-w-md">
            <button
              onClick={() => setShowReset(false)}
              className="absolute top-3 right-3 text-[var(--accent-color)] hover:text-white text-2xl"
            >
              ✖
            </button>

            <h2 className="text-2xl text-center font-bold text-[var(--accent-color)] mb-4">
              {t("resetPassword", "Відновлення пароля")}
            </h2>

            <input
              type="email"
              className="input-pink w-full"
              placeholder={t("enterEmail", "Введіть e-mail")}
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
            />

            <button
              onClick={handlePasswordReset}
              disabled={sending}
              className="btn-pink mt-5 w-full bg-[var(--accent-color)] text-white hover:brightness-110 shadow-[0_0_15px_var(--accent-color)] transition-all rounded-lg py-2 font-semibold disabled:opacity-60"
            >
              {sending ? t("sending", "Надсилання...") : t("send", "Надіслати")}
            </button>

            {resetPreview && (
              <p className="text-sm text-[var(--accent-color-light)] mt-3 text-center">
                🔗{" "}
                <a
                  href={resetPreview}
                  target="_blank"
                  rel="noreferrer"
                  className="underline hover:text-[var(--accent-color)]"
                >
                  {t("openEmail", "Відкрити лист")}
                </a>
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../lib/AuthContext";
import { useTranslation } from "react-i18next";

export default function Register() {
  const [form, setForm] = useState({
    login: "",
    email: "",
    password: "",
    full_name: "",
  });
  const [error, setError] = useState(null);
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(form);
      navigate("/login");
    } catch {
      setError(t("registerError"));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)] text-[var(--accent-color-light)] transition-colors duration-300">
      <div className="auth-box p-10 rounded-2xl bg-[var(--dropdown-bg)]/90 border border-[var(--accent-color)]/40 shadow-[0_0_25px_var(--accent-color)] backdrop-blur-md transition-all">
        <h2 className="text-3xl font-bold text-center text-[var(--accent-color)] mb-6 drop-shadow-[0_0_6px_var(--accent-color)]">
          {t("registerTitle")}
        </h2>

        <form onSubmit={onSubmit}>
          <input
            className="input-pink w-full"
            name="full_name"
            placeholder={t("fullNamePlaceholder")}
            onChange={onChange}
          />
          <input
            className="input-pink w-full"
            name="login"
            placeholder={t("loginPlaceholder")}
            onChange={onChange}
          />
          <input
            className="input-pink w-full"
            type="email"
            name="email"
            placeholder={t("emailPlaceholder")}
            onChange={onChange}
          />
          <input
            className="input-pink w-full"
            type="password"
            name="password"
            placeholder={t("passwordPlaceholder")}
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
            {loading ? t("creating") : t("registerButton")}
          </button>
        </form>

        <p className="text-[var(--accent-color-light)] text-center mt-6">
          {t("haveAccount")}{" "}
          <Link
            to="/login"
            className="text-[var(--accent-color)] hover:opacity-80 underline"
          >
            {t("loginHere")}
          </Link>
        </p>
      </div>
    </div>
  );
}

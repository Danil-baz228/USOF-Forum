import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../lib/api";
import { useTranslation } from "react-i18next";

export default function ResetPassword() {
  const { token } = useParams();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleReset = async (e) => {
    e.preventDefault();
    if (password !== confirm) {
      setMessage(t("passwordMismatch"));
      return;
    }

    try {
      await api.post(`/auth/password-reset/${token}`, { newPassword: password });
      setMessage(t("passwordSuccess"));
      setTimeout(() => navigate("/login"), 2000);
    } catch {
      setMessage(t("passwordError"));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)] text-[var(--accent-color-light)]">
      <form
        onSubmit={handleReset}
        className="w-full max-w-md bg-[var(--dropdown-bg)]/90 backdrop-blur-lg border border-[var(--accent-color)]/40 rounded-2xl p-8 shadow-[0_0_25px_var(--accent-color)]"
      >
        <h1 className="text-2xl font-bold text-center text-[var(--accent-color)] mb-6 drop-shadow-[0_0_6px_var(--accent-color)]">
          {t("resetTitle")}
        </h1>

        <input
          type="password"
          placeholder={t("newPassword")}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="input-pink mb-4 w-full"
          required
        />
        <input
          type="password"
          placeholder={t("confirmPassword")}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className="input-pink mb-6 w-full"
          required
        />

        <button
          type="submit"
          className="btn-pink w-full bg-[var(--accent-color)] text-white hover:brightness-110 shadow-[0_0_15px_var(--accent-color)] rounded-lg py-2 font-semibold"
        >
          {t("resetButton")}
        </button>

        {message && (
          <p className="text-center mt-5 text-[var(--accent-color-light)]">
            {message}
          </p>
        )}
      </form>
    </div>
  );
}

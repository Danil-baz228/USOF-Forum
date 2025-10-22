// lib/useTheme.js
import { useEffect, useState } from "react";

export function useTheme() {
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "dark");
  const [accent, setAccent] = useState(localStorage.getItem("accent") || "pink");
  const [customAccent, setCustomAccent] = useState(localStorage.getItem("customAccent") || null);

  useEffect(() => {
    // Встановлення теми (dark / light)
    document.documentElement.setAttribute("data-theme", theme);

    // Визначення головного кольору (якщо вибрано кастомний — використовуємо його)
    const main = getAccentColor(accent, customAccent);

    // Основний акцент
    document.documentElement.style.setProperty("--accent-color", main);

    // Світліший відтінок для тіней / текстів
    document.documentElement.style.setProperty("--accent-color-light", adjustColor(main, 40));

    // Збереження налаштувань
    localStorage.setItem("theme", theme);
    localStorage.setItem("accent", accent);
    if (customAccent) localStorage.setItem("customAccent", customAccent);
    else localStorage.removeItem("customAccent");
  }, [theme, accent, customAccent]);

  const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");

  // Змінює стандартний або власний колір
  const changeAccent = (color) => {
    if (color.startsWith("#")) {
      setAccent("custom");
      setCustomAccent(color);
    } else {
      setAccent(color);
      setCustomAccent(null);
    }
  };

  return { theme, accent, customAccent, toggleTheme, changeAccent };
}

// === Основна таблиця кольорів ===
function getAccentColor(color, customAccent) {
  const colors = {
    pink: "#ff2b80",
    blue: "#4fd1ff",
    purple: "#a855f7",
    green: "#10b981",
    orange: "#fb923c",
  };
  return colors[color] || customAccent || colors.pink;
}

// === Робимо світліший колір для тіней і тексту ===
function adjustColor(hex, percent) {
  try {
    let num = parseInt(hex.slice(1), 16);
    let amt = Math.round(2.55 * percent);
    let R = (num >> 16) + amt;
    let G = ((num >> 8) & 0x00ff) + amt;
    let B = (num & 0x0000ff) + amt;

    return (
      "#" +
      (
        0x1000000 +
        (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
        (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
        (B < 255 ? (B < 1 ? 0 : B) : 255)
      )
        .toString(16)
        .slice(1)
    );
  } catch {
    return hex;
  }
}

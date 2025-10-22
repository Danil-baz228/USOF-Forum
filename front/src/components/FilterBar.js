import { useEffect, useState } from "react";
import api from "../lib/api";

export default function FilterBar({ onFilterChange }) {
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState(null);

  useEffect(() => {
    async function fetchCategories() {
      try {
        const res = await api.get("/categories");
        setCategories(res.data);
      } catch (err) {
        console.error("Ошибка при получении категорий", err);
      }
    }
    fetchCategories();
  }, []);

  // Обработка изменений
  useEffect(() => {
    onFilterChange({ categoryId: activeCategory, search });
  }, [activeCategory, search, onFilterChange]);

  return (
    <div className="flex flex-col gap-4 mb-6">
      {/* Поисковая строка */}
      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Поиск по заголовку..."
        className="w-full px-4 py-2 rounded bg-white/10 text-white border border-white/20 placeholder-white/50"
      />

      {/* Список категорий */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setActiveCategory(null)}
          className={`px-3 py-1 rounded-full text-sm border ${
            activeCategory === null
              ? "bg-cyan-600 text-white"
              : "bg-transparent text-cyan-300 border-cyan-300"
          }`}
        >
          Все категории
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-3 py-1 rounded-full text-sm border ${
              activeCategory === cat.id
                ? "bg-cyan-600 text-white"
                : "bg-transparent text-cyan-300 border-cyan-300"
            }`}
          >
            {cat.title}
          </button>
        ))}
      </div>
    </div>
  );
}

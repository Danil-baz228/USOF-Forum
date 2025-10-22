import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import api from "../lib/api";
import { usePostStore } from "../lib/postStore";
import { useAuth } from "../lib/AuthContext";

export default function CategoryList() {
  const [categories, setCategories] = useState([]);
  const [selected, setSelected] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [form, setForm] = useState({ title: "", description: "" });
  const { setCategoryFilter } = usePostStore();
  const { user } = useAuth();

  useEffect(() => {
    fetchCategories();
  }, []);

  async function fetchCategories() {
    const res = await api.get("/categories");
    setCategories(res.data);
  }

  const toggleCategory = (id) => {
    const updated = selected.includes(id)
      ? selected.filter((cid) => cid !== id)
      : [...selected, id];
    setSelected(updated);
    setCategoryFilter(updated);
  };

  const openModal = (category = null) => {
    setEditingCategory(category);
    setForm(
      category
        ? { title: category.title, description: category.description || "" }
        : { title: "", description: "" }
    );
    setShowModal(true);
  };

  const saveCategory = async () => {
    if (editingCategory)
      await api.patch(`/categories/${editingCategory.id}`, form);
    else await api.post("/categories", form);
    setShowModal(false);
    await fetchCategories();
  };

  const deleteCategory = async (id) => {
    if (!window.confirm("Видалити цю категорію?")) return;
    await api.delete(`/categories/${id}`);
    await fetchCategories();
  };

  return (
    <div className="flex flex-col gap-4 mb-6">
      <div className="flex justify-between items-center">
        <div className="flex gap-2 flex-wrap">
          {categories.map((cat) => (
            <div key={cat.id} className="relative group">
              <button
                onClick={() => toggleCategory(cat.id)}
                className={`px-4 py-1.5 rounded-full border text-sm font-medium transition-all duration-300 flex items-center gap-2 ${
                  selected.includes(cat.id)
                    ? "bg-gradient-to-r from-[var(--accent-color)] to-purple-600 text-white border-[var(--accent-color)] shadow-[0_0_15px_var(--accent-color)] hover:scale-105"
                    : "bg-[var(--dropdown-bg)]/70 text-[var(--accent-color-light)] border-[var(--accent-color)]/40 hover:border-[var(--accent-color)] hover:text-[var(--accent-color)] hover:shadow-[0_0_10px_var(--accent-color)]"
                }`}
              >
                #{cat.title}
                {user?.role === "admin" && (
                  <span className="flex opacity-0 group-hover:opacity-100 transition-opacity duration-200 ml-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openModal(cat);
                      }}
                      className="text-[12px] px-1 hover:scale-110 transition-transform text-yellow-400"
                      title="Редагувати"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteCategory(cat.id);
                      }}
                      className="text-[12px] px-1 hover:scale-110 transition-transform text-red-400"
                      title="Видалити"
                    >
                      🗑️
                    </button>
                  </span>
                )}
              </button>
            </div>
          ))}
        </div>

        {user?.role === "admin" && (
          <button
            onClick={() => openModal()}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[var(--accent-color)] to-purple-600 text-white font-semibold hover:opacity-90 shadow-[0_0_15px_var(--accent-color)] transition-all"
          >
            <span className="text-lg font-bold">+</span> Додати
          </button>
        )}
      </div>

      {/* === Модальне вікно через портал === */}
      {showModal &&
        createPortal(
          <div className="fixed inset-0 z-[9999] bg-black/60 flex justify-center items-center">
            <div className="bg-[var(--dropdown-bg)]/90 border border-[var(--accent-color)]/40 rounded-2xl p-6 w-[420px] shadow-[0_0_25px_var(--accent-color)] backdrop-blur-md">
              <h2 className="text-lg font-semibold text-[var(--accent-color)] mb-3">
                {editingCategory ? "Редагувати категорію" : "Нова категорія"}
              </h2>

              <input
                type="text"
                placeholder="Назва категорії"
                value={form.title}
                onChange={(e) =>
                  setForm({ ...form, title: e.target.value })
                }
                className="w-full mb-3 px-3 py-2 rounded-lg bg-black/20 border border-[var(--accent-color)]/30 text-white focus:border-[var(--accent-color)] outline-none"
              />
              <textarea
                placeholder="Опис (необов’язково)"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className="w-full mb-4 px-3 py-2 rounded-lg bg-black/20 border border-[var(--accent-color)]/30 text-white focus:border-[var(--accent-color)] outline-none resize-none"
                rows="3"
              />

              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-lg bg-gray-600/50 hover:bg-gray-500 text-white transition-all"
                >
                  Скасувати
                </button>
                <button
                  onClick={saveCategory}
                  className="px-4 py-2 rounded-lg bg-gradient-to-r from-[var(--accent-color)] to-purple-600 hover:opacity-90 text-white font-semibold"
                >
                  Зберегти
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

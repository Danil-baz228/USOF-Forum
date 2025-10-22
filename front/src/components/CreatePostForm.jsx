import { useState, useEffect } from "react";
import api from "../lib/api";
import { useTranslation } from "react-i18next";

export default function CreatePostForm() {
  const { t } = useTranslation();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");

  useEffect(() => {
    async function fetchCategories() {
      try {
        const res = await api.get("/categories");
        setCategories(res.data);
      } catch {
        console.error("Category load error");
      }
    }
    fetchCategories();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("title", title);
    formData.append("content", content);
    if (image) formData.append("image", image);
    if (selectedCategory) formData.append("category_id", selectedCategory);

    try {
      await api.post("/posts", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert(t("postSuccess"));
      setTitle("");
      setContent("");
      setImage(null);
      setSelectedCategory("");
    } catch {
      alert(t("postError"));
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-lg mx-auto mt-40 p-8 rounded-2xl bg-[var(--dropdown-bg)]/90 backdrop-blur-md text-[var(--accent-color-light)] border border-[var(--accent-color)]/40 shadow-[0_0_25px_var(--accent-color)] space-y-4 transition-all"
    >
      <h2 className="text-2xl font-bold text-center text-[var(--accent-color)]">
        {t("createPostTitle")}
      </h2>

      <input
        type="text"
        placeholder={t("titlePlaceholder")}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
        className="input-pink w-full"
      />

      <textarea
        placeholder={t("contentPlaceholder")}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        required
        rows={5}
        className="input-pink w-full"
      />

      <select
        value={selectedCategory}
        onChange={(e) => setSelectedCategory(e.target.value)}
        required
        className="input-pink w-full"
      >
        <option value="">{t("chooseCategory")}</option>
        {categories.map((cat) => (
          <option key={cat.id} value={cat.id}>
            {cat.title}
          </option>
        ))}
      </select>

      <input
        type="file"
        onChange={(e) => setImage(e.target.files[0])}
        className="w-full text-sm text-[var(--accent-color-light)] file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:font-semibold file:bg-[var(--accent-color)] file:text-white hover:file:brightness-110 transition"
      />

      <button
        type="submit"
        className="w-full py-2 rounded-lg bg-[var(--accent-color)] text-white font-semibold hover:brightness-110 shadow-[0_0_15px_var(--accent-color)] transition-all"
      >
        {t("publish")}
      </button>
    </form>
  );
}

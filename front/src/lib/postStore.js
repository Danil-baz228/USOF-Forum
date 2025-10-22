import { create } from "zustand";
import api from "./api";

export const usePostStore = create((set, get) => ({
  posts: [],
  loading: false,
  search: "",
  categories: [],
  sortType: "none", // 🔽 поточний тип сортування

  // === 🔍 Пошук ===
  setSearch(search) {
    set({ search });
    get().fetchPosts();
  },

  // === 🏷️ Фільтр категорій ===
  setCategoryFilter(categories) {
    set({ categories });
    get().fetchPosts();
  },

  // === 🧩 Зміна типу сортування ===
  setSortType(type) {
    set({ sortType: type });
    get().fetchPosts();
  },

  // === 🗂️ Пряме встановлення постів (локальна зміна без запиту) ===
  setPosts(posts) {
    set({ posts });
  },

  // === 🚀 Завантаження постів з API ===
  async fetchPosts() {
    set({ loading: true });
    const { search, categories, sortType } = get();

    try {
      const { data } = await api.get("/posts", {
        params: {
          ...(search ? { title: search } : {}),
          ...(categories.length ? { category_id: categories.join(",") } : {}),
          ...(sortType && sortType !== "none" ? { sort: sortType } : {}),
          _: Date.now(), // кеш-бастінг
        },
      });

      let sortedData = [...data];

      // 🔽 Якщо бекенд не підтримує сортування — робимо на фронті
      if (sortType && sortType !== "none") {
        sortedData.sort((a, b) => {
          switch (sortType) {
            case "likes-desc":
              return (b.likes_count || 0) - (a.likes_count || 0);
            case "likes-asc":
              return (a.likes_count || 0) - (b.likes_count || 0);
            case "comments-desc":
              return (b.comments_count || 0) - (a.comments_count || 0);
            case "comments-asc":
              return (a.comments_count || 0) - (b.comments_count || 0);
            default:
              return 0;
          }
        });
      }

      set({ posts: sortedData });
    } catch (e) {
      console.error("Fetch posts error:", e);
    } finally {
      set({ loading: false });
    }
  },

  // === ✍️ Створення поста ===
  async createPost(postData) {
    set({ loading: true });
    try {
      const { data } = await api.post("/posts", postData);
      set((state) => ({ posts: [data.post, ...state.posts] }));
      return data.post;
    } catch (e) {
      throw e?.response?.data?.error || "Помилка при створенні поста";
    } finally {
      set({ loading: false });
    }
  },
}));

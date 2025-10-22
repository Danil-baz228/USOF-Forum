import { useEffect, useState, useRef } from "react";
import { useAuth } from "../lib/AuthContext";
import { io } from "socket.io-client";
import api from "../lib/api";

export default function DirectChat() {
  const { user } = useAuth();
  const [chats, setChats] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [file, setFile] = useState(null);
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [showStickers, setShowStickers] = useState(false);
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const stickerRef = useRef(null);

  const stickers = [
    "https://media4.giphy.com/media/3oKIPnyeAQ97VB0p0I/giphy.webp",
    "https://stickersbits.com/cdn/shop/products/BOB_ESPONJA_-_12.png?v=1705115631",
    "https://media.tenor.com/jB2c-s9FyV8AAAAm/kegelanton-daumen-hoch.webp",
    "https://media.tenor.com/bvXwJ4I19ZQAAAAm/cat-cat-meme.webp",
    "https://media.tenor.com/Lf5eJ4biz0UAAAAm/chill-guy.webp",
    "https://media.tenor.com/dDwJMfyYsKsAAAAm/cute.webp",
    "https://media.tenor.com/AHAi9SFQE9cAAAAm/quby-yeah.webp",
    "https://media.tenor.com/ZKDKcI-tQ_YAAAAm/happy-taps.webp",
    "https://media.tenor.com/nd4u-hFPRqUAAAAm/cute.webp",
    "https://media.tenor.com/rK87bUaehNkAAAAm/mocha-and-milk-madebychie.webp",
    "https://media.tenor.com/Q_vC16cDYPcAAAAm/test.webp",
    "https://media.tenor.com/n3qkDYO5jbMAAAAm/doge.webp",
  ];

  if (user === undefined) return null;

  const getAvatarUrl = (avatar) => {
    if (!avatar) return "https://cdn-icons-png.flaticon.com/512/149/149071.png";
    if (avatar.startsWith("http")) return avatar;
    return `http://localhost:4000${avatar}`;
  };

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => (document.body.style.overflow = "auto");
  }, []);

  useEffect(() => {
    if (!user) return;
    socketRef.current = io("http://localhost:4000");
    socketRef.current.emit("join", user.id);

    socketRef.current.on("private_message", (msg) => {
      if (selectedUser && (msg.sender_id === selectedUser.id || msg.sender_id === user.id)) {
        setMessages((prev) => [...prev, msg]);
      }
    });

    return () => socketRef.current.disconnect();
  }, [user, selectedUser]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const res = await api.get("/messages/chats");
        setChats(res.data);
      } catch (err) {
        console.error("Помилка при завантаженні чатів:", err);
      }
    })();
  }, [user]);

  async function loadConversation(u) {
    setSelectedUser(u);
    setMessages([]);
    try {
      const res = await api.get(`/messages/conversation/${u.id}`);
      setMessages(res.data);
      await api.patch(`/messages/read/${u.id}`);
    } catch (err) {
      console.error("Помилка при завантаженні історії:", err);
    }
  }

  async function handleSearch(value) {
    setSearch(value);
    if (value.trim() === "") return setSearchResults([]);
    try {
      const res = await api.get(`/messages/search?q=${encodeURIComponent(value)}`);
      setSearchResults(res.data);
    } catch (err) {
      console.error("Search error:", err);
    }
  }

  const sendMessage = async (e) => {
    e.preventDefault();
    if ((!newMessage.trim() && !file) || !selectedUser) return;

    const formData = new FormData();
    formData.append("receiver_id", selectedUser.id);
    if (newMessage) formData.append("content", newMessage);
    if (file) formData.append("image", file);

    const res = await api.post("/messages", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    socketRef.current.emit("private_message", res.data);
    setMessages((prev) => [...prev, res.data]);
    setNewMessage("");
    setFile(null);
  };

  async function handleDelete(id) {
    try {
      await api.delete(`/messages/${id}`);
      setMessages((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      console.error("Помилка при видаленні:", err);
    }
  }

  async function sendSticker(url) {
    if (!selectedUser) return;
    const res = await api.post("/messages", {
      receiver_id: selectedUser.id,
      type: "sticker",
      content: url,
    });
    socketRef.current.emit("private_message", res.data);
    setMessages((prev) => [...prev, res.data]);
    setShowStickers(false);
  }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const Avatar = ({ name, size = 40 }) => {
    const initials = name
      ? name
          .split(" ")
          .map((n) => n[0]?.toUpperCase())
          .slice(0, 2)
          .join("")
      : "UN";
    return (
      <div
        className="flex items-center justify-center rounded-full text-white font-semibold bg-gradient-to-br from-[var(--accent-color)] to-pink-600 shadow-[0_0_10px_var(--accent-color)]"
        style={{ width: size, height: size }}
      >
        {initials}
      </div>
    );
  };

  if (!user)
    return (
      <div className="flex h-[calc(100vh-80px)] items-center justify-center text-gray-400">
        Увійдіть, щоб переглянути повідомлення 💬
      </div>
    );

  return (
    <div className="flex h-[calc(100vh-80px)] bg-[var(--bg)] text-[var(--accent-color-light)] overflow-hidden pt-[80px] relative">
      {/* === Ліва панель === */}
      <aside
        className={`w-full md:w-1/3 border-r border-[var(--accent-color)]/30 flex flex-col p-4 overflow-hidden bg-[var(--bg)] transition-all duration-300 ${
          selectedUser ? "hidden md:flex" : "flex"
        }`}
      >
        <h2 className="text-xl font-semibold mb-3 text-[var(--accent-color)]">Direct Messages</h2>

        {/* Пошук */}
        <div className="relative mb-4">
          <input
            type="text"
            placeholder="Пошук користувача..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-[var(--accent-color)]/10 border border-[var(--accent-color)]/30 outline-none focus:border-[var(--accent-color)] transition"
          />
          {searchResults.length > 0 && (
            <div className="absolute left-0 right-0 bg-[var(--dropdown-bg)]/90 backdrop-blur-xl rounded-xl shadow-[0_0_20px_var(--accent-color)] mt-1 border border-[var(--accent-color)]/40 z-10 max-h-60 overflow-y-auto">
              {searchResults.map((u) => (
                <button
                  key={u.id}
                  onClick={() => loadConversation(u)}
                  className="w-full text-left px-4 py-2 hover:bg-[var(--accent-color)]/15 flex items-center gap-3"
                >
                  <img
                    src={getAvatarUrl(u.avatar)}
                    alt=""
                    className="w-8 h-8 rounded-full object-cover border border-[var(--accent-color)]/40"
                  />
                  <span className="font-medium text-[var(--accent-color-light)]">
                    {u.full_name || u.login}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Чати */}
        <div className="flex-1 overflow-y-auto">
          {chats.length === 0 ? (
            <p className="text-sm text-gray-400">Немає активних чатів</p>
          ) : (
            chats.map((c) => (
              <button
                key={c.chat_with}
                onClick={() =>
                  loadConversation({
                    id: c.chat_with,
                    name: c.full_name || c.login,
                    avatar: c.avatar,
                  })
                }
                className={`w-full text-left flex items-center gap-3 p-3 rounded-xl mb-2 border border-[var(--accent-color)]/20 hover:bg-[var(--accent-color)]/10 transition ${
                  selectedUser?.id === c.chat_with
                    ? "bg-[var(--accent-color)]/20 border-[var(--accent-color)]"
                    : ""
                }`}
              >
                <img
                  src={getAvatarUrl(c.avatar)}
                  alt=""
                  className="w-10 h-10 rounded-full object-cover border border-[var(--accent-color)]/40"
                />
                <div className="flex flex-col text-left">
                  <span className="font-semibold text-[var(--accent-color)]">
                    {c.full_name || c.login}
                  </span>
                  <span className="text-sm text-gray-400 truncate w-40">
                    {c.last_message || "—"}
                  </span>
                </div>
              </button>
            ))
          )}
        </div>
      </aside>

      {/* === Основне вікно === */}
      <main
        className={`flex-1 flex flex-col relative overflow-hidden bg-[var(--bg)] transition-all duration-300 ${
          selectedUser ? "flex" : "hidden md:flex"
        }`}
      >
        {selectedUser ? (
          <>
            {/* Шапка */}
            <div className="border-b border-[var(--accent-color)]/30 px-6 py-4 flex items-center gap-3 bg-[var(--dropdown-bg)]/60 backdrop-blur-lg shadow-[0_0_15px_var(--accent-color)]">
              <button
                onClick={() => setSelectedUser(null)}
                className="md:hidden text-2xl mr-2 text-[var(--accent-color)]"
              >
                ←
              </button>
              <img
                src={getAvatarUrl(selectedUser.avatar)}
                alt=""
                className="w-10 h-10 rounded-full object-cover border border-[var(--accent-color)]/40"
              />
              <h3 className="text-lg font-semibold text-[var(--accent-color)]">
                {selectedUser.full_name || selectedUser.name}
              </h3>
            </div>

            {/* Повідомлення */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 bg-gradient-to-b from-[var(--bg)] to-[var(--accent-color)]/5">
              {messages.map((m) => {
                const isMine = m.sender_id === user.id;
                const time = m.created_at
                  ? new Date(m.created_at).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "щойно";
                return (
                  <div
                    key={m.id}
                    className={`flex ${isMine ? "justify-end" : "justify-start"} group relative`}
                  >
                    <div
                      className={`max-w-[70%] px-4 py-2 rounded-2xl shadow-md text-sm ${
                        isMine
                          ? "bg-gradient-to-r from-[var(--accent-color)] to-pink-600 text-white"
                          : "bg-[var(--accent-color)]/10 text-[var(--accent-color-light)]"
                      }`}
                    >
                      {(m.type === "image" || m.image_url) ? (
                        <img
                          src={
                            m.image_url?.startsWith("http")
                              ? m.image_url
                              : `http://localhost:4000${m.image_url || m.content}`
                          }
                          alt="photo"
                          className="rounded-xl max-w-[250px] object-cover"
                        />
                      ) : m.type === "sticker" ? (
                        <img src={m.content} alt="sticker" className="w-24 h-24 object-contain" />
                      ) : (
                        <p>{m.content}</p>
                      )}
                      <div className="flex justify-end items-center gap-1 mt-1 text-xs">
                        <span className="text-gray-300">{time}</span>
                        {isMine && (
                          <span className={`${m.is_read ? "text-blue-400" : "text-gray-400"}`}>
                            {m.is_read ? "✓✓" : "✓"}
                          </span>
                        )}
                      </div>
                    </div>
                    {isMine && (
                      <button
                        onClick={() => handleDelete(m.id)}
                        className="absolute top-1 right-1 text-xs text-gray-400 opacity-0 group-hover:opacity-100 hover:text-red-400 transition"
                      >
                        🗑
                      </button>
                    )}
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Відправка */}
            <form
              onSubmit={sendMessage}
              className="p-4 border-t border-[var(--accent-color)]/30 bg-[var(--dropdown-bg)]/60 backdrop-blur-lg flex flex-col gap-2 relative"
            >
              {file && (
                <div className="relative mb-2 w-fit">
                  <img
                    src={URL.createObjectURL(file)}
                    alt="preview"
                    className="max-w-[150px] rounded-xl border border-[var(--accent-color)]/40 shadow-md"
                  />
                  <button
                    type="button"
                    onClick={() => setFile(null)}
                    className="absolute -top-2 -right-2 bg-[var(--accent-color)] text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-pink-700 transition"
                  >
                    ✕
                  </button>
                </div>
              )}

              <div className="flex gap-2 items-center">
                <button
                  type="button"
                  onClick={() => setShowStickers(!showStickers)}
                  className="text-2xl hover:scale-110 transition"
                  title="Стікери"
                >
                  😊
                </button>

                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setFile(e.target.files[0])}
                  className="hidden"
                  id="fileInput"
                />
                <label
                  htmlFor="fileInput"
                  className="cursor-pointer flex items-center justify-center w-10 h-10 rounded-full bg-[var(--accent-color)]/20 hover:bg-[var(--accent-color)]/40 transition text-xl"
                  title="Додати фото"
                >
                  📎
                </label>

                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Введіть повідомлення..."
                  className="flex-1 px-4 py-3 rounded-xl bg-[var(--accent-color)]/10 border border-[var(--accent-color)]/30 outline-none focus:border-[var(--accent-color)] focus:bg-[var(--accent-color)]/15 transition text-[var(--accent-color-light)] placeholder-gray-500"
                />
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-[var(--accent-color)] to-pink-600 text-white font-semibold hover:opacity-90 shadow-[0_0_15px_var(--accent-color)] transition"
                >
                  ➤
                </button>
              </div>

              {showStickers && (
                <div
                  ref={stickerRef}
                  className="absolute bottom-20 left-5 bg-[var(--dropdown-bg)]/95 backdrop-blur-lg border border-[var(--accent-color)]/40 rounded-2xl p-3 grid grid-cols-4 gap-3 shadow-[0_0_20px_var(--accent-color)] animate-zoomIn z-10"
                >
                  {stickers.map((s, i) => (
                    <button key={i} onClick={() => sendSticker(s)}>
                      <img
                        src={s}
                        alt="sticker"
                        className="w-16 h-16 object-contain hover:scale-110 transition"
                      />
                    </button>
                  ))}
                </div>
              )}
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-400">
            Виберіть чат або знайдіть користувача 💬
          </div>
        )}
      </main>
    </div>
  );
}

import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../lib/api";
import PostItem from "../components/PostItem";
import Header from "../components/Header";
import { useTranslation } from "react-i18next";

export default function Profile() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [likedPosts, setLikedPosts] = useState([]);
  const [activeTab, setActiveTab] = useState("posts");
  const [loading, setLoading] = useState(true);
  const [preview, setPreview] = useState(null);
  const [sending, setSending] = useState(false);
  const [resetPreview, setResetPreview] = useState(null);
  const [updatingHideLikes, setUpdatingHideLikes] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [followCounts, setFollowCounts] = useState({ followersCount: 0, followingCount: 0 });
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [showFollowers, setShowFollowers] = useState(false);
  const [showFollowing, setShowFollowing] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const { t } = useTranslation();

  const currentUser = JSON.parse(
    atob(localStorage.getItem("accessToken")?.split(".")[1] || "{}")
  );
  const isMyProfile = Number(currentUser?.id) === Number(id);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const [userRes, postRes, likedRes, followCountRes] = await Promise.all([
          api.get(`/users/${id}`),
          api.get(`/posts/users/${id}/posts`),
          api.get(`/users/${id}/liked`),
          api.get(`/follows/${id}/counts`),
        ]);
        setUser(userRes.data);
        setPosts(postRes.data);
        setLikedPosts(likedRes.data);
        setFollowCounts(followCountRes.data);

        if (!isMyProfile && currentUser?.id) {
          const res = await api.get(`/follows/${currentUser.id}/following`);
          setIsFollowing(res.data.some((u) => u.id === Number(id)));
        }
      } catch (err) {
        console.error("Помилка завантаження профілю:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  // === 📸 Upload avatar ===
  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    const formData = new FormData();
    formData.append("avatar", file);
    try {
      await api.patch("/users/avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert(t("avatarUpdated"));
      window.location.reload();
    } catch {
      alert(t("avatarError"));
    }
  };

  // === 🔑 Password reset ===
  const handlePasswordReset = async () => {
    if (!user?.email) return alert(t("noEmail"));
    try {
      setSending(true);
      const res = await api.post("/auth/password-reset", { email: user.email });
      alert(t("resetSent"));
      if (res.data.preview) setResetPreview(res.data.preview);
    } catch {
      alert(t("resetError"));
    } finally {
      setSending(false);
    }
  };

  // === 🔒 Toggle hide likes ===
  const toggleHideLikes = async () => {
    try {
      setUpdatingHideLikes(true);
      const res = await api.patch("/users/settings/hide-likes", {
        hide: !user.hide_likes,
      });
      setUser((prev) => ({ ...prev, hide_likes: res.data.hide_likes }));
    } catch {
      alert(t("profileUpdateError"));
    } finally {
      setUpdatingHideLikes(false);
    }
  };

  // === 👥 Follow / Unfollow ===
  const followUser = async () => {
    try {
      if (isFollowing) {
        await api.delete(`/follows/${id}`);
        setIsFollowing(false);
        setFollowCounts((prev) => ({
          ...prev,
          followersCount: prev.followersCount - 1,
        }));
      } else {
        await api.post(`/follows/${id}`);
        setIsFollowing(true);
        setFollowCounts((prev) => ({
          ...prev,
          followersCount: prev.followersCount + 1,
        }));
      }
    } catch (err) {
      console.error("Follow error:", err);
    }
  };

  const openFollowers = async () => {
    const res = await api.get(`/follows/${id}/followers`);
    setFollowers(res.data);
    setShowFollowers(true);
  };

  const openFollowing = async () => {
    const res = await api.get(`/follows/${id}/following`);
    setFollowing(res.data);
    setShowFollowing(true);
  };

  if (loading)
    return <div className="text-center text-[var(--accent-color)] mt-20">{t("loading")}</div>;
  if (!user)
    return <div className="text-center text-red-400 mt-20">{t("userNotFound")}</div>;

  return (
    <>
      <Header fixedTop />
      <div className="min-h-screen px-6 py-20 bg-[var(--bg-primary)] text-[var(--accent-color-light)] transition-colors duration-500">
        <div className="max-w-4xl mx-auto bg-[var(--dropdown-bg)]/80 border border-[var(--accent-color)]/40 rounded-2xl p-8 shadow-[0_0_30px_var(--accent-color)] flex flex-col items-center mt-16 relative">
          {/* 🖼️ Avatar */}
          <div className="relative mb-4">
            <img
              src={
                preview
                  ? preview
                  : user.avatar
                    ? `http://localhost:4000${user.avatar}`
                    : "https://cdn-icons-png.flaticon.com/512/149/149071.png"
              }
              alt="avatar"
              className="w-32 h-32 rounded-full border-2 border-[var(--accent-color)] object-cover shadow-[0_0_15px_var(--accent-color)]"
            />
          </div>

          <h1 className="text-3xl font-bold text-[var(--accent-color)] mb-1">{user.full_name || user.login}</h1>
          <p className="text-[var(--accent-color-light)] mb-1">📧 {user.email}</p>

          {user.about_me && (
            <p className="text-[var(--accent-color-light)]/80 text-center max-w-xl italic mb-3">“{user.about_me}”</p>
          )}

          {/* 👥 Followers / Following */}
          <div className="flex gap-6 text-[var(--accent-color-light)] mb-3">
            <span onClick={openFollowers} className="cursor-pointer hover:text-[var(--accent-color)] transition">
              {t("followers")}: {followCounts.followersCount || 0}
            </span>
            <span onClick={openFollowing} className="cursor-pointer hover:text-[var(--accent-color)] transition">
              {t("following")}: {followCounts.followingCount || 0}
            </span>
          </div>

          {/* 🔘 Follow / Unfollow */}
          {!isMyProfile && (
            <button
              onClick={followUser}
              className={`px-5 py-2 rounded-xl text-white font-semibold shadow-[0_0_15px_var(--accent-color)] transition ${isFollowing
                  ? "bg-[var(--accent-color)]/40 hover:bg-[var(--accent-color)]/60"
                  : "bg-[var(--accent-color)] hover:brightness-110"
                }`}
            >
              {isFollowing ? t("unsubscribe") : t("subscribe")}
            </button>
          )}

          {/* 👑 Admin actions */}
          {currentUser?.role === "admin" && !isMyProfile && (
            <div className="flex flex-col sm:flex-row gap-3 mt-4">
              {/* 🔒 Блок / Разблок */}
              <button
                onClick={async () => {
                  try {
                    const res = await api.patch(`/users/${id}/toggle-block`);
                    alert(res.data.message || "Статус користувача змінено");
                    window.location.reload();
                  } catch (err) {
                    console.error(err);
                    alert("Помилка при зміні статусу блокування");
                  }
                }}
                className={`px-5 py-2 rounded-xl font-semibold text-white shadow-[0_0_15px_var(--accent-color)] transition ${user.is_blocked
                    ? "bg-red-500 hover:bg-red-600"
                    : "bg-[var(--accent-color)] hover:brightness-110"
                  }`}
              >
                {user.is_blocked ? "Розблокувати" : "Заблокувати"}
              </button>

              {/* 👑 Призначити / зняти адміністратора */}
              <button
                onClick={async () => {
                  try {
                    const res = await api.patch(`/users/${id}/toggle-admin`);
                    alert(res.data.message || "Роль змінено");
                    window.location.reload();
                  } catch (err) {
                    console.error(err);
                    alert("Помилка при зміні ролі");
                  }
                }}
                className={`px-5 py-2 rounded-xl font-semibold text-white shadow-[0_0_15px_var(--accent-color)] transition ${user.role === "admin"
                    ? "bg-yellow-500 hover:bg-yellow-600"
                    : "bg-green-500 hover:bg-green-600"
                  }`}
              >
                {user.role === "admin" ? "Зняти адміна" : "Зробити адміном"}
              </button>
            </div>
          )}


          {/* ⚙️ Settings button */}
          {isMyProfile && (
            <button
              onClick={() => setShowSettings(true)}
              className="absolute top-6 right-6 px-4 py-2 rounded-xl bg-[var(--accent-color)]/40 hover:bg-[var(--accent-color)]/60 text-white font-semibold shadow-[0_0_15px_var(--accent-color)] transition"
            >
              {t("profileSettings")}
            </button>
          )}

          {/* 📂 Tabs */}
          <div className="flex justify-center gap-4 mt-6 mb-4">
            <button
              onClick={() => setActiveTab("posts")}
              className={`px-4 py-2 rounded-xl font-semibold transition ${activeTab === "posts"
                  ? "bg-[var(--accent-color)] text-white shadow-[0_0_10px_var(--accent-color)]"
                  : "bg-[var(--accent-color)]/20 text-[var(--accent-color-light)] hover:bg-[var(--accent-color)]/30"
                }`}
            >
              {t("posts")}
            </button>
            {(!user.hide_likes || isMyProfile) && (
              <button
                onClick={() => setActiveTab("liked")}
                className={`px-4 py-2 rounded-xl font-semibold transition ${activeTab === "liked"
                    ? "bg-[var(--accent-color)] text-white shadow-[0_0_10px_var(--accent-color)]"
                    : "bg-[var(--accent-color)]/20 text-[var(--accent-color-light)] hover:bg-[var(--accent-color)]/30"
                  }`}
              >
                {t("likes")}
              </button>
            )}
          </div>

          {/* 💬 Tabs content */}
          <div className="w-full mt-4">
            {activeTab === "posts"
              ? posts.length > 0
                ? posts.map((p) => <PostItem key={p.id} post={p} />)
                : <p className="text-center opacity-70">{t("noPosts")}</p>
              : likedPosts.length > 0
                ? likedPosts.map((p) => <PostItem key={p.id} post={p} />)
                : <p className="text-center opacity-70">{t("noLikes")}</p>}
          </div>
        </div>
      </div>

      {/* Followers / Following modals */}
      {showFollowers && (
        <UserListModal
          title={t("followersModal")}
          list={followers}
          onClose={() => setShowFollowers(false)}
        />
      )}
      {showFollowing && (
        <UserListModal
          title={t("followingModal")}
          list={following}
          onClose={() => setShowFollowing(false)}
        />
      )}

      {/* ⚙️ Settings modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-[var(--dropdown-bg)] border border-[var(--accent-color)]/40 rounded-2xl p-8 w-full max-w-md shadow-[0_0_25px_var(--accent-color)] relative">
            <button
              onClick={() => setShowSettings(false)}
              className="absolute top-3 right-3 text-[var(--accent-color)] hover:text-white text-2xl"
            >
              ✖
            </button>

            <h2 className="text-2xl text-center font-bold text-[var(--accent-color)] mb-6">
              {t("profileSettings")}
            </h2>

            <div className="flex flex-col gap-4 text-center">
              <div className="text-left">
                <label className="block text-[var(--accent-color-light)] mb-1 font-semibold">
                  {t("name")}:
                </label>
                <input
                  type="text"
                  className="w-full bg-[var(--dropdown-bg)] border border-[var(--accent-color)]/40 rounded-lg px-3 py-2 text-[var(--accent-color-light)] focus:border-[var(--accent-color)] outline-none"
                  value={user.full_name || ""}
                  onChange={(e) => setUser({ ...user, full_name: e.target.value })}
                />

                <label className="block text-[var(--accent-color-light)] mb-1 mt-3 font-semibold">
                  {t("about")}:
                </label>
                <textarea
                  className="w-full bg-[var(--dropdown-bg)] border border-[var(--accent-color)]/40 rounded-lg px-3 py-2 text-[var(--accent-color-light)] resize-none h-24 focus:border-[var(--accent-color)] outline-none"
                  value={user.about_me || ""}
                  onChange={(e) => setUser({ ...user, about_me: e.target.value })}
                  placeholder={t("tellAboutYourself")}
                ></textarea>

                <button
                  onClick={async () => {
                    try {
                      await api.patch(`/users/${user.id}`, {
                        full_name: user.full_name,
                        about_me: user.about_me,
                      });
                      alert(t("profileUpdated"));
                    } catch (err) {
                      console.error(err);
                      alert(t("profileUpdateError"));
                    }
                  }}
                  className="mt-3 w-full px-6 py-2 rounded-xl bg-[var(--accent-color)] text-white font-semibold hover:brightness-110 shadow-[0_0_15px_var(--accent-color)] transition"
                >
                  {t("saveChanges")}
                </button>
              </div>

              <button
                onClick={handlePasswordReset}
                disabled={sending}
                className="px-6 py-2 rounded-xl bg-[var(--accent-color)] text-white font-semibold hover:brightness-110 shadow-[0_0_15px_var(--accent-color)] transition disabled:opacity-60"
              >
                {sending ? t("sending") : t("changePassword")}
              </button>

              <button
                onClick={toggleHideLikes}
                disabled={updatingHideLikes}
                className="px-6 py-2 rounded-xl bg-[var(--accent-color)]/80 text-white font-semibold hover:brightness-110 shadow-[0_0_15px_var(--accent-color)] transition disabled:opacity-60"
              >
                {user.hide_likes ? t("showLikes") : t("hideLikes")}
              </button>

              <label className="px-6 py-2 rounded-xl bg-[var(--accent-color)] text-white font-semibold hover:brightness-110 cursor-pointer shadow-[0_0_15px_var(--accent-color)] transition">
                {t("replaceAvatar")}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarChange}
                />
              </label>

              {resetPreview && (
                <p className="text-sm text-[var(--accent-color-light)] mt-2">
                  🔗{" "}
                  <a
                    href={resetPreview}
                    target="_blank"
                    rel="noreferrer"
                    className="underline hover:text-[var(--accent-color)]"
                  >
                    {t("openEmail")}
                  </a>
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// === 🔳 User list modal ===
function UserListModal({ title, list, onClose }) {
  const { t } = useTranslation();
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
      <div className="bg-[var(--dropdown-bg)] border border-[var(--accent-color)]/40 rounded-2xl p-6 w-full max-w-md shadow-[0_0_25px_var(--accent-color)] animate-fadeIn relative">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-[var(--accent-color)] hover:text-white text-2xl"
        >
          ✖
        </button>
        <h2 className="text-2xl text-center text-[var(--accent-color)] mb-4 font-bold">{title}</h2>
        <ul className="space-y-3 max-h-80 overflow-y-auto">
          {list.length === 0 && <p className="text-center text-[var(--accent-color-light)]">{t("empty")}</p>}
          {list.map((u) => (
            <li
              key={u.id}
              className="flex items-center gap-3 bg-[var(--dropdown-bg)]/70 p-3 rounded-lg hover:bg-[var(--dropdown-bg)]/90 transition"
            >
              <img
                src={
                  u.avatar
                    ? `http://localhost:4000${u.avatar}`
                    : "https://cdn-icons-png.flaticon.com/512/149/149071.png"
                }
                alt="avatar"
                className="w-10 h-10 rounded-full border border-[var(--accent-color)]"
              />
              <a href={`/profile/${u.id}`} className="text-[var(--accent-color-light)] hover:text-[var(--accent-color)]">
                {u.login}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Header from "./components/Header";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import CreatePostForm from "./components/CreatePostForm";
import Profile from "./pages/Profile";
import ResetPassword from "./pages/ResetPassword";
import { useEffect, useState } from "react";
import PostPage from "./pages/PostPage";

import DirectChat from "./pages/DirectChat";



// 🔧 Вспомогательный компонент, чтобы Header знал где он находится
function Layout() {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  // Отслеживаем прокрутку (только для главной страницы)
  useEffect(() => {
    if (location.pathname === "/") {
      const handleScroll = () =>
        setScrolled(window.scrollY > window.innerHeight * 0.5);
      window.addEventListener("scroll", handleScroll);
      return () => window.removeEventListener("scroll", handleScroll);
    } else {
      setScrolled(true); // на остальных страницах хедер сразу сверху
    }
  }, [location.pathname]);

  const isHome = location.pathname === "/";

  return (
    <>
      {/* Header: снизу на главной, сверху на остальных */}
      <Header scrolled={scrolled} fixedTop={!isHome} />

      {/* Основной роутинг */}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/new" element={<CreatePostForm />} />
        <Route path="/profile/:id" element={<Profile />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        

        <Route path="/posts/:id" element={<PostPage />} />
        <Route path="/direct" element={<DirectChat />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}

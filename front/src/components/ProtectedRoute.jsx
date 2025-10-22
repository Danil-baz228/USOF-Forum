import { Navigate } from "react-router-dom";
import { useAuth } from "../lib/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#1a0b25] text-pink-300">
        <div className="relative w-12 h-12 mb-5">
          <div className="absolute inset-0 rounded-full border-4 border-pink-700/30"></div>
          <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-pink-500 animate-spin"></div>
          <div className="absolute inset-0 blur-md border-4 border-transparent border-t-pink-400 animate-spin"></div>
        </div>
        <p className="text-lg font-semibold tracking-wide drop-shadow-[0_0_8px_#ff2b80aa] animate-pulse">
          Проверка доступа...
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

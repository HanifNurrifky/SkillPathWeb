import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Membungkus halaman yang hanya boleh dibuka setelah login (KF-02).
export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <p className="center-text">Memuat...</p>;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

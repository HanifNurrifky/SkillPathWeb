import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Membungkus halaman yang hanya boleh dibuka setelah login (KF-02).
// Bila `role` diisi ("student" atau "admin"), peran lain diarahkan ke /dashboard.
export default function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <p className="center-text">Memuat...</p>;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (role && user.role !== role) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

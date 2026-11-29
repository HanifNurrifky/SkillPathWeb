import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import AdminDashboard from "./admin/AdminDashboard";
import StudentDashboard from "./student/StudentDashboard";

// Satu pintu masuk /dashboard: tampilan ditentukan oleh role dari backend.
export default function Dashboard() {
  const { user, loading } = useAuth();

  if (loading) return <p className="center-text">Memuat...</p>;
  if (!user) return <Navigate to="/login" replace />;

  return user.role === "admin" ? <AdminDashboard /> : <StudentDashboard />;
}

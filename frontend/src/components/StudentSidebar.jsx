import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../pages/dashboard/student/StudentDashboard.css";

// Sidebar yang dipakai Dashboard, Detail Course, dan halaman Belajar.
// `active`: "dashboard" | "courses" | "catalog" | "history"
export default function StudentSidebar({ active }) {
  const { user, logout } = useAuth();
  const location = useLocation();

  async function handleLogout() {
    try {
      await logout();
    } finally {
      window.location.href = "/login";
    }
  }

  // Bila sudah di /dashboard, cukup gulir ke bagian yang dituju.
  function scrollTo(id) {
    return (event) => {
      if (location.pathname !== "/dashboard") return;
      event.preventDefault();
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    };
  }

  const linkClass = (name) =>
    `student-nav-link ${active === name ? "active" : ""}`;

  return (
    <aside className="student-sidebar">
      <div className="student-brand">
        <div className="student-brand-icon">S</div>
        <h2>SkillPathWeb</h2>
      </div>

      <div className="student-sidebar-section">
        <p className="student-sidebar-label">MENU UTAMA</p>

        <Link to="/dashboard" className={linkClass("dashboard")}>
          <span>▦</span>
          Dashboard
        </Link>

        <Link
          to="/dashboard#my-courses"
          className={linkClass("courses")}
          onClick={scrollTo("my-courses")}
        >
          <span>📚</span>
          Kursus Saya
        </Link>

        <Link
          to="/dashboard#course-catalog"
          className={linkClass("catalog")}
          onClick={scrollTo("course-catalog")}
        >
          <span>🔎</span>
          Jelajahi Course
        </Link>

        <Link to="/student/history" className={linkClass("history")}>
          <span>🕘</span>
          Riwayat Belajar
        </Link>
      </div>

      <div className="student-sidebar-bottom">
        <div className="student-profile">
          <div className="student-profile-avatar">
            {(user?.username || "S").charAt(0).toUpperCase()}
          </div>

          <div>
            <strong>{user?.username || "Peserta"}</strong>
            <small>Peserta Didik</small>
          </div>
        </div>

        <button className="student-logout-button" onClick={handleLogout}>
          ↪ Logout
        </button>
      </div>
    </aside>
  );
}

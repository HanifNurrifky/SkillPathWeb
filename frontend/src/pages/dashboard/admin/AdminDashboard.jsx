import { useEffect, useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import { Link } from "react-router-dom";
import { adminCoursesApi } from "../../../services/api";
import "./AdminDashboard.css";

export default function AdminDashboard() {
  const { user, logout } = useAuth();

  const [allCourses, setAllCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    adminCoursesApi
      .list()
      .then((data) => {
        if (!ignore) setAllCourses(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoadingCourses(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  const publishedCount = allCourses.filter(
    (course) => course.status === "published"
  ).length;
  const totalStudents = allCourses.reduce(
    (total, course) => total + (course.students ?? 0),
    0
  );

  const stats = [
    {
      title: "Total Course",
      value: allCourses.length,
      icon: "📚",
      description: "Course tersedia",
    },
    {
      title: "Published",
      value: publishedCount,
      icon: "✅",
      description: "Course terbit",
    },
    {
      title: "Draft",
      value: allCourses.length - publishedCount,
      icon: "📝",
      description: "Belum diterbitkan",
    },
    {
      title: "Total Peserta",
      value: totalStudents,
      icon: "👥",
      description: "Pendaftaran course",
    },
  ];

  // Daftar course terbaru (API mengurutkan dari yang paling baru).
  const courses = allCourses.slice(0, 5);

  async function handleLogout() {
    try {
      await logout();
    } finally {
      window.location.href = "/login";
    }
  }

  return (
    <div className="admin-layout">

      {/* SIDEBAR */}
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="brand-icon">S</div>
          <h2>SkillPathWeb</h2>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-label">MENU UTAMA</p>

          <Link to="/dashboard" className="sidebar-link active">
            <span>▦</span>
            Dashboard
          </Link>

          <Link to="/admin/courses" className="sidebar-link">
            <span>📚</span>
            Course Management
          </Link>
        </div>

        <div className="admin-sidebar-bottom">
          <div className="admin-profile">
            <div className="admin-avatar">
              {(user?.username || "A").charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{user?.username || "Administrator"}</strong>
              <small>Administrator</small>
            </div>
          </div>

          <button
            className="logout-button"
            onClick={handleLogout}
          >
            ↪ Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="admin-main">

        <header className="admin-header">
          <div>
            <h1>Dashboard</h1>
            <p>Ringkasan pengelolaan kursus SkillPathWeb</p>
          </div>

          <div className="admin-header-user">
            <span>Admin</span>
            <div className="admin-avatar">
              {(user?.username || "A").charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* WELCOME SECTION */}
        <section className="admin-welcome">
          <div>
            <h2>
              Selamat datang, {user?.username || "Admin"}!
            </h2>
            <p>
              Kelola kursus, materi pembelajaran, dan kuis
              melalui dashboard SkillPathWeb.
            </p>
          </div>

          <div className="welcome-icon">🎓</div>
        </section>

        {error && <p role="alert">{error}</p>}

        {/* STATISTICS */}
        <section className="admin-stats">
          {stats.map((stat) => (
            <div className="admin-stat-card" key={stat.title}>
              <div className="stat-icon">{stat.icon}</div>

              <div>
                <p>{stat.title}</p>
                <h2>{stat.value}</h2>
                <small>{stat.description}</small>
              </div>
            </div>
          ))}
        </section>

        {/* COURSE TABLE */}
        <section className="admin-panel">
          <div className="panel-header">
            <div>
              <h2>Course Terbaru</h2>
              <p>Daftar course yang tersedia di platform</p>
            </div>

            <Link to="/admin/courses" className="view-all-link">
              Lihat Semua →
            </Link>
          </div>

          <div className="course-table-wrapper">
            <table className="admin-course-table">
              <thead>
                <tr>
                  <th>Nama Course</th>
                  <th>Kategori</th>
                  <th>Student</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {loadingCourses && (
                  <tr>
                    <td colSpan={4}>Memuat course...</td>
                  </tr>
                )}
                {!loadingCourses && courses.length === 0 && !error && (
                  <tr>
                    <td colSpan={4}>Belum ada course.</td>
                  </tr>
                )}
                {courses.map((course) => (
                  <tr key={course.id}>
                    <td>
                      <strong>{course.title}</strong>
                    </td>

                    <td>{course.category || "—"}</td>

                    <td>{course.students ?? 0} Student</td>

                    <td>
                      <span
                        className={`course-status ${
                          course.status === "published"
                            ? "published"
                            : "draft"
                        }`}
                      >
                        {course.status === "published" ? "Published" : "Draft"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

      </main>
    </div>
  );
}

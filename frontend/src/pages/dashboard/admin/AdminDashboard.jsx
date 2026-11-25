
import { useAuth } from "../../../context/AuthContext";
import { Link } from "react-router-dom";
import "./AdminDashboard.css";

export default function AdminDashboard() {
  const { user, logout } = useAuth();

  // Data sementara untuk desain frontend.
  // Nantinya akan diganti dengan data dari Django API.
  const stats = [
    {
      title: "Total Course",
      value: "18",
      icon: "📚",
      description: "Course tersedia",
    },
    {
      title: "Total Student",
      value: "85",
      icon: "👨‍🎓",
      description: "Student terdaftar",
    },
    {
      title: "Total Pengunjung",
      value: "245",
      icon: "👁️",
      description: "Total akses website",
    },
  ];

  const courses = [
    {
      id: 1,
      name: "Web Development",
      category: "Programming",
      students: 35,
      status: "Published",
    },
    {
      id: 2,
      name: "Python Programming",
      category: "Programming",
      students: 25,
      status: "Published",
    },
    {
      id: 3,
      name: "UI/UX Design",
      category: "Design",
      students: 25,
      status: "Draft",
    },
  ];

  const visitorData = [
    { day: "Sen", visitors: 30 },
    { day: "Sel", visitors: 45 },
    { day: "Rab", visitors: 35 },
    { day: "Kam", visitors: 60 },
    { day: "Jum", visitors: 50 },
    { day: "Sab", visitors: 75 },
    { day: "Min", visitors: 65 },
  ];

  const maxVisitors = Math.max(
    ...visitorData.map((item) => item.visitors)
  );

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

          <Link to="/admin/students" className="sidebar-link">
            <span>👥</span>
            Student Management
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
            <p>Ringkasan aktivitas SkillPathWeb</p>
          </div>

          <div className="admin-header-user">
            <span>Admin</span>
            <div className="admin-avatar">
              {(user?.username || "A").charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <section className="admin-welcome">
          <div>
            <h2>
              Selamat datang, {user?.username || "Admin"}!
            </h2>
            <p>
              Kelola course, student, dan pantau aktivitas
              pengunjung SkillPathWeb melalui dashboard ini.
            </p>
          </div>
          <div className="welcome-icon">🎓</div>
        </section>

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

        {/* VISITOR CHART */}
        <section className="admin-panel">
          <div className="panel-header">
            <div>
              <h2>Statistik Pengunjung</h2>
              <p>Jumlah pengunjung selama 7 hari terakhir</p>
            </div>

            <span className="panel-period">7 Hari Terakhir</span>
          </div>

          <div className="visitor-chart">
            {visitorData.map((item) => (
              <div className="chart-column" key={item.day}>
                <span className="chart-value">{item.visitors}</span>

                <div className="chart-bar-wrapper">
                  <div
                    className="chart-bar"
                    style={{
                      height: `${(item.visitors / maxVisitors) * 100}%`,
                    }}
                  />
                </div>

                <span className="chart-day">{item.day}</span>
              </div>
            ))}
          </div>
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
                {courses.map((course) => (
                  <tr key={course.id}>
                    <td>
                      <strong>{course.name}</strong>
                    </td>
                    <td>{course.category}</td>
                    <td>{course.students} Student</td>
                    <td>
                      <span
                        className={`course-status ${
                          course.status === "Published"
                            ? "published"
                            : "draft"
                        }`}
                      >
                        {course.status}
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

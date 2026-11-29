
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import "./StudentDashboard.css";

const initialCourses = [
  {
    id: 1,
    title: "Web Development",
    category: "Programming",
    instructor: "Admin SkillPath",
    description:
      "Pelajari dasar pengembangan website menggunakan HTML, CSS, dan JavaScript.",
    level: "Pemula",
    duration: "8 Minggu",
    progress: 65,
    enrolled: true,
  },
  {
    id: 2,
    title: "Python Programming",
    category: "Programming",
    instructor: "Admin SkillPath",
    description:
      "Pelajari dasar pemrograman Python hingga penerapan dalam berbagai kasus.",
    level: "Pemula",
    duration: "6 Minggu",
    progress: 30,
    enrolled: true,
  },
  {
    id: 3,
    title: "UI/UX Design",
    category: "Design",
    instructor: "Admin SkillPath",
    description:
      "Pelajari prinsip desain antarmuka dan pengalaman pengguna.",
    level: "Menengah",
    duration: "5 Minggu",
    progress: 0,
    enrolled: false,
  },
  {
    id: 4,
    title: "Database Management",
    category: "Database",
    instructor: "Admin SkillPath",
    description:
      "Pelajari perancangan database, SQL, dan pengelolaan data.",
    level: "Pemula",
    duration: "7 Minggu",
    progress: 0,
    enrolled: false,
  },
  {
    id: 5,
    title: "Java Programming",
    category: "Programming",
    instructor: "Admin SkillPath",
    description:
      "Pelajari pemrograman Java dan konsep Object-Oriented Programming.",
    level: "Menengah",
    duration: "8 Minggu",
    progress: 0,
    enrolled: false,
  },
];

export default function StudentDashboard() {
  const { user, logout } = useAuth();
  const [courses, setCourses] = useState(initialCourses);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Semua");

  const myCourses = courses.filter((course) => course.enrolled);

  const availableCourses = courses.filter(
    (course) => !course.enrolled
  );

  const completedCourses = myCourses.filter(
    (course) => course.progress === 100
  ).length;

  const filteredCourses = availableCourses.filter((course) => {
    const matchesSearch = course.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      categoryFilter === "Semua" ||
      course.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  function handleEnroll(courseId) {
    const confirmed = window.confirm(
      "Apakah Anda yakin ingin mendaftar ke course ini?"
    );

    if (!confirmed) return;

    setCourses((currentCourses) =>
      currentCourses.map((course) =>
        course.id === courseId
          ? { ...course, enrolled: true }
          : course
      )
    );
  }

  async function handleLogout() {
    try {
      await logout();
    } finally {
      window.location.href = "/login";
    }
  }

  return (
    <div className="student-layout">
      {/* SIDEBAR */}
      <aside className="student-sidebar">
        <div className="student-brand">
          <div className="student-brand-icon">S</div>
          <h2>SkillPathWeb</h2>
        </div>

        <div className="student-sidebar-section">
          <p className="student-sidebar-label">MENU UTAMA</p>

          <a href="#dashboard" className="student-nav-link active">
            <span>▦</span>
            Dashboard
          </a>

          <a href="#my-courses" className="student-nav-link">
            <span>📚</span>
            Kursus Saya
          </a>

          <a href="#course-catalog" className="student-nav-link">
            <span>🔎</span>
            Jelajahi Course
          </a>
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

          <button
            className="student-logout-button"
            onClick={handleLogout}
          >
            ↪ Logout
          </button>
        </div>
        <Link to="/student/history">
          Riwayat Belajar
        </Link>
      </aside>

      {/* MAIN CONTENT */}
      <main className="student-main" id="dashboard">
        <header className="student-header">
          <div>
            <h1>Dashboard</h1>
            <p>Selamat datang kembali di SkillPathWeb.</p>
          </div>

          <div className="student-header-profile">
            <div className="student-profile-avatar">
              {(user?.username || "S").charAt(0).toUpperCase()}
            </div>
            <span>{user?.username || "Peserta"}</span>
          </div>
        </header>

        {/* WELCOME */}
        <section className="student-welcome">
          <div>
            <span className="student-welcome-label">
              STUDENT DASHBOARD
            </span>

            <h2>
              Halo, {user?.username || "Peserta"}! 👋
            </h2>

            <p>
              Terus tingkatkan kemampuanmu. Lanjutkan kursus yang
              sedang dipelajari atau temukan kursus baru.
            </p>

            <a href="#course-catalog" className="student-welcome-button">
              Jelajahi Course
            </a>
          </div>

          <div className="student-welcome-icon">🎓</div>
        </section>

        {/* SUMMARY */}
        <section className="student-stats">
          <div className="student-stat-card">
            <div className="student-stat-icon">📚</div>
            <div>
              <span>Kursus Diikuti</span>
              <h2>{myCourses.length}</h2>
            </div>
          </div>

          <div className="student-stat-card">
            <div className="student-stat-icon">🏆</div>
            <div>
              <span>Kursus Selesai</span>
              <h2>{completedCourses}</h2>
            </div>
          </div>

          <div className="student-stat-card">
            <div className="student-stat-icon">🔎</div>
            <div>
              <span>Kursus Tersedia</span>
              <h2>{availableCourses.length}</h2>
            </div>
          </div>
        </section>

        {/* MY COURSES */}
        <section className="student-section" id="my-courses">
          <div className="student-section-heading">
            <div>
              <h2>Kursus Saya</h2>
              <p>Lanjutkan pembelajaran dari kursus yang kamu ikuti.</p>
            </div>

            <span className="student-section-count">
              {myCourses.length} Kursus
            </span>
          </div>

          <div className="student-course-grid">
            {myCourses.length > 0 ? (
              myCourses.map((course) => (
                <article className="student-course-card" key={course.id}>
                  <div className="student-course-card-top">
                    <span className="student-course-category">
                      {course.category}
                    </span>
                    <span className="student-course-level">
                      {course.level}
                    </span>
                  </div>

                  <h3>{course.title}</h3>
                  <p className="student-course-description">
                    {course.description}
                  </p>

                  <div className="student-course-meta">
                    <span>👨‍🏫 {course.instructor}</span>
                    <span>🕒 {course.duration}</span>
                  </div>

                  <div className="student-progress-heading">
                    <span>Progress Pembelajaran</span>
                    <strong>{course.progress}%</strong>
                  </div>

                  <div className="student-progress-track">
                    <div
                      className="student-progress-fill"
                      style={{ width: `${course.progress}%` }}
                    />
                  </div>

                  <Link
                    to={`/student/courses/${course.id}`}
                    className="student-course-button"
                  >
                    Lanjutkan Belajar →
                  </Link>
                </article>
              ))
            ) : (
              <p className="student-empty-message">
                Kamu belum mengikuti kursus apa pun.
              </p>
            )}
          </div>
        </section>

        {/* COURSE CATALOG */}
        <section className="student-section" id="course-catalog">
          <div className="student-section-heading">
            <div>
              <h2>Jelajahi Course</h2>
              <p>
                Temukan kursus baru dan kembangkan kemampuanmu.
              </p>
            </div>

            <span className="student-section-count">
              {availableCourses.length} Tersedia
            </span>
          </div>

          <div className="student-catalog-toolbar">
            <input
              type="text"
              placeholder="Cari nama course..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <select
              value={categoryFilter}
              onChange={(event) =>
                setCategoryFilter(event.target.value)
              }
            >
              <option value="Semua">Semua Kategori</option>
              <option value="Programming">Programming</option>
              <option value="Design">Design</option>
              <option value="Database">Database</option>
            </select>
          </div>

          <div className="student-course-grid">
            {filteredCourses.length > 0 ? (
              filteredCourses.map((course) => (
                <article className="student-course-card" key={course.id}>
                  <div className="student-course-card-top">
                    <span className="student-course-category">
                      {course.category}
                    </span>
                    <span className="student-course-level">
                      {course.level}
                    </span>
                  </div>

                  <h3>{course.title}</h3>
                  <p className="student-course-description">
                    {course.description}
                  </p>

                  <div className="student-course-meta">
                    <span>👨‍🏫 {course.instructor}</span>
                    <span>🕒 {course.duration}</span>
                  </div>

                  <button
                    className="student-enroll-button"
                    onClick={() => handleEnroll(course.id)}
                  >
                    Daftar Course
                  </button>
                </article>
              ))
            ) : (
              <p className="student-empty-message">
                Tidak ada course yang sesuai dengan pencarian.
              </p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

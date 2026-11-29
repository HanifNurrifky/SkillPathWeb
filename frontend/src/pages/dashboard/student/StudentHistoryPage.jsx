import { Link } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import "./StudentHistoryPage.css";

const historyData = [
  {
    id: 1,
    title: "Web Development",
    category: "Programming",
    instructor: "Admin SkillPath",
    progress: 65,
    status: "Sedang Berjalan",
    lastActivity: "28 November 2026",
    quizResults: [
      { title: "Quiz Dasar Web Development", score: 80 },
    ],
  },
  {
    id: 2,
    title: "Python Programming",
    category: "Programming",
    instructor: "Admin SkillPath",
    progress: 100,
    status: "Selesai",
    lastActivity: "25 November 2026",
    quizResults: [
      { title: "Quiz Dasar Python", score: 90 },
    ],
  },
];

export default function StudentHistoryPage() {
  const { user } = useAuth();

  const completedCourses = historyData.filter(
    (course) => course.progress === 100
  ).length;

  const ongoingCourses = historyData.filter(
    (course) => course.progress > 0 && course.progress < 100
  ).length;

  const quizResults = historyData.flatMap((course) =>
    course.quizResults.map((quiz) => ({
      ...quiz,
      courseTitle: course.title,
    }))
  );

  const averageScore =
    quizResults.length > 0
      ? Math.round(
          quizResults.reduce((total, quiz) => total + quiz.score, 0) /
            quizResults.length
        )
      : 0;

  return (
    <div className="history-layout">
      <aside className="history-sidebar">
        <div className="history-brand">
          <div className="history-brand-icon">S</div>
          <span>SkillPath</span>
        </div>

        <div className="history-user">
          <div className="history-avatar">
            {user?.username?.charAt(0).toUpperCase() || "S"}
          </div>
          <div>
            <strong>{user?.username || "Student"}</strong>
            <span>Peserta</span>
          </div>
        </div>

        <nav className="history-navigation">
          <span className="history-nav-label">MENU UTAMA</span>

          <Link to="/dashboard" className="history-nav-link">
            <span>⌂</span> Dashboard
          </Link>

          <Link to="/dashboard" className="history-nav-link">
            <span>▤</span> Kursus Saya
          </Link>

          <Link to="/student/history" className="history-nav-link active">
            <span>◷</span> Riwayat Belajar
          </Link>
        </nav>

        <div className="history-sidebar-bottom">
          <Link to="/dashboard" className="history-back-link">
            ← Kembali ke Dashboard
          </Link>
        </div>
      </aside>

      <main className="history-main">
        <header className="history-header">
          <div>
            <p className="history-eyebrow">AKTIVITAS PEMBELAJARAN</p>
            <h1>Riwayat Belajar</h1>
            <p className="history-subtitle">
              Pantau perkembangan dan hasil pembelajaranmu di SkillPath.
            </p>
          </div>
        </header>

        <section className="history-stat-grid">
          <div className="history-stat-card">
            <div className="history-stat-icon blue">▤</div>
            <div>
              <span>Total Course</span>
              <h2>{historyData.length}</h2>
            </div>
          </div>

          <div className="history-stat-card">
            <div className="history-stat-icon green">✓</div>
            <div>
              <span>Course Selesai</span>
              <h2>{completedCourses}</h2>
            </div>
          </div>

          <div className="history-stat-card">
            <div className="history-stat-icon orange">◷</div>
            <div>
              <span>Sedang Dipelajari</span>
              <h2>{ongoingCourses}</h2>
            </div>
          </div>

          <div className="history-stat-card">
            <div className="history-stat-icon purple">★</div>
            <div>
              <span>Rata-rata Nilai Kuis</span>
              <h2>{averageScore}<small>/100</small></h2>
            </div>
          </div>
        </section>

        <section className="history-section">
          <div className="history-section-heading">
            <div>
              <h2>Aktivitas Course</h2>
              <p>Daftar course yang pernah kamu ikuti.</p>
            </div>
            <span>{historyData.length} Course</span>
          </div>

          <div className="history-course-list">
            {historyData.map((course) => (
              <article className="history-course-card" key={course.id}>
                <div className="history-course-top">
                  <div className="history-course-icon">📚</div>

                  <div className="history-course-info">
                    <span className="history-category">
                      {course.category}
                    </span>
                    <h3>{course.title}</h3>
                    <p>Instruktur: {course.instructor}</p>
                  </div>

                  <span
                    className={`history-status ${
                      course.progress === 100 ? "completed" : "ongoing"
                    }`}
                  >
                    {course.status}
                  </span>
                </div>

                <div className="history-progress-area">
                  <div className="history-progress-label">
                    <span>Progress Pembelajaran</span>
                    <strong>{course.progress}%</strong>
                  </div>

                  <div className="history-progress-track">
                    <div
                      className="history-progress-fill"
                      style={{ width: `${course.progress}%` }}
                    />
                  </div>
                </div>

                <div className="history-course-footer">
                  <span>Aktivitas terakhir: {course.lastActivity}</span>

                  <Link to={`/student/courses/${course.id}`}>
                    {course.progress === 100
                      ? "Lihat Course"
                      : "Lanjutkan Belajar"}{" "}
                    →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="history-section">
          <div className="history-section-heading">
            <div>
              <h2>Hasil Kuis</h2>
              <p>Nilai dari kuis yang telah kamu kerjakan.</p>
            </div>
            <span>{quizResults.length} Kuis</span>
          </div>

          <div className="history-quiz-list">
            {quizResults.map((quiz, index) => (
              <div className="history-quiz-row" key={index}>
                <div className="history-quiz-icon">📝</div>

                <div className="history-quiz-info">
                  <h3>{quiz.title}</h3>
                  <p>{quiz.courseTitle}</p>
                </div>

                <div className="history-quiz-score">
                  <strong>{quiz.score}</strong>
                  <span>/ 100</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
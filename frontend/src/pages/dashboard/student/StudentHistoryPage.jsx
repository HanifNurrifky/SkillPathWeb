import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { studentApi } from "../../../services/api";
import "./StudentHistoryPage.css";

export default function StudentHistoryPage() {
  const { user } = useAuth();

  const [enrollments, setEnrollments] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([studentApi.myEnrollments(), studentApi.myAttempts()])
      .then(([enrollmentList, attemptList]) => {
        setEnrollments(enrollmentList);
        setAttempts(attemptList);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const historyData = enrollments.map((item) => ({
    id: item.course_id,
    title: item.title,
    progress: Math.round(item.progress_percent),
    status: item.progress_percent >= 100 ? "Selesai" : "Sedang Berjalan",
  }));

  const quizResults = attempts; // sudah berurutan dari yang terbaru

  const completedCourses = historyData.filter(
    (course) => course.progress === 100
  ).length;

  const ongoingCourses = historyData.filter(
    (course) => course.progress < 100
  ).length;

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

        {loading && <p>Memuat data...</p>}
        {error && <p>Gagal memuat: {error}</p>}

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
                    <h3>{course.title}</h3>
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
                  <span>{course.status}</span>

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
            {quizResults.map((quiz) => (
              <div className="history-quiz-row" key={quiz.id}>
                <div className="history-quiz-icon">📝</div>

                <div className="history-quiz-info">
                  <h3>{quiz.quiz_title}</h3>
                  <p>{quiz.course_title}</p>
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
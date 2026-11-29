import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { studentApi } from "../../../services/api";
import "./StudentHistoryPage.css";

function formatDate(value) {
  return new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function StudentHistoryPage() {
  const { user } = useAuth();

  const [enrollments, setEnrollments] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    Promise.all([studentApi.enrollments(), studentApi.attempts()])
      .then(([enrollmentData, attemptData]) => {
        if (ignore) return;
        setEnrollments(enrollmentData);
        setAttempts(attemptData);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoadingData(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  const historyData = enrollments.map((enrollment) => {
    const progress = Math.round(enrollment.progress_percent);
    return {
      id: enrollment.course_id,
      title: enrollment.title,
      category: enrollment.category,
      progress,
      status:
        progress === 100
          ? "Selesai"
          : progress > 0
            ? "Sedang Berjalan"
            : "Belum Dimulai",
      enrolledAt: enrollment.enrolled_at,
      completedLessons: enrollment.completed_lessons,
      totalLessons: enrollment.total_lessons,
    };
  });

  const completedCourses = historyData.filter(
    (course) => course.progress === 100
  ).length;

  const ongoingCourses = historyData.filter(
    (course) => course.progress > 0 && course.progress < 100
  ).length;

  const quizResults = attempts.map((attempt) => ({
    id: attempt.id,
    title: attempt.quiz_title,
    courseTitle: attempt.course_title,
    score: attempt.score,
    passed: attempt.passed,
    submittedAt: attempt.submitted_at,
  }));

  // Rata-rata memakai nilai terbaik tiap kuis.
  const bestScoreByQuiz = new Map();
  attempts.forEach((attempt) => {
    const best = bestScoreByQuiz.get(attempt.quiz_id) ?? -1;
    if (attempt.score > best) bestScoreByQuiz.set(attempt.quiz_id, attempt.score);
  });
  const bestScores = [...bestScoreByQuiz.values()];
  const averageScore = bestScores.length
    ? Math.round(
        bestScores.reduce((total, value) => total + value, 0) /
          bestScores.length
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

          {error && <p role="alert">{error}</p>}
          {loadingData && <p>Memuat riwayat...</p>}
          {!loadingData && !error && historyData.length === 0 && (
            <p>Kamu belum mengikuti kursus apa pun.</p>
          )}

          <div className="history-course-list">
            {historyData.map((course) => (
              <article className="history-course-card" key={course.id}>
                <div className="history-course-top">
                  <div className="history-course-icon">📚</div>

                  <div className="history-course-info">
                    <span className="history-category">
                      {course.category || "Umum"}
                    </span>
                    <h3>{course.title}</h3>
                    <p>Terdaftar sejak {formatDate(course.enrolledAt)}</p>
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
                  <span>
                  {course.completedLessons} dari {course.totalLessons} materi selesai
                </span>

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
            {!loadingData && quizResults.length === 0 && (
              <p>Belum ada kuis yang dikerjakan.</p>
            )}
            {quizResults.map((quiz) => (
              <div className="history-quiz-row" key={quiz.id}>
                <div className="history-quiz-icon">📝</div>

                <div className="history-quiz-info">
                  <h3>{quiz.title}</h3>
                  <p>
                    {quiz.courseTitle} · {formatDate(quiz.submittedAt)} ·{" "}
                    {quiz.passed ? "Lulus" : "Belum lulus"}
                  </p>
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
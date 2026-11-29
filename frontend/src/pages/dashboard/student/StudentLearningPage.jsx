import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { studentApi } from "../../../services/api";
import "./StudentDashboard.css";
import "./StudentLearningPage.css";

export default function StudentLearningPage() {
  const { courseId, materialId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [course, setCourse] = useState(null);
  const [completedIds, setCompletedIds] = useState([]);
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Data course + progress: dimuat sekali per course.
  useEffect(() => {
    Promise.all([studentApi.course(courseId), studentApi.courseProgress(courseId)])
      .then(([courseData, progressData]) => {
        setCourse(courseData);
        setCompletedIds(progressData.completed_lesson_ids);
      })
      .catch((err) => setError(err.message));
  }, [courseId]);

  // Isi materi: dimuat ulang setiap pindah materi.
  // Backend menolak (404) kalau user belum enroll di course ini.
  useEffect(() => {
    setLoading(true);
    setError("");
    studentApi
      .lesson(materialId)
      .then(setLesson)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [materialId]);

  async function handleComplete() {
    try {
      await studentApi.completeLesson(lesson.id);
      setCompletedIds((previous) => [...previous, lesson.id]);
    } catch (err) {
      alert(err.message);
    }
  }

  if (loading || !course) {
    return error ? (
      <div className="learning-not-found">
        <h2>Materi tidak bisa dibuka</h2>
        <p>{error}</p>
        <Link to={`/student/courses/${courseId}`}>Kembali ke Detail Course</Link>
      </div>
    ) : (
      <p className="center-text">Memuat...</p>
    );
  }

  if (error || !lesson) {
    return (
      <div className="learning-not-found">
        <h2>Materi tidak bisa dibuka</h2>
        <p>Pastikan kamu sudah terdaftar di course ini.</p>
        <Link to={`/student/courses/${courseId}`}>Kembali ke Detail Course</Link>
      </div>
    );
  }

  const materials = course.modules.flatMap((module) =>
    module.lessons.map((item) => ({ ...item, moduleTitle: module.title }))
  );
  const currentIndex = materials.findIndex((item) => item.id === lesson.id);
  const previousMaterial = materials[currentIndex - 1];
  const nextMaterial = materials[currentIndex + 1];

  const isCompleted = completedIds.includes(lesson.id);
  const completedCount = materials.filter((m) =>
    completedIds.includes(m.id)
  ).length;
  const progress = materials.length
    ? Math.round((completedCount / materials.length) * 100)
    : 0;

  function openMaterial(material) {
    navigate(`/student/courses/${course.id}/learn/${material.id}`);
  }

  return (
    <div className="student-layout learning-page">
      <aside className="student-sidebar">
        <div className="student-brand">
          <div className="student-brand-icon">S</div>
          <h2>SkillPathWeb</h2>
        </div>

        <div className="student-sidebar-section">
          <p className="student-sidebar-label">MENU UTAMA</p>

          <Link to="/dashboard" className="student-nav-link">
            <span>▦</span>
            Dashboard
          </Link>

          <Link
            to="/dashboard"
            className="student-nav-link active"
          >
            <span>📚</span>
            Kursus Saya
          </Link>

          <Link
            to="/dashboard#course-catalog"
            className="student-nav-link"
          >
            <span>🔎</span>
            Jelajahi Course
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
        </div>
      </aside>

      <main className="student-main learning-main">
        <header className="learning-header">
          <div>
            <Link
              to={`/student/courses/${course.id}`}
              className="learning-back-link"
            >
              ← Kembali ke Detail Course
            </Link>
            <h1>{course.title}</h1>
            <p>Materi Pembelajaran</p>
          </div>

          <div className="learning-progress-summary">
            <span>Progress materi</span>
            <strong>{progress}%</strong>
          </div>
        </header>

        <div className="learning-progress-track">
          <div style={{ width: `${progress}%` }} />
        </div>

        <div className="learning-layout">
          <section className="learning-content">
            <div className="learning-material-heading">
              <div>
                <span className="learning-material-type">
                  {materials[currentIndex]?.moduleTitle}
                </span>
                <h2>{lesson.title}</h2>
              </div>

              {isCompleted && (
                <span className="learning-completed-badge">
                  ✓ Selesai
                </span>
              )}
            </div>

            <div className="learning-description">
              <h3>Isi Materi</h3>
              <p style={{ whiteSpace: "pre-wrap" }}>
                {lesson.content || "Isi materi belum ditambahkan."}
              </p>
            </div>

            {lesson.quizzes.length > 0 && (
              <div className="learning-description">
                <h3>Kuis untuk materi ini</h3>
                {lesson.quizzes.map((quiz) => (
                  <p key={quiz.id}>
                    <Link to={`/student/courses/${course.id}/quiz/${quiz.id}`}>
                      📝 {quiz.title} →
                    </Link>
                  </p>
                ))}
              </div>
            )}

            <div className="learning-actions">
              {previousMaterial ? (
                <button
                  className="learning-secondary-button"
                  onClick={() => openMaterial(previousMaterial)}
                >
                  ← Materi Sebelumnya
                </button>
              ) : (
                <span />
              )}

              <button
                className="learning-complete-button"
                onClick={handleComplete}
                disabled={isCompleted}
              >
                {isCompleted ? "✓ Sudah Selesai" : "Tandai Selesai"}
              </button>

              {nextMaterial ? (
                <button
                  className="learning-primary-button"
                  onClick={() => openMaterial(nextMaterial)}
                >
                  Materi Berikutnya →
                </button>
              ) : (
                <Link
                  to={`/student/courses/${course.id}`}
                  className="learning-primary-button"
                >
                  Selesaikan Course
                </Link>
              )}
            </div>
          </section>

          <aside className="learning-material-sidebar">
            <div className="learning-list-heading">
              <h3>Daftar Materi</h3>
              <span>
                {completedCount}/{materials.length} selesai
              </span>
            </div>

            <div className="learning-material-list">
              {materials.map((material, index) => {
                const completed = completedIds.includes(material.id);
                const active = material.id === lesson.id;

                return (
                  <button
                    key={material.id}
                    className={`learning-material-item ${
                      active ? "active" : ""
                    }`}
                    onClick={() => openMaterial(material)}
                  >
                    <span className="learning-material-number">
                      {completed ? "✓" : index + 1}
                    </span>

                    <span className="learning-material-info">
                      <strong>{material.title}</strong>
                      <small>{material.moduleTitle}</small>
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

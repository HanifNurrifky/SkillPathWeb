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
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Daftar materi kursus + status selesai (dimuat sekali per kursus).
  useEffect(() => {
    let ignore = false;
    setCourse(null);

    studentApi
      .course(courseId)
      .then((data) => {
        if (ignore) return;
        setCourse(data);
        setCompletedIds(
          data.modules.flatMap((module) =>
            module.lessons
              .filter((item) => item.is_completed)
              .map((item) => item.id)
          )
        );
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });

    return () => {
      ignore = true;
    };
  }, [courseId]);

  // Isi materi yang sedang dibuka.
  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setLesson(null);
    setError("");

    studentApi
      .lesson(materialId)
      .then((data) => {
        if (!ignore) setLesson(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [materialId]);

  if (!course) {
    return (
      <div className="learning-not-found">
        {error ? (
          <>
            <h2>Course tidak ditemukan</h2>
            <p>{error}</p>
            <Link to="/dashboard">Kembali ke Dashboard</Link>
          </>
        ) : (
          <p>Memuat course...</p>
        )}
      </div>
    );
  }

  const materials = course.modules.flatMap((module) =>
    module.lessons.map((item) => ({ ...item, moduleTitle: module.title }))
  );
  const currentIndex = materials.findIndex(
    (item) => String(item.id) === materialId
  );

  if (currentIndex === -1) {
    return (
      <div className="learning-not-found">
        <h2>Materi tidak ditemukan</h2>
        <Link to={`/student/courses/${course.id}`}>
          Kembali ke Detail Course
        </Link>
      </div>
    );
  }

  const currentMaterial = materials[currentIndex];
  const isCompleted = completedIds.includes(currentMaterial.id);
  const completedCount = completedIds.length;
  const progress = materials.length
    ? Math.round((completedCount / materials.length) * 100)
    : 0;

  async function handleComplete() {
    if (isCompleted || saving) return;
    setSaving(true);
    setError("");
    try {
      await studentApi.completeLesson(currentMaterial.id);
      setCompletedIds((previous) => [...previous, currentMaterial.id]);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function openMaterial(material) {
    navigate(`/student/courses/${course.id}/learn/${material.id}`);
  }

  const previousMaterial = materials[currentIndex - 1];
  const nextMaterial = materials[currentIndex + 1];

  return (
    <div className="student-dashboard learning-page">
      <aside className="student-sidebar">
        <div className="sidebar-brand">
          <h2>SkillPath</h2>
          <span>Learning Platform</span>
        </div>

        <nav className="sidebar-menu">
          <Link to="/dashboard" className="sidebar-link">
            <span>▦</span>
            Dashboard
          </Link>

          <Link to="/dashboard#my-courses" className="sidebar-link">
            <span>▤</span>
            Kursus Saya
          </Link>

          <Link to="/dashboard#course-catalog" className="sidebar-link">
            <span>⌕</span>
            Jelajahi Course
          </Link>
        </nav>

        <div className="sidebar-profile">
          <div className="profile-avatar">
            {user?.username?.charAt(0).toUpperCase() || "S"}
          </div>
          <div>
            <strong>{user?.username || "Student"}</strong>
            <span>Peserta</span>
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
            <p>{course.category || "Umum"} · Materi Pembelajaran</p>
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
                  {currentMaterial.moduleTitle}
                </span>
                <h2>{currentMaterial.title}</h2>
              </div>

              {isCompleted && (
                <span className="learning-completed-badge">✓ Selesai</span>
              )}
            </div>

            {error && <p role="alert">{error}</p>}

            <div className="learning-description">
              <h3>Isi Materi</h3>
              {loading ? (
                <p>Memuat materi...</p>
              ) : (
                <div style={{ whiteSpace: "pre-wrap" }}>
                  {lesson?.content || "Materi ini belum memiliki isi."}
                </div>
              )}
            </div>

            {lesson && lesson.quizzes.length > 0 && (
              <div className="learning-description">
                <h3>Kuis untuk Materi Ini</h3>
                {lesson.quizzes.map((quiz) => (
                  <p key={quiz.id}>
                    <Link
                      to={`/student/courses/${course.id}/quiz/${quiz.id}`}
                    >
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
                disabled={isCompleted || saving}
              >
                {isCompleted
                  ? "✓ Sudah Selesai"
                  : saving
                    ? "Menyimpan..."
                    : "Tandai Selesai"}
              </button>

              <Link
                to={`/student/courses/${course.id}/ai?lesson=${currentMaterial.id}`}
                className="learning-secondary-button"
              >
                ✦ Tanya PathAI
              </Link>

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
                const active = material.id === currentMaterial.id;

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

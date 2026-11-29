import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { studentApi } from "../../../services/api";
import "./StudentDashboard.css";
import "./StudentCourseDetail.css";

export default function StudentCourseDetail() {
  const { id } = useParams();
  const { user } = useAuth();

  const [course, setCourse] = useState(null);
  const [progress, setProgress] = useState({
    enrolled: false,
    completed_lesson_ids: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([studentApi.course(id), studentApi.courseProgress(id)])
      .then(([courseData, progressData]) => {
        setCourse(courseData);
        setProgress(progressData);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleEnroll() {
    try {
      await studentApi.enroll(id);
      setProgress(await studentApi.courseProgress(id));
    } catch (err) {
      alert(err.message);
    }
  }

  if (loading) {
    return <p className="center-text">Memuat...</p>;
  }

  if (error || !course) {
    return (
      <div className="student-detail-not-found">
        <h2>Course tidak ditemukan</h2>
        <p>{error || "Kursus yang kamu cari tidak tersedia."}</p>
        <Link to="/dashboard">Kembali ke Dashboard</Link>
      </div>
    );
  }

  // Backend: course -> modules -> lessons. Di UI, lesson disebut "materi".
  const materials = course.modules.flatMap((module) =>
    module.lessons.map((lesson) => ({
      id: lesson.id,
      title: lesson.title,
      moduleTitle: module.title,
      completed: progress.completed_lesson_ids.includes(lesson.id),
    }))
  );

  const quizzes = course.modules.flatMap((module) =>
    module.lessons.flatMap((lesson) =>
      lesson.quizzes.map((quiz) => ({ ...quiz, lessonTitle: lesson.title }))
    )
  );

  const completedMaterials = materials.filter((m) => m.completed).length;
  const progressPercentage = materials.length
    ? Math.round((completedMaterials / materials.length) * 100)
    : 0;

  const nextMaterial = materials.find((m) => !m.completed) || materials[0];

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

      {/* MAIN CONTENT */}
      <main className="student-main">
        <header className="student-header">
          <div>
            <h1>Detail Course</h1>
            <p>Informasi dan materi pembelajaran.</p>
          </div>

          <div className="student-header-profile">
            <div className="student-profile-avatar">
              {(user?.username || "S").charAt(0).toUpperCase()}
            </div>
            <span>{user?.username || "Peserta"}</span>
          </div>
        </header>

        <Link to="/dashboard" className="student-detail-back">
          ← Kembali ke Dashboard
        </Link>

        {/* COURSE INFORMATION */}
        <section className="student-detail-hero">
          <div className="student-detail-hero-content">
            <h2>{course.title}</h2>

            <p>{course.description}</p>

            <div className="student-detail-meta">
              <span>📦 {course.modules.length} modul</span>
              <span>📘 {materials.length} materi</span>
              <span>📝 {quizzes.length} kuis</span>
            </div>
          </div>

          <div className="student-detail-hero-icon">📘</div>
        </section>

        {/* PROGRESS */}
        <section className="student-detail-progress">
          <div className="student-detail-progress-heading">
            <div>
              <h3>Progress Pembelajaran</h3>
              <p>
                {completedMaterials} dari {materials.length} materi
                telah diselesaikan
              </p>
            </div>

            <strong>{progressPercentage}%</strong>
          </div>

          <div className="student-progress-track">
            <div
              className="student-progress-fill"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </section>

        {/* MATERIAL LIST */}
        <section className="student-detail-materials">
          <div className="student-section-heading">
            <div>
              <h2>Materi Pembelajaran</h2>
              <p>
                Pelajari materi secara berurutan untuk menyelesaikan course.
              </p>
            </div>

            <span className="student-section-count">
              {materials.length} Materi
            </span>
          </div>

          <div className="student-material-list">
            {materials.length === 0 && (
              <p className="student-empty-message">
                Materi untuk course ini belum tersedia.
              </p>
            )}

            {materials.map((material, index) => (
              <div className="student-material-item" key={material.id}>
                <div className="student-material-number">
                  {material.completed ? "✓" : index + 1}
                </div>

                <div className="student-material-information">
                  <h3>{material.title}</h3>

                  <div className="student-material-meta">
                    <span>{material.moduleTitle}</span>
                  </div>
                </div>

                <div className="student-material-action">
                  <span
                    className={
                      material.completed
                        ? "material-completed"
                        : "material-pending"
                    }
                  >
                    {material.completed ? "Selesai" : "Belum dipelajari"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* QUIZ LIST */}
        <section className="student-detail-quizzes">
          <div className="student-section-heading">
            <div>
              <h2>Kuis dan Evaluasi</h2>
              <p>
                Uji pemahamanmu melalui kuis yang tersedia pada course ini.
              </p>
            </div>

            <span className="student-section-count">
              {quizzes.length} Kuis
            </span>
          </div>

          <div className="student-quiz-list">
            {quizzes.map((quiz) => (
              <div className="student-quiz-item" key={quiz.id}>
                <div className="student-quiz-icon">📝</div>

                <div className="student-quiz-information">
                  <h3>{quiz.title}</h3>
                  <p>Materi: {quiz.lessonTitle}</p>
                </div>

                <div className="student-quiz-action">
                  {progress.enrolled && (
                    <Link
                      to={`/student/courses/${id}/quiz/${quiz.id}`}
                      className="student-quiz-button"
                    >
                      Kerjakan Kuis →
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* COURSE ACTION */}
        <section className="student-detail-action">
          {progress.enrolled ? (
            <>
              <div>
                <h3>Siap melanjutkan pembelajaran?</h3>
                <p>
                  Buka materi untuk mulai belajar dan menyelesaikan course.
                </p>
              </div>

              {nextMaterial && (
                <Link
                  to={`/student/courses/${id}/learn/${nextMaterial.id}`}
                  className="student-primary-button"
                >
                  Mulai Belajar
                </Link>
              )}
              <Link
                to={`/student/courses/${id}/ai`}
                className="student-ai-button"
              >
                ✦ Tanya AI tentang Course Ini
              </Link>
            </>
          ) : (
            <>
              <div>
                <h3>Kamu belum terdaftar di course ini</h3>
                <p>Daftar dulu untuk membuka materi dan kuis.</p>
              </div>

              <button
                className="student-primary-button"
                onClick={handleEnroll}
              >
                Daftar Course
              </button>
            </>
          )}
        </section>
      </main>
    </div>
  );
}

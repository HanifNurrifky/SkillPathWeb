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
  const [loadingCourse, setLoadingCourse] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    setLoadingCourse(true);
    setError("");

    studentApi
      .course(id)
      .then((data) => {
        if (!ignore) setCourse(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoadingCourse(false);
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  if (loadingCourse) {
    return (
      <div className="student-detail-not-found">
        <p>Memuat course...</p>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="student-detail-not-found">
        <h2>Course tidak ditemukan</h2>
        <p>{error || "Kursus yang kamu cari tidak tersedia."}</p>
        <Link to="/dashboard">Kembali ke Dashboard</Link>
      </div>
    );
  }

  // Materi dari semua modul dijadikan satu daftar berurutan.
  const materials = course.modules.flatMap((module) =>
    module.lessons.map((lesson) => ({
      id: lesson.id,
      title: lesson.title,
      moduleTitle: module.title,
      completed: lesson.is_completed,
    }))
  );

  const completedMaterials = materials.filter(
    (material) => material.completed
  ).length;

  const progressPercentage = materials.length
    ? Math.round((completedMaterials / materials.length) * 100)
    : 0;

  const nextMaterial =
    materials.find((material) => !material.completed) || materials[0];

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
            <span className="student-course-category">
              {course.category || "Umum"}
            </span>

            <h2>{course.title}</h2>

            <p>{course.description}</p>

            <div className="student-detail-meta">
              <span>📚 {materials.length} materi</span>
              <span>📝 {course.quizzes.length} kuis</span>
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
            {materials.map((material, index) => (
              <div className="student-material-item" key={material.id}>
                <div className="student-material-number">
                  {material.completed ? "✓" : index + 1}
                </div>

                <div className="student-material-information">
                  <h3>{material.title}</h3>
                  <p>{material.moduleTitle}</p>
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
                  <Link
                    to={`/student/courses/${id}/learn/${material.id}`}
                    className="student-quiz-button"
                  >
                    Buka →
                  </Link>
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
            {course.quizzes.length} Kuis
            </span>
        </div>

        <div className="student-quiz-list">
            {course.quizzes.length === 0 && (
              <p className="student-empty-message">Belum ada kuis pada course ini.</p>
            )}
            {course.quizzes.map((quiz) => (
            <div className="student-quiz-item" key={quiz.id}>
                <div className="student-quiz-icon">
                📝
                </div>

                <div className="student-quiz-information">
                <h3>{quiz.title}</h3>
                <p>Materi: {quiz.lesson_title}</p>

                <div className="student-quiz-meta">
                    <span>{quiz.question_count} Soal</span>
                    <span>Nilai lulus: {quiz.passing_score}</span>
                    <span>
                      {quiz.best_score !== null
                        ? `Nilai terbaik: ${quiz.best_score}`
                        : "Belum dikerjakan"}
                    </span>
                </div>
                </div>

                <div className="student-quiz-action">
                <Link
                    to={`/student/courses/${id}/quiz/${quiz.id}`}
                    className="student-quiz-button"
                >
                    Kerjakan Kuis →
                </Link>
                </div>
            </div>
            ))}
        </div>
        </section>


        {/* COURSE ACTION */}
        <section className="student-detail-action">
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
                {completedMaterials > 0 ? "Lanjutkan Belajar" : "Mulai Belajar"}
              </Link>
            )}
            <Link
                to={`/student/courses/${id}/ai`}
                className="student-ai-button"
                >
                ✦ Tanya AI tentang Course Ini
            </Link>
        </section>
      </main>
    </div>
  );
}

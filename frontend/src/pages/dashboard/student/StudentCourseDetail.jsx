
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import "./StudentDashboard.css";
import "./StudentCourseDetail.css";

const courseData = {
  1: {
    title: "Web Development",
    category: "Programming",
    level: "Pemula",
    duration: "8 Minggu",
    instructor: "Admin SkillPath",
    description:
      "Pelajari dasar pengembangan website mulai dari HTML, CSS, JavaScript, hingga membangun website yang responsif dan interaktif.",
    progress: 65,
    materials: [
      {
        id: 1,
        title: "Pengenalan Web Development",
        description: "Memahami konsep dasar website dan cara kerjanya.",
        type: "Video",
        duration: "15 menit",
        completed: true,
      },
      {
        id: 2,
        title: "Dasar HTML",
        description: "Mempelajari struktur dokumen HTML dan elemen dasarnya.",
        type: "PDF",
        duration: "20 menit",
        completed: true,
      },
      {
        id: 3,
        title: "Styling dengan CSS",
        description: "Mempelajari cara mengatur tampilan halaman website.",
        type: "Video",
        duration: "30 menit",
        completed: false,
      },
      {
        id: 4,
        title: "Dasar JavaScript",
        description: "Mengenal variabel, fungsi, kondisi, dan perulangan.",
        type: "Video",
        duration: "35 menit",
        completed: false,
      },
      {
        id: 5,
        title: "Membangun Website Sederhana",
        description: "Menerapkan HTML, CSS, dan JavaScript dalam proyek.",
        type: "Praktik",
        duration: "60 menit",
        completed: false,
      },
    ],
    quizzes: [
        {
            id: 1,
            title: "Quiz Dasar Web Development",
            description: "Evaluasi pemahaman HTML, CSS, dan JavaScript.",
            questions: 5,
            duration: "20 menit",
            status: "Tersedia",
        },
    ],
  },

  2: {
    title: "Python Programming",
    category: "Programming",
    level: "Pemula",
    duration: "6 Minggu",
    instructor: "Admin SkillPath",
    description:
      "Pelajari dasar pemrograman Python, mulai dari sintaks, tipe data, percabangan, perulangan, hingga pemecahan masalah sederhana.",
    progress: 30,
    materials: [
      {
        id: 1,
        title: "Pengenalan Python",
        description: "Mengenal Python dan persiapan lingkungan pemrograman.",
        type: "Video",
        duration: "15 menit",
        completed: true,
      },
      {
        id: 2,
        title: "Variabel dan Tipe Data",
        description: "Memahami variabel, string, integer, dan tipe data lainnya.",
        type: "PDF",
        duration: "25 menit",
        completed: false,
      },
      {
        id: 3,
        title: "Percabangan dan Perulangan",
        description: "Menggunakan if, for, dan while dalam Python.",
        type: "Video",
        duration: "35 menit",
        completed: false,
      },
    ],
    quizzes: [
        {
            id: 2,
            title: "Quiz Dasar Python",
            description: "Evaluasi pemahaman dasar bahasa pemrograman Python.",
            questions: 3,
            duration: "15 menit",
            status: "Tersedia",
        },
    ],
  },
};

export default function StudentCourseDetail() {
  const { id } = useParams();
  const { user } = useAuth();

  const course = courseData[id];

  if (!course) {
    return (
      <div className="student-detail-not-found">
        <h2>Course tidak ditemukan</h2>
        <p>Kursus yang kamu cari tidak tersedia.</p>
        <Link to="/dashboard">Kembali ke Dashboard</Link>
      </div>
    );
  }

  const completedMaterials = course.materials.filter(
    (material) => material.completed
  ).length;

  const progressPercentage = Math.round(
    (completedMaterials / course.materials.length) * 100
  );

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
              {course.category}
            </span>

            <h2>{course.title}</h2>

            <p>{course.description}</p>

            <div className="student-detail-meta">
              <span>📊 {course.level}</span>
              <span>🕒 {course.duration}</span>
              <span>👨‍🏫 {course.instructor}</span>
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
                {completedMaterials} dari {course.materials.length} materi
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
              {course.materials.length} Materi
            </span>
          </div>

          <div className="student-material-list">
            {course.materials.map((material, index) => (
              <div className="student-material-item" key={material.id}>
                <div className="student-material-number">
                  {material.completed ? "✓" : index + 1}
                </div>

                <div className="student-material-information">
                  <h3>{material.title}</h3>
                  <p>{material.description}</p>

                  <div className="student-material-meta">
                    <span>{material.type}</span>
                    <span>{material.duration}</span>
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
            {course.quizzes.length} Kuis
            </span>
        </div>

        <div className="student-quiz-list">
            {course.quizzes.map((quiz) => (
            <div className="student-quiz-item" key={quiz.id}>
                <div className="student-quiz-icon">
                📝
                </div>

                <div className="student-quiz-information">
                <h3>{quiz.title}</h3>
                <p>{quiz.description}</p>

                <div className="student-quiz-meta">
                    <span>{quiz.questions} Soal</span>
                    <span>{quiz.duration}</span>
                    <span>{quiz.status}</span>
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

            <Link
                to={`/student/courses/${id}/learn/${
                    course.materials.find((material) => !material.completed)?.id ||
                    course.materials[0].id
                }`}
                className="student-primary-button"
                >
                Mulai Belajar
            </Link>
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

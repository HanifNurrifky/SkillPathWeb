
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import "./StudentDashboard.css";
import "./StudentLearningPage.css";

const courses = [
  {
    id: "1",
    title: "Web Development",
    category: "Programming",
    materials: [
      {
        id: "1",
        title: "Pengenalan Web Development",
        type: "Video",
        duration: "15 menit",
        description:
          "Mengenal konsep dasar web development, cara kerja website, serta teknologi yang digunakan untuk membangun sebuah website.",
      },
      {
        id: "2",
        title: "Dasar HTML",
        type: "PDF",
        duration: "20 menit",
        description:
          "Mempelajari struktur dokumen HTML, elemen, tag, dan atribut yang digunakan untuk membangun halaman web.",
      },
      {
        id: "3",
        title: "Styling dengan CSS",
        type: "Video",
        duration: "30 menit",
        description:
          "Mempelajari cara mengatur tampilan website menggunakan CSS, termasuk warna, ukuran, layout, dan responsive design.",
      },
      {
        id: "4",
        title: "Dasar JavaScript",
        type: "Video",
        duration: "35 menit",
        description:
          "Mengenal JavaScript sebagai bahasa pemrograman untuk menambahkan interaksi pada halaman website.",
      },
      {
        id: "5",
        title: "Membangun Website Sederhana",
        type: "Praktik",
        duration: "60 menit",
        description:
          "Menerapkan HTML, CSS, dan JavaScript untuk membuat sebuah website sederhana.",
      },
    ],
  },
  {
    id: "2",
    title: "Python Programming",
    category: "Programming",
    materials: [
      {
        id: "1",
        title: "Pengenalan Python",
        type: "Video",
        duration: "15 menit",
        description:
          "Mengenal bahasa pemrograman Python, karakteristiknya, serta contoh penerapannya.",
      },
      {
        id: "2",
        title: "Variabel dan Tipe Data",
        type: "PDF",
        duration: "25 menit",
        description:
          "Mempelajari variabel, tipe data dasar, dan cara menyimpan serta mengolah data menggunakan Python.",
      },
      {
        id: "3",
        title: "Percabangan dan Perulangan",
        type: "Video",
        duration: "35 menit",
        description:
          "Memahami penggunaan if-else, for, dan while untuk mengatur alur program Python.",
      },
    ],
  },
];

export default function StudentLearningPage() {
  const { courseId, materialId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const course = courses.find((item) => item.id === courseId);

  const [completedMaterials, setCompletedMaterials] = useState([]);

  if (!course) {
    return (
      <div className="learning-not-found">
        <h2>Course tidak ditemukan</h2>
        <Link to="/dashboard">Kembali ke Dashboard</Link>
      </div>
    );
  }

  const currentIndex = course.materials.findIndex(
    (item) => item.id === materialId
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

  const currentMaterial = course.materials[currentIndex];
  const isCompleted = completedMaterials.includes(currentMaterial.id);

  const completedCount = completedMaterials.length;
  const progress = Math.round(
    (completedCount / course.materials.length) * 100
  );

  function handleComplete() {
    if (!isCompleted) {
      setCompletedMaterials((previous) => [
        ...previous,
        currentMaterial.id,
      ]);
    }
  }

  function openMaterial(material) {
    navigate(
      `/student/courses/${course.id}/learn/${material.id}`
    );
  }

  const previousMaterial = course.materials[currentIndex - 1];
  const nextMaterial = course.materials[currentIndex + 1];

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

          <Link
            to="/dashboard#my-courses"
            className="sidebar-link"
          >
            <span>▤</span>
            Kursus Saya
          </Link>

          <Link
            to="/dashboard#explore-courses"
            className="sidebar-link"
          >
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
            <p>{course.category} · Materi Pembelajaran</p>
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
                  {currentMaterial.type}
                </span>
                <h2>{currentMaterial.title}</h2>
                <p>{currentMaterial.duration}</p>
              </div>

              {isCompleted && (
                <span className="learning-completed-badge">
                  ✓ Selesai
                </span>
              )}
            </div>

            <div className="learning-viewer">
              {currentMaterial.type === "Video" && (
                <div className="learning-placeholder">
                  <div className="learning-play-icon">▶</div>
                  <h3>Video Pembelajaran</h3>
                  <p>
                    Video materi akan ditampilkan di area ini setelah
                    file atau URL video tersedia.
                  </p>
                </div>
              )}

              {currentMaterial.type === "PDF" && (
                <div className="learning-placeholder">
                  <div className="learning-file-icon">PDF</div>
                  <h3>Dokumen Pembelajaran</h3>
                  <p>
                    Dokumen PDF akan ditampilkan di area ini setelah
                    file materi diunggah oleh admin.
                  </p>
                </div>
              )}

              {currentMaterial.type === "Praktik" && (
                <div className="learning-placeholder">
                  <div className="learning-file-icon">⌨</div>
                  <h3>Praktik Pembelajaran</h3>
                  <p>
                    Instruksi dan tugas praktik akan ditampilkan di
                    area ini.
                  </p>
                </div>
              )}
            </div>

            <div className="learning-description">
              <h3>Deskripsi Materi</h3>
              <p>{currentMaterial.description}</p>
            </div>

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
                {completedCount}/{course.materials.length} selesai
              </span>
            </div>

            <div className="learning-material-list">
              {course.materials.map((material, index) => {
                const completed = completedMaterials.includes(material.id);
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
                      <small>
                        {material.type} · {material.duration}
                      </small>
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


import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import "./CourseDetail.css";

const initialMaterials = [
  {
    id: 1,
    title: "Pengenalan Web Development",
    type: "PDF",
    date: "28 November 2026",
  },
  {
    id: 2,
    title: "Dasar HTML dan Struktur Website",
    type: "Video",
    date: "28 November 2026",
  },
  {
    id: 3,
    title: "Dasar CSS dan Styling",
    type: "PDF",
    date: "28 November 2026",
  },
];

const initialQuizzes = [
  {
    id: 1,
    title: "Quiz HTML Dasar",
    questions: 10,
    duration: 20,
  },
  {
    id: 2,
    title: "Quiz CSS Dasar",
    questions: 15,
    duration: 30,
  },
];

const initialStudents = [
  { id: 1, name: "Andi Saputra", email: "andi@example.com" },
  { id: 2, name: "Budi Santoso", email: "budi@example.com" },
  { id: 3, name: "Citra Amelia", email: "citra@example.com" },
  { id: 4, name: "Dimas Pratama", email: "dimas@example.com" },
];

export default function CourseDetail() {
  const { id } = useParams();

  const [activeTab, setActiveTab] = useState("materials");
  const [materials, setMaterials] = useState(initialMaterials);
  const [quizzes, setQuizzes] = useState(initialQuizzes);
  const [students, setStudents] = useState(initialStudents);

  const [showMaterialForm, setShowMaterialForm] = useState(false);
  const [showQuizForm, setShowQuizForm] = useState(false);

  const [materialTitle, setMaterialTitle] = useState("");
  const [materialType, setMaterialType] = useState("PDF");

  const [quizTitle, setQuizTitle] = useState("");
  const [quizQuestions, setQuizQuestions] = useState(10);
  const [quizDuration, setQuizDuration] = useState(20);

  // Dummy data course untuk keperluan preview.
  const course = {
    id,
    title: id === "2" ? "Python Programming" : "Web Development",
    category: id === "2" ? "Programming" : "Programming",
    description:
      "Course ini dirancang untuk membantu peserta memahami materi secara bertahap melalui pembelajaran dan evaluasi.",
    status: "Published",
  };

  function addMaterial(event) {
    event.preventDefault();

    setMaterials((previous) => [
      ...previous,
      {
        id: Date.now(),
        title: materialTitle,
        type: materialType,
        date: new Date().toLocaleDateString("id-ID"),
      },
    ]);

    setMaterialTitle("");
    setMaterialType("PDF");
    setShowMaterialForm(false);
  }

  function deleteMaterial(materialId) {
    if (!window.confirm("Hapus materi ini?")) return;

    setMaterials((previous) =>
      previous.filter((item) => item.id !== materialId)
    );
  }

  function addQuiz(event) {
    event.preventDefault();

    setQuizzes((previous) => [
      ...previous,
      {
        id: Date.now(),
        title: quizTitle,
        questions: Number(quizQuestions),
        duration: Number(quizDuration),
      },
    ]);

    setQuizTitle("");
    setQuizQuestions(10);
    setQuizDuration(20);
    setShowQuizForm(false);
  }

  function deleteQuiz(quizId) {
    if (!window.confirm("Hapus kuis ini?")) return;

    setQuizzes((previous) =>
      previous.filter((quiz) => quiz.id !== quizId)
    );
  }

  function removeStudent(studentId) {
    if (!window.confirm("Keluarkan peserta ini dari course?")) return;

    setStudents((previous) =>
      previous.filter((student) => student.id !== studentId)
    );
  }

  return (
    <div className="course-detail-page">
      <header className="detail-header">
        <div>
          <Link to="/preview/courses" className="detail-back-link">
            ← Kembali ke Course Management
          </Link>

          <h1>{course.title}</h1>
          <p>{course.description}</p>
        </div>

        <span className="detail-status">{course.status}</span>
      </header>

      <section className="detail-info-grid">
        <div className="detail-info-card">
          <span>Kategori</span>
          <strong>{course.category}</strong>
        </div>

        <div className="detail-info-card">
          <span>Total Materi</span>
          <strong>{materials.length}</strong>
        </div>

        <div className="detail-info-card">
          <span>Total Kuis</span>
          <strong>{quizzes.length}</strong>
        </div>

        <div className="detail-info-card">
          <span>Total Peserta</span>
          <strong>{students.length}</strong>
        </div>
      </section>

      <section className="course-content-panel">
        <div className="detail-tabs">
          <button
            className={activeTab === "materials" ? "active" : ""}
            onClick={() => setActiveTab("materials")}
          >
            <span>Materi</span>
          </button>

          <button
            className={activeTab === "quizzes" ? "active" : ""}
            onClick={() => setActiveTab("quizzes")}
          >
            <span>Kuis</span>
          </button>

          <button
            className={activeTab === "students" ? "active" : ""}
            onClick={() => setActiveTab("students")}
          >
            <span>Peserta</span>
          </button>
        </div>

        {/* TAB MATERI */}
        {activeTab === "materials" && (
          <div className="detail-tab-content">
            <div className="detail-section-heading">
              <div>
                <h2>Materi Pembelajaran</h2>
                <p>Kelola materi yang dapat dipelajari peserta.</p>
              </div>

              <button
                className="detail-primary-button"
                onClick={() => setShowMaterialForm(!showMaterialForm)}
              >
                + Tambah Materi
              </button>
            </div>

            {showMaterialForm && (
              <form className="detail-form" onSubmit={addMaterial}>
                <h3>Tambah Materi Baru</h3>

                <label htmlFor="materialTitle">Nama Materi</label>
                <input
                  id="materialTitle"
                  value={materialTitle}
                  onChange={(event) => setMaterialTitle(event.target.value)}
                  placeholder="Masukkan nama materi"
                  required
                />

                <label htmlFor="materialType">Jenis Materi</label>
                <select
                  id="materialType"
                  value={materialType}
                  onChange={(event) => setMaterialType(event.target.value)}
                >
                  <option value="PDF">PDF</option>
                  <option value="Video">Video</option>
                  <option value="Link">Link</option>
                </select>

                <div className="detail-form-actions">
                  <button
                    type="button"
                    className="detail-cancel-button"
                    onClick={() => setShowMaterialForm(false)}
                  >
                    Batal
                  </button>
                  <button type="submit" className="detail-primary-button">
                    Simpan Materi
                  </button>
                </div>
              </form>
            )}

            <div className="detail-item-list">
              {materials.map((material, index) => (
                <div className="detail-list-item" key={material.id}>
                  <div className="detail-item-icon">
                    {material.type === "Video" ? "▶" : "📄"}
                  </div>

                  <div className="detail-item-info">
                    <strong>
                      {index + 1}. {material.title}
                    </strong>
                    <span>
                      {material.type} · {material.date}
                    </span>
                  </div>

                  <button
                    className="detail-delete-button"
                    onClick={() => deleteMaterial(material.id)}
                  >
                    Hapus
                  </button>
                </div>
              ))}

              {materials.length === 0 && (
                <p className="detail-empty">Belum ada materi pembelajaran.</p>
              )}
            </div>
          </div>
        )}

        {/* TAB KUIS */}
        {activeTab === "quizzes" && (
          <div className="detail-tab-content">
            <div className="detail-section-heading">
              <div>
                <h2>Kuis dan Evaluasi</h2>
                <p>Kelola kuis untuk mengukur pemahaman peserta.</p>
              </div>

              <button
                className="detail-primary-button"
                onClick={() => setShowQuizForm(!showQuizForm)}
              >
                + Tambah Kuis
              </button>
            </div>

            {showQuizForm && (
              <form className="detail-form" onSubmit={addQuiz}>
                <h3>Tambah Kuis Baru</h3>

                <label htmlFor="quizTitle">Nama Kuis</label>
                <input
                  id="quizTitle"
                  value={quizTitle}
                  onChange={(event) => setQuizTitle(event.target.value)}
                  placeholder="Masukkan nama kuis"
                  required
                />

                <label htmlFor="quizQuestions">Jumlah Pertanyaan</label>
                <input
                  id="quizQuestions"
                  type="number"
                  min="1"
                  value={quizQuestions}
                  onChange={(event) => setQuizQuestions(event.target.value)}
                  required
                />

                <label htmlFor="quizDuration">Durasi (menit)</label>
                <input
                  id="quizDuration"
                  type="number"
                  min="1"
                  value={quizDuration}
                  onChange={(event) => setQuizDuration(event.target.value)}
                  required
                />

                <div className="detail-form-actions">
                  <button
                    type="button"
                    className="detail-cancel-button"
                    onClick={() => setShowQuizForm(false)}
                  >
                    Batal
                  </button>
                  <button type="submit" className="detail-primary-button">
                    Simpan Kuis
                  </button>
                </div>
              </form>
            )}

            <div className="detail-item-list">
              {quizzes.map((quiz) => (
                <div className="detail-list-item" key={quiz.id}>
                  <div className="detail-item-icon">❓</div>

                  <div className="detail-item-info">
                    <strong>{quiz.title}</strong>
                    <span>
                      {quiz.questions} pertanyaan · {quiz.duration} menit
                    </span>
                  </div>

                  <button
                    className="detail-delete-button"
                    onClick={() => deleteQuiz(quiz.id)}
                  >
                    Hapus
                  </button>
                </div>
              ))}

              {quizzes.length === 0 && (
                <p className="detail-empty">Belum ada kuis.</p>
              )}
            </div>
          </div>
        )}

        {/* TAB PESERTA */}
        {activeTab === "students" && (
          <div className="detail-tab-content">
            <div className="detail-section-heading">
              <div>
                <h2>Peserta Course</h2>
                <p>Daftar mahasiswa yang mengikuti course ini.</p>
              </div>
            </div>

            <div className="detail-table-wrapper">
              <table className="detail-table">
                <thead>
                  <tr>
                    <th>Nama Peserta</th>
                    <th>Email</th>
                    <th>Aksi</th>
                  </tr>
                </thead>

                <tbody>
                  {students.map((student) => (
                    <tr key={student.id}>
                      <td>
                        <strong>{student.name}</strong>
                      </td>
                      <td>{student.email}</td>
                      <td>
                        <button
                          className="detail-delete-button"
                          onClick={() => removeStudent(student.id)}
                        >
                          Keluarkan
                        </button>
                      </td>
                    </tr>
                  ))}

                  {students.length === 0 && (
                    <tr>
                      <td colSpan="3" className="detail-empty">
                        Belum ada peserta dalam course ini.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

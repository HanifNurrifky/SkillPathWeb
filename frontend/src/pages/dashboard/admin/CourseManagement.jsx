
import { useState } from "react";
import { Link } from "react-router-dom";
import "./CourseManagement.css";

const initialCourses = [
  {
    id: 1,
    title: "Web Development",
    category: "Programming",
    description: "Belajar dasar pengembangan website menggunakan HTML, CSS, dan JavaScript.",
    students: 35,
    status: "Published",
  },
  {
    id: 2,
    title: "Python Programming",
    category: "Programming",
    description: "Mempelajari pemrograman Python dari dasar hingga menengah.",
    students: 25,
    status: "Published",
  },
  {
    id: 3,
    title: "UI/UX Design",
    category: "Design",
    description: "Mengenal prinsip desain antarmuka dan pengalaman pengguna.",
    students: 25,
    status: "Draft",
  },
];

export default function CourseManagement() {
  const [courses, setCourses] = useState(initialCourses);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    category: "",
    description: "",
    status: "Draft",
  });

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function resetForm() {
    setFormData({
      title: "",
      category: "",
      description: "",
      status: "Draft",
    });

    setEditingId(null);
    setShowForm(false);
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (editingId !== null) {
      setCourses((previous) =>
        previous.map((course) =>
          course.id === editingId
            ? { ...course, ...formData }
            : course
        )
      );
    } else {
      const newCourse = {
        id: Date.now(),
        ...formData,
        students: 0,
      };

      setCourses((previous) => [...previous, newCourse]);
    }

    resetForm();
  }

  function handleEdit(course) {
    setFormData({
      title: course.title,
      category: course.category,
      description: course.description,
      status: course.status,
    });

    setEditingId(course.id);
    setShowForm(true);
  }

  function handleDelete(id) {
    const confirmed = window.confirm(
      "Apakah Anda yakin ingin menghapus course ini?"
    );

    if (!confirmed) return;

    setCourses((previous) =>
      previous.filter((course) => course.id !== id)
    );
  }

  function handleAdd() {
    setFormData({
      title: "",
      category: "",
      description: "",
      status: "Draft",
    });

    setEditingId(null);
    setShowForm(true);
  }

  return (
    <div className="course-management">
      <header className="course-header">
        <div>
          <Link to="/dashboard" className="back-link">
            ← Kembali ke Dashboard
          </Link>

          <h1>Course Management</h1>
          <p>Kelola seluruh course yang tersedia di SkillPath.</p>
        </div>

        <button className="add-course-button" onClick={handleAdd}>
          + Tambah Course
        </button>
      </header>

      <section className="course-summary">
        <div className="course-summary-card">
          <span>Total Course</span>
          <h2>{courses.length}</h2>
        </div>

        <div className="course-summary-card">
          <span>Published</span>
          <h2>
            {courses.filter((course) => course.status === "Published").length}
          </h2>
        </div>

        <div className="course-summary-card">
          <span>Draft</span>
          <h2>
            {courses.filter((course) => course.status === "Draft").length}
          </h2>
        </div>
      </section>

      {showForm && (
        <section className="course-form-section">
          <h2>{editingId !== null ? "Edit Course" : "Tambah Course Baru"}</h2>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="title">Nama Course</label>
              <input
                id="title"
                name="title"
                type="text"
                value={formData.title}
                onChange={handleChange}
                placeholder="Contoh: Java Programming"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="category">Kategori</label>
              <input
                id="category"
                name="category"
                type="text"
                value={formData.category}
                onChange={handleChange}
                placeholder="Contoh: Programming"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="description">Deskripsi</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Tuliskan deskripsi course..."
                rows="4"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="status">Status</label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="Draft">Draft</option>
                <option value="Published">Published</option>
              </select>
            </div>

            <div className="course-form-actions">
              <button type="button" className="cancel-button" onClick={resetForm}>
                Batal
              </button>

              <button type="submit" className="save-button">
                {editingId !== null ? "Simpan Perubahan" : "Simpan Course"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="course-list-section">
        <div className="course-list-heading">
          <div>
            <h2>Daftar Course</h2>
            <p>Daftar course yang telah dibuat oleh Admin.</p>
          </div>
        </div>

        <div className="course-table-wrapper">
          <table className="course-table">
            <thead>
              <tr>
                <th>Nama Course</th>
                <th>Kategori</th>
                <th>Peserta</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>

            <tbody>
              {courses.length === 0 ? (
                <tr>
                  <td colSpan="5" className="empty-course">
                    Belum ada course. Silakan tambahkan course baru.
                  </td>
                </tr>
              ) : (
                courses.map((course) => (
                  <tr key={course.id}>
                    <td>
                      <strong>{course.title}</strong>
                      <small>{course.description}</small>
                    </td>

                    <td>{course.category}</td>
                    <td>{course.students}</td>

                    <td>
                      <span
                        className={`course-status-badge ${
                          course.status === "Published"
                            ? "published"
                            : "draft"
                        }`}
                      >
                        {course.status}
                      </span>
                    </td>

                    <td>
                        <div className="course-actions">
                            <Link
                                to={`/preview/courses/${course.id}`}
                                className="manage-course-button"
                            >
                                Kelola
                            </Link>

                            <button
                                className="edit-button"
                                onClick={() => handleEdit(course)}
                            >
                                Edit
                            </button>

                            <button
                                className="delete-button"
                                onClick={() => handleDelete(course.id)}
                            >
                                Hapus
                            </button>
                        </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

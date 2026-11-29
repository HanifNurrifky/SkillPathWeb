import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";

import { useAuth } from "../../../context/AuthContext";
import { adminCoursesApi } from "../../../services/api";
import "./CourseManagement.css";

const emptyForm = {
  title: "",
  category: "",
  description: "",
  status: "draft",
};

export default function CourseManagement() {
  const { user, loading } = useAuth();
  const isAdmin = user?.role === "admin";

  const [courses, setCourses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAdmin) return;

    let ignore = false;

    adminCoursesApi.list()
      .then((data) => {
        if (!ignore) setCourses(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoadingCourses(false);
      });

    return () => {
      ignore = true;
    };
  }, [isAdmin]);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  }

  function resetForm() {
    setFormData(emptyForm);
    setEditingId(null);
    setShowForm(false);
  }

  function handleAdd() {
    setFormData(emptyForm);
    setEditingId(null);
    setError("");
    setShowForm(true);
  }

  function handleEdit(course) {
    setFormData({
      title: course.title,
      category: course.category ?? "",
      description: course.description ?? "",
      status: course.status,
    });
    setEditingId(course.id);
    setError("");
    setShowForm(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;

    const title = formData.title.trim();
    if (!title) {
      setError("Nama course wajib diisi.");
      return;
    }

    setSaving(true);
    setError("");

    const payload = { ...formData, title, category: formData.category.trim() };

    try {
      if (editingId === null) {
        const created = await adminCoursesApi.create(payload);
        setCourses((previous) => [created, ...previous]);
      } else {
        const updated = await adminCoursesApi.update(editingId, payload);
        setCourses((previous) =>
          previous.map((course) =>
            course.id === updated.id ? updated : course
          )
        );
      }

      resetForm();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p>Memeriksa sesi...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) return <p>Halaman ini khusus Admin.</p>;

  const publishedCount = courses.filter(
    (course) => course.status === "published"
  ).length;
  const draftCount = courses.filter((course) => course.status === "draft").length;
  const existingCategories = [
    ...new Set(courses.map((course) => course.category).filter(Boolean)),
  ].sort();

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

        <button
          type="button"
          className="add-course-button"
          disabled={loadingCourses || saving}
          onClick={handleAdd}
        >
          + Tambah Course
        </button>
      </header>

      {error && <p role="alert">{error}</p>}

      <section className="course-summary">
        <div className="course-summary-card">
          <span>Total Course</span>
          <h2>{courses.length}</h2>
        </div>
        <div className="course-summary-card">
          <span>Published</span>
          <h2>{publishedCount}</h2>
        </div>
        <div className="course-summary-card">
          <span>Draft</span>
          <h2>{draftCount}</h2>
        </div>
      </section>

      {showForm && (
        <section className="course-form-section">
          <h2>{editingId === null ? "Tambah Course Baru" : "Edit Course"}</h2>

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
                disabled={saving}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="category">Kategori</label>
              <input
                id="category"
                name="category"
                type="text"
                list="category-options"
                value={formData.category}
                onChange={handleChange}
                placeholder="Contoh: Programming"
                maxLength={100}
                disabled={saving}
              />
              <datalist id="category-options">
                {existingCategories.map((category) => (
                  <option key={category} value={category} />
                ))}
              </datalist>
            </div>

            <div className="form-group">
              <label htmlFor="description">Deskripsi</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Tuliskan deskripsi course..."
                rows={4}
                disabled={saving}
              />
            </div>

            <div className="form-group">
              <label htmlFor="status">Status</label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                disabled={saving}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>

            <div className="course-form-actions">
              <button
                type="button"
                className="cancel-button"
                disabled={saving}
                onClick={resetForm}
              >
                Batal
              </button>
              <button type="submit" className="save-button" disabled={saving}>
                {saving
                  ? "Menyimpan..."
                  : editingId === null
                    ? "Simpan Course"
                    : "Simpan Perubahan"}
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
              {loadingCourses && (
                <tr>
                  <td colSpan={5} className="empty-course">Memuat course...</td>
                </tr>
              )}
              {!loadingCourses && courses.length === 0 && !error && (
                <tr>
                  <td colSpan={5} className="empty-course">Belum ada course.</td>
                </tr>
              )}
              {courses.map((course) => (
                <tr key={course.id}>
                  <td>
                    <strong>{course.title}</strong>
                    <small>{course.description}</small>
                  </td>
                  <td>{course.category || "—"}</td>
                  <td>{course.students ?? "—"}</td>
                  <td>
                    <span className={`course-status-badge ${course.status}`}>
                      {course.status === "published" ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td>
                    <div className="course-actions">
                      <Link
                        to={`/admin/courses/${course.id}/content`}
                        className="manage-course-button"
                      >
                        Kelola
                      </Link>
                      <button
                        type="button"
                        className="edit-button"
                        disabled={saving}
                        onClick={() => handleEdit(course)}
                      >
                        Edit
                      </button>
                      <button type="button" className="delete-button" disabled>
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

import { useAuth } from "../../../context/AuthContext";
import { adminCoursesApi } from "../../../services/api";

const emptyForm = { title: "", description: "" };

export default function CourseManagement() {
  const { user, loading } = useAuth();
  const isAdmin = user?.role === "admin";
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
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

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
  }

  function startEdit(course) {
    setEditingId(course.id);
    setForm({ title: course.title, description: course.description });
  }

  async function saveCourse(id, changes) {
    setSaving(true);
    setError("");

    try {
      const saved = id === null
        ? await adminCoursesApi.create(changes)
        : await adminCoursesApi.update(id, changes);

      setCourses((current) =>
        id === null
          ? [saved, ...current]
          : current.map((course) => course.id === saved.id ? saved : course)
      );
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (await saveCourse(editingId, form)) resetForm();
  }

  if (loading) return <p>Memeriksa sesi...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) return <p>Halaman ini khusus Admin.</p>;

  return (
    <main>
      <h1>Course Management</h1>
      {error && <p role="alert">{error}</p>}

      <form onSubmit={handleSubmit}>
        <fieldset disabled={saving || loadingCourses}>
          <legend>{editingId === null ? "Tambah kursus" : "Edit kursus"}</legend>

          <label>
            Judul
            <input
              required
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
            />
          </label>

          <label>
            Deskripsi
            <textarea
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
            />
          </label>

          <button type="submit">
            {editingId === null ? "Simpan draft" : "Simpan perubahan"}
          </button>
          {editingId !== null && (
            <button type="button" onClick={resetForm}>Batal</button>
          )}
        </fieldset>
      </form>

      {loadingCourses ? <p>Memuat kursus...</p> : (
        <table>
          <thead>
            <tr><th>Judul</th><th>Status</th><th>Aksi</th></tr>
          </thead>
          <tbody>
            {courses.map((course) => (
              <tr key={course.id}>
                <td>{course.title}</td>
                <td>{course.status === "published" ? "Terbit" : "Draft"}</td>
                <td>
                  <button disabled={saving} onClick={() => startEdit(course)}>
                    Edit
                  </button>
                  {course.status === "draft" && (
                    <button
                      disabled={saving}
                      onClick={() => saveCourse(course.id, { status: "published" })}
                    >
                      Terbitkan
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
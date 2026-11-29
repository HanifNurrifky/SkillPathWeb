import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";

import { useAuth } from "../../../context/AuthContext";
import { adminCourseContentApi, adminCoursesApi } from "../../../services/api";
import "./CourseManagement.css";

export default function CourseContentEditor() {
  const { id: courseId } = useParams();
  const { user, loading } = useAuth();
  const isAdmin = user?.role === "admin";

  const [course, setCourse] = useState(null);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAdmin) return;
    let ignore = false;

    adminCoursesApi.get(courseId)
      .then((data) => {
        if (!ignore) setCourse(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });

    return () => {
      ignore = true;
    };
  }, [courseId, isAdmin]);

  function openForm(kind, item = null, moduleId = null) {
    setError("");
    setForm({
      kind,
      id: item?.id ?? null,
      moduleId,
      title: item?.title ?? "",
      order: item?.order ?? 0,
      content: item?.content ?? "",
    });
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    const body = { title: form.title.trim(), order: Number(form.order) };

    try {
      if (form.kind === "module") {
        await adminCourseContentApi.saveModule(courseId, form.id, body);
      } else {
        await adminCourseContentApi.saveLesson(form.moduleId, form.id, {
          ...body,
          content: form.content,
        });
      }

      setForm(null);
      setCourse(await adminCoursesApi.get(courseId));
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p>Memeriksa sesi...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) return <p>Halaman ini khusus Admin.</p>;
  if (!course) return <p>{error || "Memuat kursus..."}</p>;

  const formTitle = form?.kind === "module" ? "modul" : "materi";

  return (
    <main className="course-management">
      <header className="course-header">
        <div>
          <Link to="/admin/courses" className="back-link">← Daftar kursus</Link>
          <h1>{course.title}</h1>
        </div>
        <button
          type="button"
          className="add-course-button"
          disabled={saving}
          onClick={() => openForm("module")}
        >
          + Tambah Modul
        </button>
      </header>

      {error && <p role="alert">{error}</p>}

      {form && (
        <section className="course-form-section">
          <h2>{form.id === null ? "Tambah" : "Edit"} {formTitle}</h2>
          <form onSubmit={handleSubmit}>
            <fieldset disabled={saving}>
              <div className="form-group">
                <label htmlFor="content-title">Judul</label>
                <input
                  id="content-title" name="title" required
                  value={form.title} onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label htmlFor="content-order">Urutan</label>
                <input
                  id="content-order" name="order" type="number" min="0" required
                  value={form.order} onChange={handleChange}
                />
              </div>
              {form.kind === "lesson" && (
                <div className="form-group">
                  <label htmlFor="lesson-content">Isi materi</label>
                  <textarea
                    id="lesson-content" name="content" rows={5}
                    value={form.content} onChange={handleChange}
                  />
                </div>
              )}
              <div className="course-form-actions">
                <button type="button" onClick={() => setForm(null)}>Batal</button>
                <button type="submit" className="save-button">Simpan</button>
              </div>
            </fieldset>
          </form>
        </section>
      )}

      <section className="course-list-section">
        <h2>Modul dan materi</h2>
        {course.modules.length === 0 && <p>Belum ada modul.</p>}
        {course.modules.map((module) => (
          <article key={module.id}>
            <h3>{module.title}</h3>
            <button type="button" disabled={saving} onClick={() => openForm("module", module)}>
              Edit Modul
            </button>
            <button type="button" disabled={saving} onClick={() => openForm("lesson", null, module.id)}>
              + Tambah Materi
            </button>
            <ul>
              {module.lessons.map((lesson) => (
                <li key={lesson.id}>
                  {lesson.title}{" "}
                  <button type="button" disabled={saving} onClick={() => openForm("lesson", lesson, module.id)}>
                    Edit Materi
                  </button>
                    {" "}
                    <Link to={`/admin/courses/${courseId}/lessons/${lesson.id}/quizzes`}>
                    Kelola Kuis
                    </Link>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>
    </main>
  );
}
import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";

import { useAuth } from "../../../context/AuthContext";
import { adminQuizApi } from "../../../services/api";
import "./CourseManagement.css";

const labels = {
  quiz: "kuis",
  question: "soal",
  choice: "pilihan",
};

export default function LessonQuizEditor() {
  const { courseId, lessonId } = useParams();
  const { user, loading } = useAuth();
  const isAdmin = user?.role === "admin";

  const [quizzes, setQuizzes] = useState(null);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const quizPath = `/admin/lessons/${lessonId}/quizzes/`;

  useEffect(() => {
    if (!isAdmin) return;

    let ignore = false;
    adminQuizApi.list(lessonId)
      .then((data) => {
        if (!ignore) setQuizzes(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });

    return () => {
      ignore = true;
    };
  }, [isAdmin, lessonId]);

  function openForm(kind, path, item = null) {
    setError("");
    setForm({
      kind,
      path,
      id: item?.id ?? null,
      text: item?.title ?? item?.text ?? "",
      number: item?.passing_score ?? item?.order ?? (kind === "quiz" ? 70 : 0),
      isCorrect: item?.is_correct ?? false,
    });
  }

  function changeField(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function save(event) {
    event.preventDefault();
    const text = form.text.trim();
    if (!text) {
      setError("Judul atau teks wajib diisi.");
      return;
    }

    const number = Number(form.number);
    const payload = {
      quiz: { title: text, passing_score: number },
      question: { text, order: number },
      choice: { text, is_correct: form.isCorrect },
    }[form.kind];

    setSaving(true);
    setError("");

    try {
      if (form.id === null) {
        await adminQuizApi.create(form.path, payload);
      } else {
        await adminQuizApi.update(form.path, form.id, payload);
      }
      setForm(null);
      setQuizzes(await adminQuizApi.list(lessonId));
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(path, item, kind) {
    if (!window.confirm(`Hapus ${labels[kind]} "${item.title ?? item.text}"?`)) {
      return;
    }

    setSaving(true);
    setError("");

    try {
      await adminQuizApi.remove(path, item.id);
      setForm(null);
      setQuizzes(await adminQuizApi.list(lessonId));
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function actions(kind, path, item) {
    return (
      <div className="content-actions">
        <button
          type="button"
          className="content-btn"
          disabled={saving}
          onClick={() => openForm(kind, path, item)}
        >
          Edit
        </button>
        <button
          type="button"
          className="content-btn danger"
          disabled={saving}
          onClick={() => remove(path, item, kind)}
        >
          Hapus
        </button>
      </div>
    );
  }

  if (loading) return <p>Memeriksa sesi...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) return <p>Halaman ini khusus Admin.</p>;
  if (!quizzes) return <p>{error || "Memuat kuis..."}</p>;

  return (
    <main className="course-management">
      <header className="course-header">
        <div>
          <Link to={`/admin/courses/${courseId}/content`} className="back-link">
            ← Modul dan materi
          </Link>
          <h1>Kelola Kuis</h1>
        </div>
        <button
          type="button"
          className="add-course-button"
          disabled={saving}
          onClick={() => openForm("quiz", quizPath)}
        >
          + Tambah Kuis
        </button>
      </header>

      {error && <p role="alert" className="content-error">{error}</p>}

      {form && (
        <section className="course-form-section">
          <h2>{form.id === null ? "Tambah" : "Edit"} {labels[form.kind]}</h2>
          <form onSubmit={save}>
            <fieldset disabled={saving}>
              <div className="form-group">
                <label htmlFor="quiz-editor-text">
                  {form.kind === "quiz" ? "Judul kuis" : "Teks"}
                </label>
                <input
                  id="quiz-editor-text"
                  name="text"
                  required
                  value={form.text}
                  onChange={changeField}
                />
              </div>
              {form.kind === "choice" ? (
                <label className="form-check">
                  <input
                    type="checkbox"
                    name="isCorrect"
                    checked={form.isCorrect}
                    onChange={changeField}
                  />{" "}
                  Jawaban benar
                </label>
              ) : (
                <div className="form-group">
                  <label htmlFor="quiz-editor-number">
                    {form.kind === "quiz" ? "Nilai minimum" : "Urutan"}
                  </label>
                  <input
                    id="quiz-editor-number"
                    name="number"
                    type="number"
                    min={0}
                    max={form.kind === "quiz" ? 100 : undefined}
                    required
                    value={form.number}
                    onChange={changeField}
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
        {quizzes.length === 0 && (
          <p className="content-empty">
            Belum ada kuis untuk materi ini. Klik &quot;+ Tambah Kuis&quot; untuk membuatnya.
          </p>
        )}
        {quizzes.map((quiz) => {
          const questionPath = `/admin/quizzes/${quiz.id}/questions/`;

          return (
            <article className="content-card" key={quiz.id}>
              <div className="content-card-head">
                <div>
                  <h2>{quiz.title}</h2>
                  <p className="content-meta">
                    Nilai minimum: {quiz.passing_score} · {quiz.questions.length} soal
                  </p>
                </div>
                {actions("quiz", quizPath, quiz)}
              </div>

              <button
                type="button"
                className="content-btn primary"
                disabled={saving}
                onClick={() => openForm("question", questionPath)}
              >
                + Tambah Soal
              </button>

              {quiz.questions.length === 0 && (
                <p className="content-empty">Belum ada soal.</p>
              )}

              <ol className="quiz-question-list">
                {quiz.questions.map((question) => {
                  const choicePath = `/admin/questions/${question.id}/choices/`;

                  return (
                    <li className="quiz-question" key={question.id}>
                      <div className="content-row">
                        <strong>{question.text}</strong>
                        {actions("question", questionPath, question)}
                      </div>

                      <ul className="quiz-choice-list">
                        {question.choices.map((choice) => (
                          <li
                            key={choice.id}
                            className={`quiz-choice ${choice.is_correct ? "correct" : ""}`}
                          >
                            <span>
                              {choice.text}
                              {choice.is_correct && (
                                <span className="quiz-correct-badge">✓ Benar</span>
                              )}
                            </span>
                            {actions("choice", choicePath, choice)}
                          </li>
                        ))}
                      </ul>

                      <button
                        type="button"
                        className="content-btn primary"
                        disabled={saving}
                        onClick={() => openForm("choice", choicePath)}
                      >
                        + Tambah Pilihan
                      </button>
                    </li>
                  );
                })}
              </ol>
            </article>
          );
        })}
      </section>
    </main>
  );
}
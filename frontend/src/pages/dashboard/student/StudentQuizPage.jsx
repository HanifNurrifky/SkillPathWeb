import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { studentApi } from "../../../services/api";
import "./StudentQuizPage.css";

export default function StudentQuizPage() {
  const { courseId, quizId } = useParams();
  const { user } = useAuth();

  const [quiz, setQuiz] = useState(null);
  const [courseTitle, setCourseTitle] = useState("");
  const [lessonTitle, setLessonTitle] = useState("");
  const [loadingQuiz, setLoadingQuiz] = useState(true);
  const [error, setError] = useState("");

  const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState({}); // { questionId: choiceId }
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [result, setResult] = useState(null); // hasil dari server
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let ignore = false;
    setLoadingQuiz(true);
    setError("");

    Promise.all([studentApi.quiz(quizId), studentApi.course(courseId)])
      .then(([quizData, courseData]) => {
        if (ignore) return;
        setQuiz(quizData);
        setCourseTitle(courseData.title);
        const info = courseData.quizzes.find(
          (item) => String(item.id) === String(quizId)
        );
        setLessonTitle(info?.lesson_title || "");
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoadingQuiz(false);
      });

    return () => {
      ignore = true;
    };
  }, [quizId, courseId]);

  if (loadingQuiz) {
    return (
      <div className="quiz-not-found">
        <p>Memuat kuis...</p>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="quiz-not-found">
        <h2>Kuis tidak ditemukan</h2>
        <p>{error}</p>
        <Link to={`/student/courses/${courseId}`}>Kembali ke Course</Link>
      </div>
    );
  }

  if (quiz.questions.length === 0) {
    return (
      <div className="quiz-not-found">
        <h2>{quiz.title}</h2>
        <p>Kuis ini belum memiliki soal.</p>
        <Link to={`/student/courses/${courseId}`}>Kembali ke Course</Link>
      </div>
    );
  }

  const question = quiz.questions[currentQuestion];
  const totalQuestions = quiz.questions.length;
  const answeredCount = Object.keys(answers).length;

  // Nilai dihitung server; jumlah benar diturunkan dari nilai tersebut.
  const submitted = result !== null;
  const score = result?.score ?? 0;
  const correctCount = Math.round((score * totalQuestions) / 100);
  const passed = score >= quiz.passing_score;

  function handleAnswer(choiceId) {
    setAnswers((previous) => ({
      ...previous,
      [question.id]: choiceId,
    }));
  }

  async function handleSubmit() {
    if (answeredCount < totalQuestions) {
      setError("Jawab semua soal sebelum mengumpulkan.");
      return;
    }

    const confirmed = window.confirm(
      "Apakah kamu yakin ingin mengumpulkan jawaban?"
    );
    if (!confirmed || submitting) return;

    setSubmitting(true);
    setError("");
    try {
      const attempt = await studentApi.submitQuiz(
        quiz.id,
        Object.entries(answers).map(([questionId, choiceId]) => ({
          question_id: Number(questionId),
          choice_id: choiceId,
        }))
      );
      setResult(attempt);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  function resetQuiz() {
    setStarted(false);
    setAnswers({});
    setCurrentQuestion(0);
    setResult(null);
    setError("");
  }

  return (
    <div className="student-quiz-page">
      <header className="quiz-topbar">
        <Link to={`/student/courses/${courseId}`}>
          ← Kembali ke Course
        </Link>

        <div className="quiz-user">
          <span>{user?.username || "Peserta"}</span>
          <div className="quiz-avatar">
            {(user?.username || "S").charAt(0).toUpperCase()}
          </div>
        </div>
      </header>

      {!started ? (
        <main className="quiz-introduction">
          <div className="quiz-intro-icon">📝</div>

          <span className="quiz-category">{courseTitle}</span>

          <h1>{quiz.title}</h1>

          <p>Kuis untuk materi: {lessonTitle || quiz.title}</p>

          <div className="quiz-info-grid">
            <div>
              <strong>{totalQuestions}</strong>
              <span>Jumlah Soal</span>
            </div>

            <div>
              <strong>{quiz.passing_score}</strong>
              <span>Nilai Lulus</span>
            </div>

            <div>
              <strong>100</strong>
              <span>Nilai Maksimal</span>
            </div>
          </div>

          <div className="quiz-instructions">
            <h3>Instruksi Pengerjaan</h3>
            <ul>
              <li>Bacalah setiap soal dengan teliti.</li>
              <li>Pilih satu jawaban yang paling tepat.</li>
              <li>Kamu dapat berpindah antarsoal sebelum mengumpulkan jawaban.</li>
              <li>Pastikan semua jawaban sudah diperiksa sebelum submit.</li>
            </ul>
          </div>

          <button
            className="quiz-start-button"
            onClick={() => setStarted(true)}
          >
            Mulai Mengerjakan →
          </button>
        </main>
      ) : submitted ? (
        <main className="quiz-result">
          <div className="quiz-result-icon">
            {passed ? "🎉" : "📚"}
          </div>

          <span className="quiz-category">Hasil Pengerjaan</span>

          <h1>{passed ? "Selamat, kamu lulus!" : "Tetap Semangat!"}</h1>

          <p>Kamu telah menyelesaikan {quiz.title}.</p>

          <div className="quiz-score-circle">
            <strong>{score}</strong>
            <span>Nilai</span>
          </div>

          <div className="quiz-result-details">
            <div>
              <strong>{correctCount}</strong>
              <span>Jawaban Benar</span>
            </div>

            <div>
              <strong>{totalQuestions - correctCount}</strong>
              <span>Jawaban Salah</span>
            </div>

            <div>
              <strong>{answeredCount}</strong>
              <span>Soal Dijawab</span>
            </div>
          </div>

          <div className="quiz-result-actions">
            <button onClick={resetQuiz} className="quiz-retry-button">
              Kerjakan Ulang
            </button>

            <Link
              to={`/student/courses/${courseId}`}
              className="quiz-back-button"
            >
              Kembali ke Course
            </Link>
          </div>
        </main>
      ) : (
        <main className="quiz-session">
          <div className="quiz-session-header">
            <div>
              <span className="quiz-category">{courseTitle}</span>
              <h1>{quiz.title}</h1>
            </div>

            <div className="quiz-question-counter">
              <strong>
                {currentQuestion + 1}/{totalQuestions}
              </strong>
              <span>Nomor Soal</span>
            </div>
          </div>

          <div className="quiz-progress-track">
            <div
              style={{
                width: `${((currentQuestion + 1) / totalQuestions) * 100}%`,
              }}
            />
          </div>

          <div className="quiz-question-card">
            <div className="quiz-question-heading">
              <span>SOAL {currentQuestion + 1}</span>
              <span>{answeredCount} soal dijawab</span>
            </div>

            <h2>{question.text}</h2>

            <div className="quiz-options">
              {question.choices.map((choice, index) => (
                <button
                  key={choice.id}
                  className={`quiz-option ${
                    answers[question.id] === choice.id ? "selected" : ""
                  }`}
                  onClick={() => handleAnswer(choice.id)}
                >
                  <span>{String.fromCharCode(65 + index)}</span>
                  {choice.text}
                </button>
              ))}
            </div>
          </div>

          {error && <p role="alert">{error}</p>}

          <div className="quiz-navigation">
            <button
              className="quiz-nav-secondary"
              disabled={currentQuestion === 0}
              onClick={() => setCurrentQuestion((previous) => previous - 1)}
            >
              ← Sebelumnya
            </button>

            {currentQuestion === totalQuestions - 1 ? (
              <button
                className="quiz-submit-button"
                onClick={handleSubmit}
                disabled={submitting}
              >
                {submitting ? "Mengumpulkan..." : "Kumpulkan Jawaban"}
              </button>
            ) : (
              <button
                className="quiz-nav-primary"
                onClick={() => setCurrentQuestion((previous) => previous + 1)}
              >
                Selanjutnya →
              </button>
            )}
          </div>

          <div className="quiz-question-navigator">
            <h3>Navigasi Soal</h3>

            <div>
              {quiz.questions.map((item, index) => (
                <button
                  key={item.id}
                  className={`
                    ${currentQuestion === index ? "active" : ""}
                    ${answers[item.id] !== undefined ? "answered" : ""}
                  `}
                  onClick={() => setCurrentQuestion(index)}
                >
                  {index + 1}
                </button>
              ))}
            </div>
          </div>
        </main>
      )}
    </div>
  );
}

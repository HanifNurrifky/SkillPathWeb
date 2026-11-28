
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import "./StudentQuizPage.css";

const quizData = {
  1: {
    title: "Quiz Dasar Web Development",
    course: "Web Development",
    description:
      "Kuis ini menguji pemahaman peserta mengenai konsep dasar pengembangan website.",
    duration: 20,
    questions: [
      {
        id: 1,
        question: "Apa kepanjangan dari HTML?",
        options: [
          "Hyper Text Markup Language",
          "High Text Machine Language",
          "Hyper Transfer Markup Language",
          "Home Tool Markup Language",
        ],
        answer: 0,
      },
      {
        id: 2,
        question: "Tag HTML yang digunakan untuk membuat hyperlink adalah?",
        options: ["<link>", "<a>", "<href>", "<url>"],
        answer: 1,
      },
      {
        id: 3,
        question: "Bahasa yang digunakan untuk mengatur tampilan halaman web adalah?",
        options: ["Python", "SQL", "CSS", "Java"],
        answer: 2,
      },
      {
        id: 4,
        question: "Manakah ekstensi file JavaScript yang benar?",
        options: [".html", ".css", ".py", ".js"],
        answer: 3,
      },
      {
        id: 5,
        question: "Apa fungsi utama JavaScript pada website?",
        options: [
          "Mengatur struktur database",
          "Menambahkan interaksi pada halaman web",
          "Mengatur koneksi internet",
          "Menggantikan HTML sepenuhnya",
        ],
        answer: 1,
      },
    ],
  },

  2: {
    title: "Quiz Dasar Python",
    course: "Python Programming",
    description:
      "Kuis ini menguji pemahaman peserta mengenai dasar-dasar bahasa pemrograman Python.",
    duration: 15,
    questions: [
      {
        id: 1,
        question: "Manakah perintah untuk menampilkan output di Python?",
        options: ["echo()", "printf()", "print()", "display()"],
        answer: 2,
      },
      {
        id: 2,
        question: "Manakah tipe data untuk bilangan bulat di Python?",
        options: ["string", "integer", "boolean", "list"],
        answer: 1,
      },
      {
        id: 3,
        question: "Simbol untuk komentar satu baris di Python adalah?",
        options: ["//", "/*", "#", "--"],
        answer: 2,
      },
    ],
  },
};

export default function StudentQuizPage() {
  const { courseId, quizId } = useParams();
  const { user } = useAuth();

  const quiz = quizData[quizId];

  const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState({});
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  if (!quiz) {
    return (
      <div className="quiz-not-found">
        <h2>Kuis tidak ditemukan</h2>
        <Link to={`/student/courses/${courseId}`}>
          Kembali ke Course
        </Link>
      </div>
    );
  }

  const question = quiz.questions[currentQuestion];
  const totalQuestions = quiz.questions.length;
  const answeredCount = Object.keys(answers).length;

  const score = Math.round(
    (quiz.questions.filter(
      (item) => answers[item.id] === item.answer
    ).length /
      totalQuestions) *
      100
  );

  function handleAnswer(optionIndex) {
    setAnswers((previous) => ({
      ...previous,
      [question.id]: optionIndex,
    }));
  }

  function handleSubmit() {
    const confirmed = window.confirm(
      "Apakah kamu yakin ingin mengumpulkan jawaban?"
    );

    if (confirmed) {
      setSubmitted(true);
    }
  }

  function resetQuiz() {
    setStarted(false);
    setAnswers({});
    setCurrentQuestion(0);
    setSubmitted(false);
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

          <span className="quiz-category">{quiz.course}</span>

          <h1>{quiz.title}</h1>

          <p>{quiz.description}</p>

          <div className="quiz-info-grid">
            <div>
              <strong>{totalQuestions}</strong>
              <span>Jumlah Soal</span>
            </div>

            <div>
              <strong>{quiz.duration} Menit</strong>
              <span>Durasi</span>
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
            {score >= 70 ? "🎉" : "📚"}
          </div>

          <span className="quiz-category">Hasil Pengerjaan</span>

          <h1>{score >= 70 ? "Selamat!" : "Tetap Semangat!"}</h1>

          <p>Kamu telah menyelesaikan {quiz.title}.</p>

          <div className="quiz-score-circle">
            <strong>{score}</strong>
            <span>Nilai</span>
          </div>

          <div className="quiz-result-details">
            <div>
              <strong>
                {
                  quiz.questions.filter(
                    (item) => answers[item.id] === item.answer
                  ).length
                }
              </strong>
              <span>Jawaban Benar</span>
            </div>

            <div>
              <strong>
                {totalQuestions -
                  quiz.questions.filter(
                    (item) => answers[item.id] === item.answer
                  ).length}
              </strong>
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
              <span className="quiz-category">{quiz.course}</span>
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

            <h2>{question.question}</h2>

            <div className="quiz-options">
              {question.options.map((option, index) => (
                <button
                  key={index}
                  className={`quiz-option ${
                    answers[question.id] === index ? "selected" : ""
                  }`}
                  onClick={() => handleAnswer(index)}
                >
                  <span>{String.fromCharCode(65 + index)}</span>
                  {option}
                </button>
              ))}
            </div>
          </div>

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
              >
                Kumpulkan Jawaban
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

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import "./StudentAIAssistant.css";
import { pathAiApi } from "../../../services/api";

const courseData = {
  1: {
    title: "Web Development",
    category: "Programming",
    description: "Pelajari dasar pengembangan website.",
    materials: [
      "Pengenalan Web Development",
      "Dasar HTML",
      "Styling dengan CSS",
      "Dasar JavaScript",
      "Membangun Website Sederhana",
    ],
    suggestions: [
      "Apa perbedaan HTML dan CSS?",
      "Apa fungsi JavaScript dalam website?",
      "Jelaskan konsep CSS Flexbox.",
    ],
  },
  2: {
    title: "Python Programming",
    category: "Programming",
    description: "Pelajari dasar pemrograman menggunakan Python.",
    materials: [
      "Pengenalan Python",
      "Variabel dan Tipe Data",
      "Percabangan dan Perulangan",
    ],
    suggestions: [
      "Apa perbedaan list dan tuple?",
      "Bagaimana cara kerja perulangan for?",
      "Apa fungsi dictionary dalam Python?",
    ],
  },
};

function getSimulatedResponse(message, courseTitle) {
  const question = message.toLowerCase();

  if (courseTitle === "Web Development") {
    if (question.includes("html") && question.includes("css")) {
      return "HTML dan CSS memiliki fungsi yang berbeda dalam pengembangan website. HTML digunakan untuk membentuk struktur dan konten halaman, sedangkan CSS digunakan untuk mengatur tampilan seperti warna, ukuran, jarak, dan tata letak. Contohnya, HTML membuat sebuah judul, sedangkan CSS mengatur warna dan ukuran judul tersebut.";
    }

    if (question.includes("javascript")) {
      return "JavaScript digunakan untuk menambahkan interaktivitas pada website. Dengan JavaScript, kita dapat membuat menu interaktif, memvalidasi formulir, memperbarui konten halaman, dan menangani interaksi pengguna melalui DOM (Document Object Model).";
    }

    if (question.includes("flexbox")) {
      return "CSS Flexbox adalah sistem tata letak yang membantu mengatur posisi elemen dalam satu dimensi, yaitu secara horizontal (row) atau vertikal (column). Properti yang sering digunakan antara lain display: flex, justify-content, align-items, dan flex-direction.";
    }

    if (
      question.includes("website") ||
      question.includes("web") ||
      question.includes("html") ||
      question.includes("css") ||
      question.includes("dom") ||
      question.includes("frontend") ||
      question.includes("backend")
    ) {
      return "Pertanyaanmu berkaitan dengan Web Development. Untuk memahami topik ini, kita perlu melihat bagaimana struktur HTML, tampilan CSS, dan interaksi JavaScript saling bekerja dalam sebuah website. Coba sebutkan bagian yang ingin kamu pelajari lebih dalam agar saya bisa menjelaskannya secara bertahap.";
    }
  }

  if (courseTitle === "Python Programming") {
    if (question.includes("list") && question.includes("tuple")) {
      return "List dan tuple merupakan struktur data untuk menyimpan sekumpulan nilai. Perbedaan utamanya adalah list bersifat mutable (dapat diubah setelah dibuat), sedangkan tuple bersifat immutable (tidak dapat diubah setelah dibuat). Contoh list: data = [1, 2, 3]. Contoh tuple: data = (1, 2, 3).";
    }

    if (question.includes("for")) {
      return "Perulangan for digunakan untuk menjalankan blok kode pada setiap elemen dari suatu iterable, misalnya list, tuple, atau range. Contoh: for angka in range(5): print(angka). Kode tersebut akan menampilkan angka 0 sampai 4.";
    }

    if (question.includes("dictionary")) {
      return "Dictionary adalah struktur data Python yang menyimpan pasangan key dan value. Contohnya: mahasiswa = {'nama': 'Andi', 'umur': 20}. Kita dapat mengambil nilai menggunakan key, misalnya mahasiswa['nama'].";
    }

    if (
      question.includes("python") ||
      question.includes("list") ||
      question.includes("tuple") ||
      question.includes("variabel") ||
      question.includes("perulangan") ||
      question.includes("dictionary") ||
      question.includes("fungsi") ||
      question.includes("loop")
    ) {
      return "Pertanyaanmu berkaitan dengan Python Programming. Materi course ini membahas dasar Python, variabel, tipe data, struktur data, percabangan, dan perulangan. Coba arahkan pertanyaanmu pada salah satu topik tersebut agar saya dapat membantu menjelaskannya.";
    }
  }

  return `Maaf, saya hanya dapat membantu menjawab pertanyaan yang berkaitan dengan materi course ${courseTitle}. Silakan tanyakan sesuatu seputar materi yang tersedia pada course ini.`;
}

export default function StudentAIAssistant() {
  const { courseId } = useParams();
  const { user } = useAuth();

  const course = courseData[courseId];

  const [conversations, setConversations] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [input, setInput] = useState("");

  const activeConversation = conversations.find(
  (conversation) => conversation.id === activeChatId
  );

  const messages = activeConversation?.messages || [];

const [lessons, setLessons] = useState([]);
const [selectedLessonId, setSelectedLessonId] = useState("");
const [sending, setSending] = useState(false);
const [chatError, setChatError] = useState("");

const lessonId = activeConversation?.lessonId ?? selectedLessonId;

useEffect(() => {
  let ignore = false;

  pathAiApi.getCourse(courseId)
    .then((data) => {
      if (ignore) return;

      const items = data.modules.flatMap((module) => module.lessons);
      setLessons(items);
      setSelectedLessonId(items[0]?.id ?? "");
    })
    .catch((error) => {
      if (!ignore) setChatError(error.message);
    });

  return () => {
    ignore = true;
  };
}, [courseId]);

  if (!course) {
    return (
      <div className="ai-not-found">
        <h2>Course tidak ditemukan</h2>
        <p>Course yang ingin kamu akses tidak tersedia.</p>
        <Link to="/dashboard">Kembali ke Dashboard</Link>
      </div>
    );
  }

  const handleSendMessage = (text = input) => {
    const message = text.trim();

    if (!message) return;

    const userMessage = {
        id: Date.now(),
        role: "user",
        content: message,
    };

    const aiMessage = {
        id: Date.now() + 1,
        role: "assistant",
        content: getSimulatedResponse(message, course.title),
    };

    if (activeChatId) {
        setConversations((previous) =>
        previous.map((conversation) =>
            conversation.id === activeChatId
            ? {
                ...conversation,
                messages: [
                    ...conversation.messages,
                    userMessage,
                    aiMessage,
                ],
                }
            : conversation
        )
        );
    } else {
        const newConversation = {
        id: Date.now(),
        title:
            message.length > 35
            ? message.substring(0, 35) + "..."
            : message,
        messages: [userMessage, aiMessage],
        };

        setConversations((previous) => [
        newConversation,
        ...previous,
        ]);

        setActiveChatId(newConversation.id);
    }

    setInput("");
  };

  const handleNewChat = () => {
    setActiveChatId(null);
    setInput("");
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="ai-assistant-layout">
      {/* SIDEBAR */}
      <aside className="ai-sidebar">
        <Link to="/dashboard" className="ai-brand">
          <div className="ai-brand-icon">
            <span> S </span>
          </div>
          <span>SkillPath</span>
        </Link>

        <Link
          to={`/student/courses/${courseId}`}
          className="ai-back-course"
        >
          <span>←</span>
          Kembali ke Course
        </Link>

        <button
            className="ai-new-chat-button"
            onClick={handleNewChat}
            >
            <span>＋</span>
            Percakapan Baru
        </button>

        <div className="ai-sidebar-section">
          <span className="ai-sidebar-label">COURSE AKTIF</span>

          <div className="ai-active-course">
            <div className="ai-course-icon">📚</div>
            <div>
              <h3>{course.title}</h3>
              <p>{course.category}</p>
            </div>
          </div>
        </div>

        <div className="ai-sidebar-section">
          <span className="ai-sidebar-label">MATERI COURSE</span>

          <div className="ai-sidebar-section ai-history-section">
            <span className="ai-sidebar-label">
                RIWAYAT PERCAKAPAN
            </span>

            <div className="ai-history-list">
                {conversations.length > 0 ? (
                conversations.map((conversation) => (
                    <button
                    key={conversation.id}
                    className={`ai-history-item ${
                        activeChatId === conversation.id ? "active" : ""
                    }`}
                    onClick={() => setActiveChatId(conversation.id)}
                    title={conversation.title}
                    >
                    <span>💬</span>
                    <span className="ai-history-title">
                        {conversation.title}
                    </span>
                    </button>
                ))
                ) : (
                <p className="ai-history-empty">
                    Belum ada percakapan.
                </p>
                )}
            </div>
          </div>

          <div className="ai-material-list">
            {course.materials.map((material, index) => (
              <div className="ai-material-item" key={index}>
                <span className="ai-material-number">
                  {index + 1}
                </span>
                <span>{material}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="ai-sidebar-bottom">
          <div className="ai-sidebar-user">
            <div className="ai-user-avatar">
              {user?.username?.charAt(0).toUpperCase() || "S"}
            </div>
            <div>
              <strong>{user?.username || "Student"}</strong>
              <span>Peserta SkillPath</span>
            </div>
          </div>
        </div>
      </aside>

      {/* CHAT CONTENT */}
      <main className="ai-main">
        <header className="ai-header">
          <div className="ai-header-title">
            <div className="ai-header-icon">✦</div>
            <div>
              <h1>AI Learning Assistant</h1>
              <p>
                Asisten belajar untuk {course.title}
              </p>
            </div>
          </div>

          <div className="ai-context-badge">
            <span className="ai-status-dot" />
            Course-specific AI
          </div>
        </header>

        <div className="ai-chat-area">
          {messages.length === 0 ? (
            <div className="ai-welcome">
              <div className="ai-welcome-icon">✦</div>

              <span className="ai-welcome-label">
                YOUR PERSONAL LEARNING ASSISTANT
              </span>

              <h2>
                Halo{user?.username ? `, ${user.username}` : ""}! 👋
                <br />
                Apa yang ingin kamu pelajari?
              </h2>

              <p>
                Saya siap membantu kamu memahami materi{" "}
                <strong>{course.title}</strong>. Tanyakan konsep,
                minta contoh, atau diskusikan materi yang belum kamu
                pahami.
              </p>

              <div className="ai-suggestions">
                <span className="ai-suggestion-heading">
                  COBA TANYAKAN
                </span>

                <div className="ai-suggestion-grid">
                  {course.suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      className="ai-suggestion-card"
                      onClick={() => handleSendMessage(suggestion)}
                    >
                      <span>✧</span>
                      {suggestion}
                      <span className="ai-suggestion-arrow">↗</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="ai-message-list">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`ai-message ${
                    message.role === "user"
                      ? "user-message"
                      : "assistant-message"
                  }`}
                >
                  {message.role === "assistant" && (
                    <div className="ai-message-avatar">✦</div>
                  )}

                  <div className="ai-message-content">
                    <span className="ai-message-sender">
                      {message.role === "user"
                        ? "Kamu"
                        : "SkillPath AI"}
                    </span>
                    <div className="ai-message-bubble">
                      {message.content}
                    </div>
                  </div>

                  {message.role === "user" && (
                    <div className="ai-message-user-avatar">
                      {user?.username?.charAt(0).toUpperCase() || "S"}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <footer className="ai-input-section">
          <div className="ai-input-wrapper">
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Tanyakan sesuatu tentang ${course.title}...`}
              rows={1}
            />

            <button
              className="ai-send-button"
              onClick={() => handleSendMessage()}
              disabled={!input.trim()}
              aria-label="Kirim pesan"
            >
              ↑
            </button>
          </div>

          <div className="ai-input-footer">
            <label>
              Materi{" "}
              <select
                value={lessonId}
                disabled={sending || !!activeConversation}
                onChange={(event) => setSelectedLessonId(Number(event.target.value))}
              >
                {lessons.length === 0 && <option value="">Belum ada materi</option>}
                {lessons.map((lesson) => (
                  <option key={lesson.id} value={lesson.id}>
                    {lesson.title}
                  </option>
                ))}
              </select>
            </label>

            {chatError && <p role="alert">{chatError}</p>}
            
            <span>
              <span className="ai-input-lock">▣</span>
              Jawaban dibatasi pada materi course ini.
            </span>
            <span>Enter untuk mengirim · Shift + Enter untuk baris baru</span>
          </div>
        </footer>
      </main>
    </div>
  );
}
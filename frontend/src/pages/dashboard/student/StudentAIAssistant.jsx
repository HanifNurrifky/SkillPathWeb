import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { aiApi, studentApi } from "../../../services/api";
import SimpleMarkdown from "../../../components/SimpleMarkdown";
import "./StudentAIAssistant.css";

const HISTORY_LIMIT = 8;

export default function StudentAIAssistant() {
  const { courseId } = useParams();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();

  const [course, setCourse] = useState(null);
  const [loadingCourse, setLoadingCourse] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [activeLessonId, setActiveLessonId] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState("");

  // Muat course, lalu riwayat percakapan tersimpan (kosong bila PATHAI_SAVE_HISTORY=0).
  useEffect(() => {
    let ignore = false;
    setLoadingCourse(true);

    studentApi
      .course(courseId)
      .then(async (data) => {
        if (ignore) return;
        const lessons = data.modules.flatMap((module) => module.lessons);
        setCourse(data);

        const requested = Number(searchParams.get("lesson"));
        const initial =
          lessons.find((lesson) => lesson.id === requested) || lessons[0];
        setActiveLessonId(initial ? initial.id : null);

        try {
          const saved = await aiApi.conversations();
          if (ignore) return;
          const lessonIds = new Set(lessons.map((lesson) => lesson.id));
          setConversations(
            saved
              .filter((item) => lessonIds.has(item.lesson))
              .map((item) => ({
                id: `server-${item.id}`,
                serverId: item.id,
                lessonId: item.lesson,
                title: item.title || `Percakapan ${item.id}`,
                messages: [],
                loaded: false,
              }))
          );
        } catch {
          // Riwayat opsional; abaikan bila gagal dimuat.
        }
      })
      .catch((err) => {
        if (!ignore) setLoadError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoadingCourse(false);
      });

    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  const lessons = course
    ? course.modules.flatMap((module) => module.lessons)
    : [];
  const activeLesson = lessons.find((lesson) => lesson.id === activeLessonId);

  const activeConversation = conversations.find(
    (conversation) => conversation.id === activeChatId
  );
  const messages = activeConversation?.messages || [];

  const suggestions = activeLesson
    ? [
        `Jelaskan ringkasan materi "${activeLesson.title}".`,
        "Berikan contoh sederhana dari materi ini.",
        "Apa poin terpenting yang perlu saya ingat?",
      ]
    : [];

  if (loadingCourse) {
    return (
      <div className="ai-not-found">
        <p>Memuat course...</p>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="ai-not-found">
        <h2>Course tidak ditemukan</h2>
        <p>{loadError || "Course yang ingin kamu akses tidak tersedia."}</p>
        <Link to="/dashboard">Kembali ke Dashboard</Link>
      </div>
    );
  }

  async function handleSendMessage(text = input) {
    const message = text.trim();
    if (!message || sending || activeLessonId === null) return;

    const userMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: message,
    };

    // Konteks percakapan sebelumnya (dipakai server bila riwayat tidak disimpan).
    const history = (activeConversation?.messages || [])
      .slice(-HISTORY_LIMIT)
      .map(({ role, content }) => ({ role, content }));

    let chatId = activeChatId;
    if (activeConversation) {
      setConversations((previous) =>
        previous.map((conversation) =>
          conversation.id === chatId
            ? {
                ...conversation,
                messages: [...conversation.messages, userMessage],
              }
            : conversation
        )
      );
    } else {
      chatId = `local-${Date.now()}`;
      setConversations((previous) => [
        {
          id: chatId,
          serverId: null,
          lessonId: activeLessonId,
          title: message.length > 35 ? message.substring(0, 35) + "..." : message,
          messages: [userMessage],
          loaded: true,
        },
        ...previous,
      ]);
      setActiveChatId(chatId);
    }

    setInput("");
    setChatError("");
    setSending(true);

    try {
      const payload = { lesson_id: activeLessonId, message, history };
      if (activeConversation?.serverId) {
        payload.conversation_id = activeConversation.serverId;
      }
      const data = await aiApi.chat(payload);

      const aiMessage = {
        id: `ai-${Date.now()}`,
        role: "assistant",
        content: data.answer,
      };
      setConversations((previous) =>
        previous.map((conversation) =>
          conversation.id === chatId
            ? {
                ...conversation,
                serverId: data.conversation_id ?? conversation.serverId,
                messages: [...conversation.messages, aiMessage],
              }
            : conversation
        )
      );
    } catch (err) {
      setChatError(err.message);
    } finally {
      setSending(false);
    }
  }

  async function handleOpenConversation(conversation) {
    setActiveChatId(conversation.id);
    setActiveLessonId(conversation.lessonId);
    setChatError("");

    if (conversation.loaded) return;
    try {
      const detail = await aiApi.conversation(conversation.serverId);
      setConversations((previous) =>
        previous.map((item) =>
          item.id === conversation.id
            ? {
                ...item,
                loaded: true,
                messages: detail.messages.map((message) => ({
                  id: `server-message-${message.id}`,
                  role: message.sender === "user" ? "user" : "assistant",
                  content: message.content,
                })),
              }
            : item
        )
      );
    } catch (err) {
      setChatError(err.message);
    }
  }

  function handleSelectLesson(lessonId) {
    if (lessonId === activeLessonId) return;
    // Percakapan terikat pada satu materi, jadi ganti materi = percakapan baru.
    setActiveLessonId(lessonId);
    setActiveChatId(null);
    setChatError("");
  }

  const handleNewChat = () => {
    setActiveChatId(null);
    setInput("");
    setChatError("");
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
              <p>{course.category || "Umum"}</p>
            </div>
          </div>
        </div>

        <div className="ai-sidebar-section">
          <span className="ai-sidebar-label">MATERI COURSE</span>

          <div className="ai-material-list">
            {lessons.map((lesson, index) => (
              <div
                className={`ai-material-item ${
                  lesson.id === activeLessonId ? "active" : ""
                }`}
                key={lesson.id}
                role="button"
                tabIndex={0}
                onClick={() => handleSelectLesson(lesson.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") handleSelectLesson(lesson.id);
                }}
                title="Pilih materi yang ingin ditanyakan"
              >
                <span className="ai-material-number">{index + 1}</span>
                <span>{lesson.title}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="ai-sidebar-section ai-history-section">
          <span className="ai-sidebar-label">RIWAYAT PERCAKAPAN</span>

          <div className="ai-history-list">
            {conversations.length > 0 ? (
              conversations.map((conversation) => (
                <button
                  key={conversation.id}
                  className={`ai-history-item ${
                    activeChatId === conversation.id ? "active" : ""
                  }`}
                  onClick={() => handleOpenConversation(conversation)}
                  title={conversation.title}
                >
                  <span>💬</span>
                  <span className="ai-history-title">{conversation.title}</span>
                </button>
              ))
            ) : (
              <p className="ai-history-empty">Belum ada percakapan.</p>
            )}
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
                Asisten belajar untuk {course.title}{activeLesson ? ` · ${activeLesson.title}` : ""}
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
                  {suggestions.map((suggestion, index) => (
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
                        : "PathAI"}
                    </span>
                    <div
                      className="ai-message-bubble"
                      style={
                        message.role === "user"
                          ? { whiteSpace: "pre-wrap" }
                          : undefined
                      }
                    >
                      {message.role === "user" ? (
                        message.content
                      ) : (
                        <SimpleMarkdown text={message.content} />
                      )}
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

          {sending && <p className="ai-history-empty">PathAI sedang menjawab...</p>}
          {chatError && (
            <p className="ai-history-empty" role="alert">
              {chatError}
            </p>
          )}
        </div>

        <footer className="ai-input-section">
          <div className="ai-input-wrapper">
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Tanyakan sesuatu tentang ${activeLesson?.title || course.title}...`}
              rows={1}
              maxLength={1000}
            />

            <button
              className="ai-send-button"
              onClick={() => handleSendMessage()}
              disabled={!input.trim() || sending || activeLessonId === null}
              aria-label="Kirim pesan"
            >
              ↑
            </button>
          </div>

          <div className="ai-input-footer">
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
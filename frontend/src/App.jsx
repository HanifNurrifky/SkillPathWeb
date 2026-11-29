import { BrowserRouter, Routes, Route, Navigate, useParams } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/dashboard/Dashboard";
import CourseManagement from "./pages/dashboard/admin/CourseManagement";
import StudentCourseDetail from "./pages/dashboard/student/StudentCourseDetail";
import StudentLearningPage from "./pages/dashboard/student/StudentLearningPage";
import StudentQuizPage from "./pages/dashboard/student/StudentQuizPage";
import StudentHistoryPage from "./pages/dashboard/student/StudentHistoryPage";
import StudentAIAssistant from "./pages/dashboard/student/StudentAIAssistant";
import CourseContentEditor from "./pages/dashboard/admin/CourseContentEditor";
import LessonQuizEditor from "./pages/dashboard/admin/LessonQuizEditor";

// Halaman pratinjau lama (data contoh) digantikan editor konten yang tersambung API.
function LegacyPreviewRedirect() {
  const { id } = useParams();
  return <Navigate to={`/admin/courses/${id}/content`} replace />;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route path="/admin/courses" element={<CourseManagement />} />
          <Route path="/preview/courses/:id" element={<LegacyPreviewRedirect />} />
          <Route path="/student/courses/:id" element={<ProtectedRoute role="student"><StudentCourseDetail /></ProtectedRoute>} />
          <Route
            path="/student/courses/:courseId/learn/:materialId"
            element={<ProtectedRoute role="student"><StudentLearningPage /></ProtectedRoute>}
          />
          <Route
            path="/student/courses/:courseId/quiz/:quizId"
            element={<ProtectedRoute role="student"><StudentQuizPage /></ProtectedRoute>}
          />
          <Route path="/student/history" element={<ProtectedRoute role="student"><StudentHistoryPage /></ProtectedRoute>} />
          <Route
            path="/student/courses/:courseId/ai"
            element={<ProtectedRoute role="student"><StudentAIAssistant /></ProtectedRoute>}
          />
          <Route path="/admin/courses/:id/content" element={<CourseContentEditor />} />
          <Route path="/admin/courses/:courseId/lessons/:lessonId/quizzes" element={<LessonQuizEditor />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
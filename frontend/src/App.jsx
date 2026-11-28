import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";

import ProtectedRoute from "./components/ProtectedRoute";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/dashboard/Dashboard";
import CourseManagement from "./pages/dashboard/admin/CourseManagement";
import CourseDetail from "./pages/dashboard/admin/CourseDetail";
import StudentCourseDetail from "./pages/dashboard/student/studentCourseDetail";
import StudentLearningPage from "./pages/dashboard/student/StudentLearningPage";
import StudentQuizPage from "./pages/dashboard/student/StudentQuizPage";
import StudentHistoryPage from "./pages/dashboard/student/StudentHistoryPage";
import StudentAIAssistant from "./pages/dashboard/student/StudentAIAssistant";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Dashboard/>}/>
          {/* <Route path="/admin/courses" element={<ProtectedRoute><CourseManagement/></ProtectedRoute>}/> */}
          <Route path="/admin/courses" element={<CourseManagement/>}/>
          <Route path="/preview/courses/:id" element={<CourseDetail/>}/>
          {/* <Route path="/student/courses/:id" element={<ProtectedRoute><StudentCourseDetail/></ProtectedRoute>}/> */}
          <Route path="/student/courses/:id" element={<StudentCourseDetail/>}/>
          {/* <Route path="/student/courses/:courseId/learn/:materialId" element={<ProtectedRoute><StudentLearningPage/></ProtectedRoute>}/> */}
          <Route path="/student/courses/:courseId/learn/:materialId" element={<StudentLearningPage/>}/>
          <Route path="/student/courses/:courseId/quiz/:quizId" element={<StudentQuizPage/>}/>
          <Route path="student/history" element={<StudentHistoryPage/>}/>
          <Route path="student/courses/:courseId/ai" element={<StudentAIAssistant/>}/>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
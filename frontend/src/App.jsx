import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";

import ProtectedRoute from "./components/ProtectedRoute";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/dashboard/Dashboard";
import CourseManagement from "./pages/dashboard/admin/CourseManagement";
import CourseDetail from "./pages/dashboard/admin/CourseDetail";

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
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
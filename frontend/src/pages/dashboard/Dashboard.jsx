
import { useAuth } from "../../context/AuthContext";

import AdminDashboard from "./admin/AdminDashboard";
import StudentDashboard from "./student/StudentDashboard";

export default function Dashboard() {
  // return <AdminDashboard />; // Test dashboard untuk admin
  return <StudentDashboard/>; // Test dashboard untuk student
  // return <StudentDashboard/>; // Test dashboard untuk student
  // const { user } = useAuth();

  // if (!user) return null;

  // switch (user.role) {
  //   case "admin":
  //     return <AdminDashboard />;

  //   case "student":
  //     return <StudentDashboard />;

  //   default:
  //     return (
  //       <div className="card">
  //         <h2>Role tidak dikenali</h2>
  //         <p>
  //           Role akun kamu belum terdaftar dalam sistem.
  //         </p>
  //       </div>
  //     );
  // }
}

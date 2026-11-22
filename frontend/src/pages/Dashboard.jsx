import { useAuth } from "../context/AuthContext";

// Placeholder dashboard. Isinya (daftar kursus yang diikuti, progres) dibangun di Fase 4.
export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="card">
      <h1>Selamat datang, {user.username}</h1>
      <p>Peran: {user.role === "admin" ? "Admin" : "Peserta Didik"}</p>
      <p>Halaman ini akan berisi kursus yang sedang kamu ikuti dan progres belajar.</p>
    </div>
  );
}

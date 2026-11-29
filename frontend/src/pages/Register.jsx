
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Register.css";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  function handleChange(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    // Validasi konfirmasi password
    if (form.password !== form.confirmPassword) {
      setError("Konfirmasi password tidak sesuai.");
      return;
    }

    // Validasi minimal password
    if (form.password.length < 8) {
      setError("Password minimal harus 8 karakter.");
      return;
    }

    setSubmitting(true);

    try {
      // Mengirim data pendaftaran ke AuthContext
      await register(
        form.username,
        form.email,
        form.password
      );

      // Kembali ke halaman utama setelah berhasil mendaftar
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="register-page">

      {/* LEFT SECTION */}
      <section className="register-visual">
        <Link to="/" className="register-brand">
          SkillPath<span>Web</span>
        </Link>

        <div className="register-visual-content">
          <div className="register-icon">✦</div>

          <h1>
            Mulai Perjalanan
            <br />
            Belajarmu Hari Ini.
          </h1>

          <p>
            Bangun keterampilan baru, temukan jalur
            pembelajaran yang sesuai, dan kembangkan
            potensimu bersama SkillPathWeb.
          </p>

          <div className="register-benefits">
            <div>✓ Temukan learning path sesuai tujuanmu</div>
            <div>✓ Pantau perkembangan belajarmu</div>
            <div>✓ Kembangkan skill secara bertahap</div>
          </div>
        </div>

        <p className="register-visual-footer">
          Learn today, grow tomorrow.
        </p>
      </section>

      {/* RIGHT SECTION */}
      <section className="register-form-section">
        <div className="register-form-container">

          <div className="register-heading">
            <span className="register-eyebrow">
              GET STARTED
            </span>

            <h2>Buat Akun Baru</h2>

            <p>
              Bergabunglah dan mulai perjalanan
              pengembangan skill-mu.
            </p>
          </div>

          <form onSubmit={handleSubmit}>

            {/* USERNAME */}
            <div className="register-field">
              <label htmlFor="username">
                Username
              </label>

              <input
                id="username"
                type="text"
                name="username"
                placeholder="Masukkan username"
                value={form.username}
                onChange={handleChange}
                required
              />
            </div>

            {/* EMAIL */}
            <div className="register-field">
              <label htmlFor="email">
                Email
              </label>

              <input
                id="email"
                type="email"
                name="email"
                placeholder="nama@email.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            {/* PASSWORD */}
            <div className="register-field">
              <label htmlFor="password">
                Password
              </label>

              <input
                id="password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Minimal 8 karakter"
                value={form.password}
                onChange={handleChange}
                minLength={8}
                required
              />
            </div>

            {/* CONFIRM PASSWORD */}
            <div className="register-field">
              <label htmlFor="confirmPassword">
                Konfirmasi Password
              </label>

              <input
                id="confirmPassword"
                type={showPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Masukkan ulang password"
                value={form.confirmPassword}
                onChange={handleChange}
                minLength={8}
                required
              />
            </div>

            {/* SHOW PASSWORD */}
            <label className="register-show-password">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(event) =>
                  setShowPassword(event.target.checked)
                }
              />
              Tampilkan password
            </label>

            {/* ERROR MESSAGE */}
            {error && (
              <p className="register-error">
                {error}
              </p>
            )}

            {/* SUBMIT */}
            <button
              type="submit"
              className="register-submit"
              disabled={submitting}
            >
              {submitting ? "Memproses..." : "Buat Akun"}
            </button>

          </form>

          <p className="register-login-link">
            Sudah memiliki akun?
            <Link to="/login"> Masuk sekarang</Link>
          </p>

          <Link to="/" className="register-back-home">
            ← Kembali ke Beranda
          </Link>

        </div>
      </section>
    </div>
  );
}

# SkillPath

Sistem e-learning berbasis web dengan asisten AI (PathAI).
Stack: React.js (frontend), Django REST Framework (backend), PostgreSQL.

## Menjalankan backend

```bash
cd backend
python -m venv .venv              # atau py -3.13 -m venv .venv    
.venv\Scripts\activate            # Windows PowerShell
pip install -r requirements.txt
copy .env.example .env            # lalu isi nilainya
# buat database "skillpath" di PostgreSQL terlebih dahulu
python manage.py migrate
python manage.py createsuperuser  # akun Admin (peran diatur di Django admin)
python manage.py runserver
```

Django admin: http://127.0.0.1:8000/admin/

## Menjalankan frontend

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

Buka http://localhost:5173

## Status

- [x] Fase 2: model basis data dan Django admin
- [x] Fase 3: registrasi, login, logout, dan halaman login/register
- [x] Fase 4: katalog (dengan kategori), detail kursus, pendaftaran, progres
- [x] Fase 5: kuis (penilaian di server)
- [x] Fase 6: PathAI (backend `/api/ai/`, frontend tersambung)
- [ ] Fase 7: pengujian dan dokumentasi

## Endpoint utama untuk peserta

| Endpoint | Fungsi |
| --- | --- |
| `GET /api/courses/` | katalog kursus terbit (id, title, description, category) |
| `POST /api/courses/<id>/enroll/` | daftar ke kursus |
| `GET /api/me/enrollments/` | kursus yang diikuti + progres |
| `GET /api/me/courses/<id>/` | modul, materi (status selesai), dan kuis |
| `GET /api/lessons/<id>/`, `PUT /api/lessons/<id>/completion/` | isi materi, tandai selesai |
| `GET /api/quizzes/<id>/`, `POST /api/quizzes/<id>/attempts/` | ambil dan kirim kuis |
| `GET /api/me/attempts/` | riwayat hasil kuis |
| `POST /api/ai/chat/` | tanya PathAI tentang satu materi |

Setelah menarik perubahan ini jalankan `python manage.py migrate` (ada migrasi baru `courses.0002_course_category`).

Tugas Kelompok Pemrograman WEB Universitas Gunadarma

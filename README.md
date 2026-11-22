HEAD
# SkillPath

Sistem e-learning berbasis web dengan asisten AI (PathAI).
Stack: React.js (frontend), Django REST Framework (backend), PostgreSQL.

## Menjalankan backend

```bash
cd backend
python -m venv .venv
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
- [x] Fase 3: registrasi, login, logout, dan halaman login/register (frontend)
- [ ] Fase 4: katalog, detail kursus, pendaftaran, progres
- [ ] Fase 5: kuis
- [ ] Fase 6: PathAI
- [ ] Fase 7: pengujian dan dokumentasi

Tugas Kelompok Pemrograman WEB Universitas Gunadarma
1f70fd865389b7c2de1583c2b41d9f1b6752a0cf

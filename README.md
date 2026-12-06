# Doctors Suite

A full-stack doctor appointment booking app with a patient frontend, an admin dashboard, and a Node/Express API.

## Project structure

- `frontend/` – Patient-facing React app (Vite + Tailwind)
- `admin/` – Admin dashboard React app (Vite + Tailwind)
- `backend/` – Express API + MongoDB + Cloudinary uploads

## Features

### Patient app
- Browse doctors and filter by speciality
- View doctor profiles and available time slots
- Create an account / log in
- Book and cancel appointments
- Manage profile (including photo upload)

### Admin app
- Secure admin login (env-configured credentials)
- Dashboard stats and latest appointments
- Add doctors (with image upload)
- Manage doctor availability
- View/cancel appointments
- Basic settings

### Backend
- JWT auth (admin + users)
- Input validation for doctor creation
- MongoDB models for users, doctors, appointments, settings
- CORS allowlist, basic security headers, and auth rate limiting
- Health endpoint: `GET /api/health`

## Setup

### 1) Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

Set the values in `backend/.env` (MongoDB URI, JWT secret, admin credentials, Cloudinary keys).

### 2) Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

### 3) Admin

```bash
cd admin
cp .env.example .env
npm install
npm run dev
```

## API (main endpoints)

- `POST /api/user/register` – register
- `POST /api/user/login` – login
- `GET /api/user/get-profile` – current user (auth)
- `POST /api/user/update-profile` – update profile (auth, multipart)
- `POST /api/user/book-appointment` – book slot (auth)
- `GET /api/user/appointments` – my appointments (auth)
- `POST /api/user/cancel-appointment` – cancel (auth)
- `GET /api/doctor/doctors-list` – public doctor list
- `POST /api/admin/login` – admin login
- `POST /api/admin/add-doctor` – add doctor (admin, multipart)
- `GET /api/admin/doctor-list` – list doctors (admin)
- `POST /api/admin/change-availability` – toggle availability (admin)
- `GET /api/admin/appointments` – all appointments (admin)
- `POST /api/admin/cancel-appointment` – cancel appointment (admin)
- `GET /api/admin/dashboard` – dashboard stats (admin)
- `GET/PUT /api/admin/settings` – settings (admin)

## Notes for production

- Use strong `JWT_SECRET_KEY` and admin credentials.
- Configure `FRONTEND_URL` and `ADMIN_URL` for CORS.
- Serve over HTTPS and use a managed MongoDB instance.
- Cloudinary credentials are required for image uploads.
- Consider adding refresh tokens, audit logging, and persistent rate limiting (Redis) for higher scale.

# Zaysha Jahan Supty — Premium 3D Personal Portfolio

A full-stack, interactive 3D feminine personal portfolio website and admin dashboard built with **React, TypeScript, Tailwind CSS, Three.js / React Three Fiber, Framer Motion, GSAP, Node.js, Express.js, and MongoDB**.

## Project Structure
- `backend/` — Express.js API, Mongoose models (`Admin`, `SiteSettings`, `Album`, `Photo`, `Message`), JWT authentication, Multer + Cloudinary/local image storage, and persistent embedded MongoDB fallback.
- `frontend/` — Vite + React + TypeScript + Tailwind CSS + Three.js 3D scene + Admin Dashboard.

## Setup Instructions

### 1. Database (MongoDB)
Update `backend/.env` (see `backend/.env.example`):
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/supty_portfolio
JWT_SECRET=your_secure_random_secret
FRONTEND_URL=http://localhost:5173
```
- If you have a local MongoDB service or MongoDB Atlas cluster configured in `MONGODB_URI`, the backend connects to it directly.
- If no external MongoDB server is running locally, the backend automatically starts a **persistent embedded MongoDB instance** storing data on disk in `backend/data/db/`.
- *(Optional)* Add `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in `backend/.env` for cloud image hosting. If omitted, uploaded images are stored safely in `backend/uploads/`.

### 2. Start the Backend
```bash
cd backend
npm install
node server.js
```
On first run, the backend automatically seeds the initial admin account and default settings for **Zaysha Jahan Supty**.

### 3. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

## Admin Login
Navigate to `http://localhost:5173/admin` (or click the small lock icon in the navbar):
- **Username:** `supty`
- **Password:** `12345678`

You can change your username and password anytime in **Admin Dashboard → Settings**.

## Deployment
- **Frontend:** Deploy `frontend/` to Vercel or Netlify (`npm run build` → `dist/`). Set `VITE_API_URL` to your deployed backend URL.
- **Backend:** Deploy `backend/` to Render, Railway, or Fly.io with `MONGODB_URI`, `JWT_SECRET`, `FRONTEND_URL`, and `CLOUDINARY_*` environment variables configured.

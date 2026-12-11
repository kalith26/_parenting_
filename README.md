# LittleSteps – Parenting & Child Learning Platform

A full-stack parenting and child development platform for parents raising children aged **1–10 years**, built with **Next.js (App Router, TypeScript, Tailwind CSS)** and **Python FastAPI (SQLAlchemy, PostgreSQL/SQLite, JWT Auth, Gemini AI)**.

## Quick Start (Local Development)

### 1. Backend (FastAPI)
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
- API Docs (Swagger): `http://localhost:8000/docs`
- By default, `DATABASE_URL` falls back to local SQLite (`littlesteps.db`) for instant local startup, or configure PostgreSQL in `.env`.

### 2. Frontend (Next.js)
```bash
cd frontend
npm install
npm run dev
```
- App: `http://localhost:3000`

### 3. Docker Compose (PostgreSQL + Backend + Frontend)
```bash
cp .env.example .env
docker compose up --build
```

# Quick Start Guide
# Crisis Response System

## Prerequisites

- **Docker Desktop** (recommended): https://docker.com
- **Python 3.11+** (alternative)
- **Node.js 18+** (alternative)

## Quick Start (Docker)

```powershell
# From project root
cd scripts
.\setup.ps1 start
```

Then open http://localhost:3000 for the web dashboard.

## Quick Start (Without Docker)

### 1. Start Database (use existing or cloud)

```bash
# Option A: Use existing RDS
# Edit backend/api/.env with your DB URL

# Option B: Local PostgreSQL
# Install PostgreSQL and create database crisis_response
```

### 2. Start Backend API

```bash
cd backend/api
pip install -r requirements.txt   # or uv sync
uvicorn main:app --reload
```

### 3. Start ML Service

```bash
cd backend/ml
pip install -r requirements.txt
python server.py
```

### 4. Start Web Dashboard

```bash
cd frontend/web
npm install
npm run dev
```

### 5. Start Mobile Dev

```bash
cd frontend/mobile
flutter pub get
flutter run
```

## Services

| Service | URL | Description |
|--------|-----|-----------|
| Web Dashboard | http://localhost:3000 | Main admin interface |
| API | http://localhost:8000 | REST API |
| API Docs | http://localhost:8000/docs | OpenAPI docs |
| ML Service | http://localhost:8001 | AI triage |
| PostgreSQL | localhost:5432 | Database |
| Redis | localhost:6379 | Cache |

## Environment Variables

Create `backend/api/.env`:

```env
DATABASE_URL=postgresql+asyncpg://user:pass@host:5432/crisis_response
REDIS_URL=redis://host:6379
SECRET_KEY=your-secret-key
```

## Troubleshooting

### Port already in use

Edit `infra/docker/docker-compose.local.yml` to change ports.

### Database connection errors

- Check DATABASE_URL in .env
- Ensure database is running
- Check security groups (AWS)

### API errors

Check logs:
```bash
.\setup.ps1 logs api
```
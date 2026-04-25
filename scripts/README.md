# Scripts

PowerShell scripts for Windows - use `.ps1` extension
Bash scripts for Linux/Mac - use `.sh` extension

## Quick Commands

### Docker Mode (requires Docker Desktop)

```powershell
# Start all services
.\setup.ps1 start

# Check status
.\setup.ps1 status

# View logs
.\setup.ps1 logs

# Stop all
.\setup.ps1 stop
```

### Manual Mode (without Docker)

```powershell
# API
cd ../backend/api
python -m pip install -r requirements.txt
uvicorn main:app --port 8000 --reload

# ML Service  
cd ../backend/ml
python -m pip install -r requirements.txt
python server.py

# Web
cd ../frontend/web
npm install
npm run dev
```
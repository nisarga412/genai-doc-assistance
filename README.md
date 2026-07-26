# 🤖 GenAI Document Assistant

Gemini-powered document assistant with a FastAPI backend and a React + Vite frontend. Users can upload PDF, DOCX, or TXT files, then ask questions or run document tasks on the extracted text.

## What You Need

- Python 3.12
- Node.js 18+
- A Google Gemini API key from https://aistudio.google.com/app/apikey

## Project Structure

- `backend/` FastAPI API, Gemini integration, document parsing
- `frontend/` React app for upload and document interaction

## Backend Setup

Windows PowerShell:

```powershell
cd backend
py -3 -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
```

Windows Command Prompt:

```bat
cd backend
py -3 -m venv .venv
.venv\Scripts\activate.bat
pip install -r requirements.txt
copy .env.example .env
```

Ubuntu / Linux / macOS:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Edit [backend/.env](backend/.env) and add your Gemini key:

```env
GEMINI_API_KEY=your-gemini-api-key-here
GEMINI_MODEL=gemini-2.5-flash
APP_PORT=8000
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
```

Run the backend:

```bash
cd backend
source .venv/bin/activate
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

On Windows PowerShell or Command Prompt, activate the virtual environment with `.venv\Scripts\Activate.ps1` or `.venv\Scripts\activate.bat` before running `uvicorn main:app --reload --host 0.0.0.0 --port 8000`.

Backend URLs:

- http://localhost:8000
- http://localhost:8000/docs
- http://localhost:8000/redoc

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

- http://localhost:5173

If the frontend cannot call the backend, confirm the backend is running and `CORS_ORIGINS` in [backend/.env](backend/.env) includes `http://localhost:5173`.

## Running Tests

```bash
cd backend
pytest -v
```

## Notes

- The backend uses Gemini only.
- `.env` is required in `backend/`; `.env.example` is provided as a template.
- Uploaded documents are stored in memory, so they are lost when the backend restarts.

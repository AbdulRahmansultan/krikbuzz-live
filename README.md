# Krikbuzz Live 🏏

A real-time cricket match centre built with Django, Django REST Framework, React, TypeScript, and WebSockets.

## 🚀 Features

- Live cricket scoreboard
- Ball-by-ball match updates
- Real-time match WebSockets
- JWT authentication
- Fan live chat
- Match predictions
- Prediction leaderboard
- AI-powered cricket commentary using Gemini API
- Ask the Match AI assistant
- Role-based permissions

## 🛠️ Tech Stack

**Backend**
- Python
- Django
- Django REST Framework
- Django Channels
- Daphne
- Redis
- SimpleJWT

**Frontend**
- React
- TypeScript
- Vite
- Tailwind CSS

**AI**
- Google Gemini API

## 📁 Project Structure

```text
krikbuzz-live/
├── backend/
│   ├── accounts/
│   ├── ai_assistant/
│   ├── chat/
│   ├── config/
│   ├── matches/
│   └── predictions/
├── frontend/
├── docs/
├── simulator/
└── README.md
```

## ⚙️ Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/AbdulRahmansultan/krikbuzz-live.git
cd krikbuzz-live
```

### 2. Backend setup

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file in the backend directory and configure your required environment variables, including `SECRET_KEY`, `DEBUG`, and your Gemini API key.

Run migrations:

```bash
python manage.py migrate
```

Start Redis if using the existing Docker container:

```bash
docker start krikbuzz-redis
```

Start the Django ASGI server:

```bash
daphne -b 127.0.0.1 -p 8000 config.asgi:application
```

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

## 🔗 Local Development

- Frontend: http://localhost:5173
- Backend API: http://127.0.0.1:8000

## 🔐 Security

- JWT-based authentication
- Role-based access control
- Environment-based secret configuration
- Chat moderation and rate limiting

## 👨‍💻 Author

**Abdul Rahman**

GitHub: https://github.com/AbdulRahmansultan

---

⭐ If you like this project, consider giving it a star!
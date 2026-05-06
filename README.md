# 🤖 Gemini Chat Application

A secure chat app with **React frontend** and **Node.js backend** powered by Google Gemini API.

## 🚀 Quick Start

```bash
# Install
npm install && cd server && npm install && cd ..

# Configure API key
cd server && echo "GEMINI_API_KEY=your_key" >> .env && cd ..

# Run both servers
npm run dev:all
```

**Access:** Frontend at http://localhost:5173 | Backend at http://localhost:5000

---

## ✨ Features

- 💬 Multi-chat interface with history
- 🤖 Switch between Gemini models
- ⚡ Real-time streaming responses (SSE)
- 🔐 **Secure API key storage (backend only)**
- 🎨 Dark/light themes
- 📝 Markdown + code syntax highlighting
- 💾 Persistent localStorage for chats
- 🔄 Auto-retry with exponential backoff

---

## 🛠️ Tech Stack

**Frontend:** React 18, Vite, TailwindCSS, Framer Motion, React Router, React Markdown  
**Backend:** Node.js, Express, @google/generative-ai SDK, CORS, dotenv

---

## 🔧 Setup

### Prerequisites
- Node.js 16+
- Google API Key from [aistudio.google.com](https://aistudio.google.com/app/apikey)

### Installation

1. **Install dependencies**
   ```bash
   npm install
   cd server && npm install && cd ..
   ```

2. **Set up environment variables**
   ```bash
   # Backend
   cd server
   cp .env.example .env  # or manually create .env
   # Edit server/.env and add:
   # GEMINI_API_KEY=your_actual_key
   cd ..

   # Frontend (already configured)
   # .env should have: VITE_BACKEND_URL=http://localhost:5000
   ```

3. **Run the project**
   ```bash
   npm run dev:all
   ```

---

## 📁 Structure

```
src/                components/, hooks/, services/, context/
server/            index.js (Express), routes/, services/
.env                VITE_BACKEND_URL=http://localhost:5000
server/.env         GEMINI_API_KEY=your_key (NOT in git)
```

---

## 🔒 Security

✅ **API key stored ONLY on backend** (never in frontend)  
✅ Environment variables via `.env`  
✅ CORS-protected endpoints  
✅ `.env` in `.gitignore`

---

## 📚 API Endpoints

| Method | Endpoint | Response |
|--------|----------|----------|
| POST | `/api/chat` | SSE stream |
| POST | `/api/chat/complete` | JSON object |
| GET | `/api/chat/models` | Available models |
| GET | `/health` | Server status |

---

## 🐛 Troubleshooting

**Port in use?**
```bash
Get-Process -Name node | Stop-Process -Force
```

**Backend won't start?**
```bash
# Verify API key in server/.env
grep GEMINI_API_KEY server/.env
```

**CORS errors?**
- Backend on 5000 ✓
- Frontend `.env` has `VITE_BACKEND_URL=http://localhost:5000` ✓
- Check backend logs ✓

---

## 📝 Scripts

```bash
npm run dev:all       # Frontend + Backend
npm run dev           # Frontend only
npm run dev:backend   # Backend only
npm run build         # Build for production
```

---

## 🔗 Links

- [Gemini API](https://ai.google.dev)
- [React](https://react.dev)
- [Express](https://expressjs.com)

**Made with React, Vite, Express & Google Gemini**

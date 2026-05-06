import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import chatRoutes from './routes/chat.js';

// Load environment variables from .env file
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ===== MIDDLEWARE =====
// Parse JSON request bodies
app.use(express.json());

// Enable CORS for frontend communication
const corsOrigin = process.env.NODE_ENV === 'development' 
  ? /^http:\/\/(localhost|127\.0\.0\.1):\d+$/ // Allow any localhost or 127.0.0.1 port in development
  : (process.env.FRONTEND_URL || 'http://localhost:5173');

app.use(cors({
  origin: corsOrigin,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  credentials: true,
  optionsSuccessStatus: 200
}));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ===== ROUTES =====
app.use('/api/chat', chatRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    message: 'Gemini Backend API is running'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.path} does not exist`,
    availableEndpoints: [
      'POST /api/chat',
      'GET /health'
    ]
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('[ERROR]', err);
  
  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';
  
  res.status(status).json({
    error: true,
    status,
    message,
    timestamp: new Date().toISOString(),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// ===== START SERVER =====
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════╗
║     🚀 Gemini Backend API Server Running       ║
║     Port: ${PORT}                              ║
║     Status: Ready to accept requests          ║
║     Health Check: http://localhost:${PORT}/health  ║
╚════════════════════════════════════════════════╝
  `);
  
  // Check if API key is configured
  if (!process.env.GEMINI_API_KEY) {
    console.warn(`
⚠️  WARNING: GEMINI_API_KEY is not set!
    Please add your API key to .env file:
    GEMINI_API_KEY=your_api_key_here
    `);
  }
});

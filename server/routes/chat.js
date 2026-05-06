import express from 'express';
import GeminiService from '../services/geminiService.js';

const router = express.Router();

// Initialize Gemini service lazily on first request to ensure .env is loaded
let geminiService = null;

function getGeminiService() {
  if (!geminiService) {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY environment variable is not set');
    }
    geminiService = new GeminiService(process.env.GEMINI_API_KEY);
  }
  return geminiService;
}

/**
 * GET /api/chat/models
 * Returns list of available models
 */
router.get('/models', (req, res) => {
  try {
    const models = getGeminiService().getAvailableModels();
    res.json({
      success: true,
      models
    });
  } catch (error) {
    console.error('[Chat Routes Error]', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/chat
 * Sends a message to Gemini and streams the response
 * 
 * Request body:
 * {
 *   message: string,        // User message
 *   history: Array,         // Chat history [{role, parts}]
 *   model: string          // Model name (optional, defaults to gemini-2.5-flash)
 * }
 * 
 * Response:
 * Streams text chunks as Server-Sent Events (SSE) format
 */
router.post('/', async (req, res) => {
  try {
    const { message, history = [], model = 'gemini-2.5-flash' } = req.body;

    // Validation
    if (!message || typeof message !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Invalid request: message is required and must be a string'
      });
    }

    if (message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Invalid request: message cannot be empty'
      });
    }

    console.log(`[Chat API] Received message: "${message.substring(0, 50)}..."`);
    console.log(`[Chat API] Model: ${model}, History length: ${history.length}`);

    // Set streaming headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Access-Control-Allow-Origin', '*');

    // Get streaming response from Gemini
    const stream = await getGeminiService().sendMessageStream(message, history, model);

    let totalChunks = 0;
    let totalText = '';

    // Stream the response
    for await (const chunk of stream) {
      try {
        const chunkText = chunk.text();
        totalText += chunkText;
        totalChunks++;

        // Send chunk as SSE format
        res.write(`data: ${JSON.stringify({
          success: true,
          chunk: chunkText,
          isStreamEnd: false
        })}\n\n`);

        console.log(`[Chat Stream] Chunk ${totalChunks}: ${chunkText.length} chars`);
      } catch (chunkError) {
        console.warn('[Chat Stream] Failed to process chunk:', chunkError.message);
        // Skip chunks that can't be processed (e.g., safety blocks)
        continue;
      }
    }

    // Send stream end marker
    res.write(`data: ${JSON.stringify({
      success: true,
      chunk: '',
      isStreamEnd: true,
      totalChunks,
      totalTextLength: totalText.length
    })}\n\n`);

    console.log(`[Chat API] Stream complete. Total: ${totalChunks} chunks, ${totalText.length} chars`);
    res.end();

  } catch (error) {
    console.error('[Chat API Error]', error.message);

    // Send error as SSE
    res.write(`data: ${JSON.stringify({
      success: false,
      error: error.message,
      isStreamEnd: true,
      errorCode: error.status || 500
    })}\n\n`);

    res.end();
  }
});

/**
 * POST /api/chat/complete
 * Non-streaming endpoint that returns full response
 * Useful for simpler integration
 */
router.post('/complete', async (req, res) => {
  try {
    const { message, history = [], model = 'gemini-2.5-flash' } = req.body;

    // Validation
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Invalid request: message is required and must be a non-empty string'
      });
    }

    console.log(`[Chat Complete] Calling model: ${model}`);

    // Get non-streaming response
    const response = await getGeminiService().sendMessage(message, history, model);

    res.json({
      success: true,
      response,
      model,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('[Chat Complete Error]', error.message);

    const status = error.status || 500;
    res.status(status).json({
      success: false,
      error: error.message,
      errorCode: status,
      timestamp: new Date().toISOString()
    });
  }
});

export default router;

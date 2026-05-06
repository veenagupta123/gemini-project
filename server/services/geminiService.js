import { GoogleGenerativeAI } from '@google/generative-ai';

class GeminiService {
  constructor(apiKey) {
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is required');
    }
    this.client = new GoogleGenerativeAI(apiKey);
    this.apiKey = apiKey;
  }

  /**
   * Send a message to Gemini and get a streaming response
   * @param {string} message - User message
   * @param {Array} history - Chat history for context
   * @param {string} modelName - Model to use (e.g., 'gemini-2.5-flash')
   * @returns {Promise<ReadableStream>} - Streaming response
   */
  async sendMessageStream(message, history = [], modelName = 'gemini-2.5-flash') {
    try {
      console.log(`[Gemini] Calling model: ${modelName}`);
      console.log(`[Gemini] Message length: ${message.length} chars`);
      console.log(`[Gemini] History length: ${history.length} messages`);

      const model = this.client.getGenerativeModel({ model: modelName });
      const chat = model.startChat({
        history: history || [],
      });

      const stream = await this._makeRequestWithRetry(chat, message);
      return stream;
    } catch (error) {
      console.error('[Gemini Error]', error.message);
      throw error;
    }
  }

  /**
   * Send a message and get full response (non-streaming)
   * @param {string} message - User message
   * @param {Array} history - Chat history
   * @param {string} modelName - Model to use
   * @returns {Promise<string>} - Full response text
   */
  async sendMessage(message, history = [], modelName = 'gemini-2.5-flash') {
    try {
      console.log(`[Gemini] Calling model (non-stream): ${modelName}`);

      const model = this.client.getGenerativeModel({ model: modelName });
      const chat = model.startChat({
        history: history || [],
      });

      const result = await this._makeRequestWithRetry(chat, message);
      
      // For non-streaming, collect all chunks
      let fullText = '';
      for await (const chunk of result) {
        fullText += chunk.text();
      }

      console.log(`[Gemini] Response length: ${fullText.length} chars`);
      return fullText;
    } catch (error) {
      console.error('[Gemini Error]', error.message);
      throw error;
    }
  }

  /**
   * Make request with retry logic for rate limiting (503 errors)
   * @private
   */
  async _makeRequestWithRetry(chat, message, retries = 3, delay = 1000) {
    try {
      const stream = await chat.sendMessageStream(message);
      return stream.stream;
    } catch (error) {
      // Retry on 503 Service Unavailable
      if ((error.status === 503 || error.message?.includes('503')) && retries > 0) {
        console.warn(`[Gemini] Model overloaded (503), retrying in ${delay}ms... (${retries} retries left)`);
        await new Promise(resolve => setTimeout(resolve, delay));
        return this._makeRequestWithRetry(chat, message, retries - 1, delay * 2);
      }
      throw error;
    }
  }

  /**
   * List available models
   * @private - This would require additional API permissions
   */
  getAvailableModels() {
    return [
      { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash' },
      { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro' },
      { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash' }
    ];
  }
}

export default GeminiService;

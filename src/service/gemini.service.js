/**
 * Gemini Service - Backend API Client
 * 
 * This service now communicates with the secure backend API instead of 
 * directly calling Gemini. The API key is kept secure on the backend.
 */

// Normalize backend URL - remove trailing slashes
const normalizeUrl = (url) => url ? url.replace(/\/+$/, '') : '';
const BACKEND_URL = normalizeUrl(import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000');

const GeminiService = {
    /**
     * Send message to backend API with streaming response
     * @param {string} message - User message
     * @param {Array} history - Chat history
     * @param {string} apiKey - DEPRECATED: No longer used (kept for compatibility)
     * @param {string} modelName - Model to use
     * @returns {AsyncIterable} - Async generator that yields response chunks
     */
    sendMessages: async function* (message, history, apiKey, modelName) {
        if (!message) {
            throw new Error("Message is required");
        }

        const requestBody = {
            message,
            history: history || [],
            model: modelName || 'gemini-2.5-flash'
        };

        console.log('[GeminiService] Sending request to backend:', {
            url: `${BACKEND_URL}/api/chat`,
            messageLength: message.length,
            historyLength: history.length,
            model: modelName
        });

        try {
            const response = await fetch(`${BACKEND_URL}/api/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestBody)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
            }

            if (!response.body) {
                throw new Error("No response body from server");
            }

            // Handle streaming response (Server-Sent Events)
            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let buffer = '';
            let isStreamComplete = false;

            while (!isStreamComplete) {
                const { done, value } = await reader.read();
                if (done) break;

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');

                // Process complete lines
                for (let i = 0; i < lines.length - 1; i++) {
                    const line = lines[i].trim();
                    if (line.startsWith('data: ')) {
                        try {
                            const data = JSON.parse(line.slice(6));
                            
                            if (data.success && data.chunk) {
                                console.log('[GeminiService] Chunk received:', {
                                    length: data.chunk.length,
                                    chunkCount: data.totalChunks
                                });
                                yield { text: () => data.chunk };
                            }

                            if (data.isStreamEnd) {
                                console.log('[GeminiService] Stream ended');
                                isStreamComplete = true;
                                break;
                            }

                            if (!data.success && data.error) {
                                throw new Error(data.error);
                            }
                        } catch (e) {
                            console.warn('[GeminiService] Failed to parse SSE line:', line);
                        }
                    }
                }

                // Keep incomplete line in buffer
                buffer = lines[lines.length - 1];
            }

            // Cleanup
            reader.releaseLock();

        } catch (error) {
            console.error('[GeminiService] Error:', error);
            throw error;
        }
    }
};

export default GeminiService;

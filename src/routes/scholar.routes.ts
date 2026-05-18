/**
 * Scholar Routes Module
 * 
 * Handles the Biblical Scholar chat feature
 * Provides AI-powered theological discussions
 * 
 * @module ScholarRoutes
 */

import { Router } from 'express';
import { deepseekService } from '../services/deepseek.service';
import { validateScholarRequest } from '../middleware/validation.middleware';
import { scholarRateLimiter } from '../middleware/rateLimiter.middleware';
import { logger } from '../services/logger.service';
import { AIProviderError } from '../middleware/errorHandler.middleware';

const router = Router();

/**
 * POST /api/scholar/chat
 * Engages in theological discussion with the Biblical Scholar AI
 * 
 * Request body:
 * {
 *   "messages": ChatMessage[],
 *   "context": string (current quiz context)
 * }
 * 
 * Response:
 * {
 *   "text": string (AI response)
 * }
 */
router.post('/chat', scholarRateLimiter, validateScholarRequest, async (req, res, next) => {
  const startTime = Date.now();
  const { messages, context } = req.body;
  
  try {
    logger.info(`Scholar chat request received. Messages: ${messages.length}, Context length: ${context.length}`);
    
    // Get AI response from DeepSeek
    const response = await deepseekService.scholarChat(messages, context);
    
    // Validate response
    if (!response || response.trim().length === 0) {
      throw new AIProviderError('The Scholar is deep in thought. Please try your question again.');
    }
    
    const duration = Date.now() - startTime;
    logger.info(`Scholar response generated in ${duration}ms. Response length: ${response.length}`);
    
    res.json({ 
      text: response,
      generationTime: duration
    });
  } catch (error) {
    next(error);
  }
});

export default router;
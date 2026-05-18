/**
 * Study Routes Module
 * 
 * Handles study-related endpoints including:
 * - Flashcard generation for Bible study
 * 
 * @module StudyRoutes
 */

import { Router } from 'express';
import { deepseekService } from '../services/deepseek.service';
import { getCachedFlashcards, cacheFlashcards } from '../services/cache.service';
import { validateFlashcardRequest } from '../middleware/validation.middleware';
import { rateLimiter } from '../middleware/rateLimiter.middleware';
import { logger } from '../services/logger.service';
import { AIProviderError } from '../middleware/errorHandler.middleware';

const router = Router();

/**
 * POST /api/study/flashcards
 * Generates flashcards for Bible study on a specific topic
 * 
 * Request body:
 * {
 *   "topic": string (e.g., "Faith", "Salvation", "Grace")
 * }
 * 
 * Response:
 * {
 *   "cards": Flashcard[]
 * }
 */
router.post('/flashcards', rateLimiter, validateFlashcardRequest, async (req, res, next) => {
  const startTime = Date.now();
  const { topic } = req.body;
  
  try {
    logger.info(`Flashcard request received for topic: ${topic}`);
    
    // Check cache first
    let cards = getCachedFlashcards(topic);
    
    if (cards) {
      logger.info(`Cache hit for flashcards topic: ${topic}`);
      return res.json({ 
        cards,
        cached: true,
        generationTime: 0
      });
    }
    
    // Generate new flashcards via DeepSeek
    logger.info(`Generating new flashcards for topic: ${topic}`);
    cards = await deepseekService.generateFlashcards(topic);
    
    // Validate response
    if (!cards || cards.length === 0) {
      throw new AIProviderError('No flashcards were generated. Please try a different topic.');
    }
    
    // Cache for future requests
    cacheFlashcards(topic, cards);
    
    const duration = Date.now() - startTime;
    logger.info(`Generated ${cards.length} flashcards in ${duration}ms`);
    
    res.json({ 
      cards,
      cached: false,
      generationTime: duration
    });
  } catch (error) {
    next(error);
  }
});

export default router;
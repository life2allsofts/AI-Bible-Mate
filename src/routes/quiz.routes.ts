/**
 * Quiz Routes Module
 * 
 * Handles all quiz-related endpoints including:
 * - Question generation
 * - Daily challenges
 * - Popular question generation
 * 
 * @module QuizRoutes
 */

import { Router } from 'express';
import { deepseekService } from '../services/deepseek.service';
import { getCachedQuizQuestions, setCachedQuizQuestions, getCachedDailyChallenge, cacheDailyChallenge } from '../services/cache.service';
import { validateQuizRequest, validateDailyRequest } from '../middleware/validation.middleware';
import { rateLimiter } from '../middleware/rateLimiter.middleware';
import { logger } from '../services/logger.service';
import { AIProviderError } from '../middleware/errorHandler.middleware';

const router = Router();

/**
 * POST /api/quiz/questions
 * Generates Bible quiz questions based on level, category, and difficulty
 * 
 * Request body:
 * {
 *   "level": number (1-5),
 *   "category": string (optional, default "All"),
 *   "difficulty": "Easy" | "Normal" | "Hard" | "Expert" (optional, default "Normal")
 * }
 * 
 * Response:
 * {
 *   "questions": QuizQuestion[]
 * }
 */
router.post('/questions', rateLimiter, validateQuizRequest, async (req, res, next) => {
  const startTime = Date.now();
  
  try {
    const { level, category, difficulty } = req.body;
    
    // Create cache key from request parameters
    const cacheParams = { level, category, difficulty };
    
    // Check cache first to avoid unnecessary API calls
    let questions = getCachedQuizQuestions(cacheParams);
    
    if (questions) {
      // Cache hit - return cached questions
      logger.info(`Cache hit for quiz questions: level ${level}, ${category}, ${difficulty}`);
      return res.json({ 
        questions,
        cached: true,
        generationTime: 0
      });
    }
    
    // Cache miss - generate new questions via DeepSeek
    logger.info(`Cache miss for quiz questions: generating new set for level ${level}`);
    
    questions = await deepseekService.generateQuizQuestions({
      level,
      category,
      difficulty,
    });
    
    // Validate response has questions
    if (!questions || questions.length === 0) {
      throw new AIProviderError('No questions were generated. Please try again.');
    }
    
    // Cache the generated questions for future requests
    setCachedQuizQuestions(cacheParams, questions);
    
    const duration = Date.now() - startTime;
    logger.info(`Generated ${questions.length} questions in ${duration}ms`);
    
    res.json({ 
      questions,
      cached: false,
      generationTime: duration
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/quiz/daily
 * Generates a unique daily challenge question
 * Same date returns same question for all users
 * 
 * Request body:
 * {
 *   "date": string (ISO date string)
 * }
 * 
 * Response:
 * {
 *   "question": QuizQuestion
 * }
 */
router.post('/daily', rateLimiter, validateDailyRequest, async (req, res, next) => {
  const startTime = Date.now();
  
  try {
    const { date } = req.body;
    
    // Check cache for today's challenge
    let question = getCachedDailyChallenge(date);
    
    if (question) {
      logger.info(`Cache hit for daily challenge: ${date}`);
      return res.json({ 
        question,
        cached: true
      });
    }
    
    // Generate new daily challenge
    logger.info(`Generating new daily challenge for ${date}`);
    question = await deepseekService.generateDailyChallenge(date);
    
    // Cache for future requests on the same date
    cacheDailyChallenge(date, question);
    
    const duration = Date.now() - startTime;
    logger.info(`Daily challenge generated in ${duration}ms`);
    
    res.json({ 
      question,
      cached: false
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/quiz/generate-popular
 * Generates questions based on common Christian inquiries
 * 
 * Request body:
 * {
 *   "topic": string (optional, default "General Wisdom")
 * }
 * 
 * Response:
 * {
 *   "questions": QuizQuestion[]
 * }
 */
router.post('/generate-popular', rateLimiter, async (req, res, next) => {
  const startTime = Date.now();
  const { topic = 'General Wisdom' } = req.body;
  
  try {
    logger.info(`Generating popular questions for topic: ${topic}`);
    
    const questions = await deepseekService.generatePopularQuestions(topic);
    
    if (!questions || questions.length === 0) {
      throw new AIProviderError('Failed to generate popular questions. Please try again.');
    }
    
    const duration = Date.now() - startTime;
    logger.info(`Generated ${questions.length} popular questions in ${duration}ms`);
    
    res.json({ 
      questions,
      generationTime: duration
    });
  } catch (error) {
    next(error);
  }
});

export default router;
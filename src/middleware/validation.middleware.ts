/**
 * Request Validation Middleware
 * 
 * Ensures all incoming requests have valid data before processing.
 * Prevents malformed requests from reaching the AI service.
 * 
 * @module ValidationMiddleware
 */

import { Request, Response, NextFunction } from 'express';
import { logger } from '../services/logger.service';

/**
 * Validates quiz question generation request
 * Checks level, category, and difficulty parameters
 */
export const validateQuizRequest = (req: Request, res: Response, next: NextFunction) => {
  const { level, category, difficulty } = req.body;

  // Validate level (1-5)
  if (level === undefined || level === null) {
    logger.warn('Quiz request missing level parameter');
    return res.status(400).json({
      success: false,
      error: 'Missing required parameter: level',
      errorCode: 'MISSING_LEVEL'
    });
  }

  const levelNum = Number(level);
  if (isNaN(levelNum) || levelNum < 1 || levelNum > 5) {
    logger.warn(`Invalid level value: ${level}`);
    return res.status(400).json({
      success: false,
      error: 'Level must be a number between 1 and 5',
      errorCode: 'INVALID_LEVEL'
    });
  }

  // Validate category (optional but must be string if provided)
  if (category !== undefined && typeof category !== 'string') {
    return res.status(400).json({
      success: false,
      error: 'Category must be a string',
      errorCode: 'INVALID_CATEGORY'
    });
  }

  // Validate difficulty (if provided, must be valid option)
  const validDifficulties = ['Easy', 'Normal', 'Hard', 'Expert'];
  if (difficulty && !validDifficulties.includes(difficulty)) {
    return res.status(400).json({
      success: false,
      error: 'Difficulty must be one of: Easy, Normal, Hard, Expert',
      errorCode: 'INVALID_DIFFICULTY'
    });
  }

  // Add validated and sanitized values to request
  req.body.level = levelNum;
  req.body.category = category || 'All';
  req.body.difficulty = difficulty || 'Normal';
  
  next();
};

/**
 * Validates daily challenge request
 * Ensures date is provided and properly formatted
 */
export const validateDailyRequest = (req: Request, res: Response, next: NextFunction) => {
  const { date } = req.body;

  if (!date) {
    return res.status(400).json({
      success: false,
      error: 'Missing required parameter: date',
      errorCode: 'MISSING_DATE'
    });
  }

  // Validate date format (should be a valid date string)
  const parsedDate = new Date(date);
  if (isNaN(parsedDate.getTime())) {
    return res.status(400).json({
      success: false,
      error: 'Invalid date format',
      errorCode: 'INVALID_DATE'
    });
  }

  // Sanitize to date string for consistent caching
  req.body.date = parsedDate.toDateString();
  
  next();
};

/**
 * Validates flashcard generation request
 * Ensures topic is provided
 */
export const validateFlashcardRequest = (req: Request, res: Response, next: NextFunction) => {
  const { topic } = req.body;

  if (!topic || typeof topic !== 'string') {
    return res.status(400).json({
      success: false,
      error: 'Topic is required and must be a string',
      errorCode: 'MISSING_TOPIC'
    });
  }

  // Trim and limit topic length
  const trimmedTopic = topic.trim();
  if (trimmedTopic.length === 0) {
    return res.status(400).json({
      success: false,
      error: 'Topic cannot be empty',
      errorCode: 'EMPTY_TOPIC'
    });
  }

  if (trimmedTopic.length > 100) {
    return res.status(400).json({
      success: false,
      error: 'Topic must be 100 characters or less',
      errorCode: 'TOPIC_TOO_LONG'
    });
  }

  req.body.topic = trimmedTopic;
  next();
};

/**
 * Validates scholar chat request
 * Ensures messages array is valid and context is provided
 */
export const validateScholarRequest = (req: Request, res: Response, next: NextFunction) => {
  const { messages, context } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({
      success: false,
      error: 'Messages array is required',
      errorCode: 'MISSING_MESSAGES'
    });
  }

  if (messages.length === 0) {
    return res.status(400).json({
      success: false,
      error: 'Messages array cannot be empty',
      errorCode: 'EMPTY_MESSAGES'
    });
  }

  // Validate each message structure
  for (let i = 0; i < messages.length; i++) {
    const msg = messages[i];
    if (!msg.role || !msg.content) {
      return res.status(400).json({
        success: false,
        error: `Message at index ${i} missing role or content`,
        errorCode: 'INVALID_MESSAGE_STRUCTURE'
      });
    }
    
    if (msg.role !== 'user' && msg.role !== 'assistant') {
      return res.status(400).json({
        success: false,
        error: `Message at index ${i} has invalid role. Must be 'user' or 'assistant'`,
        errorCode: 'INVALID_ROLE'
      });
    }
    
    if (typeof msg.content !== 'string' || msg.content.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: `Message at index ${i} has empty content`,
        errorCode: 'EMPTY_CONTENT'
      });
    }
  }

  // Context is optional but must be string if provided
  if (context !== undefined && typeof context !== 'string') {
    return res.status(400).json({
      success: false,
      error: 'Context must be a string if provided',
      errorCode: 'INVALID_CONTEXT'
    });
  }

  req.body.context = context || '';
  next();
};
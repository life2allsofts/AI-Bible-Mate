/**
 * Global Error Handler Middleware * 
 * Centralizes error handling for consistent API responses.
 * Distinguishes between different types of errors (AI, validation, etc.)
 * 
 * @module ErrorHandlerMiddleware
 */

import { Request, Response, NextFunction } from 'express';
import { logger } from '../services/logger.service';

/**
 * Custom error classes for different error types
 * Allows for more precise error handling
 */
export class AIProviderError extends Error {
  constructor(
    message: string,
    public statusCode: number = 503,
    public isRetryable: boolean = true
  ) {
    super(message);
    this.name = 'AIProviderError';
  }
}

export class ValidationError extends Error {
  constructor(message: string, public statusCode: number = 400) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class CacheError extends Error {
  constructor(message: string, public statusCode: number = 500) {
    super(message);
    this.name = 'CacheError';
  }
}

/**
 * Main error handling middleware
 * Catches all errors and returns formatted responses
 */
export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Log error with context
  logger.error(`Error processing ${req.method} ${req.path}:`, {
    error: error.message,
    stack: error.stack,
    body: req.body,
    ip: req.ip,
  });

  // Handle AI Provider errors (DeepSeek API issues)
  if (error instanceof AIProviderError) {
    return res.status(error.statusCode).json({
      success: false,
      error: error.message,
      errorCode: 'AI_PROVIDER_ERROR',
      isRetryable: error.isRetryable,
    });
  }

  // Handle validation errors
  if (error instanceof ValidationError) {
    return res.status(error.statusCode).json({
      success: false,
      error: error.message,
      errorCode: 'VALIDATION_ERROR',
    });
  }

  // Handle cache errors
  if (error instanceof CacheError) {
    return res.status(error.statusCode).json({
      success: false,
      error: error.message,
      errorCode: 'CACHE_ERROR',
    });
  }

  // Handle DeepSeek specific errors
  if (error.message?.includes('429') || error.message?.includes('rate limit')) {
    return res.status(429).json({
      success: false,
      error: 'API rate limit exceeded. Please try again in a moment.',
      errorCode: 'RATE_LIMIT_EXCEEDED',
      isRetryable: true,
    });
  }

  if (error.message?.includes('401') || error.message?.includes('unauthorized')) {
    return res.status(401).json({
      success: false,
      error: 'API authentication failed. Please check configuration.',
      errorCode: 'AUTH_ERROR',
      isRetryable: false,
    });
  }

  if (error.message?.includes('503') || error.message?.includes('Service Unavailable')) {
    return res.status(503).json({
      success: false,
      error: 'AI service is temporarily unavailable. Please try again.',
      errorCode: 'SERVICE_UNAVAILABLE',
      isRetryable: true,
    });
  }

  // Generic error fallback
  const statusCode = res.statusCode !== 200 ? res.statusCode : 500;
  res.status(statusCode).json({
    success: false,
    error: process.env.NODE_ENV === 'production'
      ? 'An internal error occurred. Please try again later.'
      : error.message,
    errorCode: 'INTERNAL_ERROR',
  });
};

/**
 * 404 handler for undefined routes
 */
export const notFoundHandler = (req: Request, res: Response) => {
  logger.warn(`Route not found: ${req.method} ${req.path}`);
  res.status(404).json({
    success: false,
    error: `Cannot ${req.method} ${req.path}`,
    errorCode: 'ROUTE_NOT_FOUND',
  });
};
/**
 * Rate Limiting Middleware
 * 
 * Prevents API abuse by limiting request frequency.
 * Uses in-memory store (consider Redis for production).
 * 
 * @module RateLimiterMiddleware
 */

import { Request, Response, NextFunction } from 'express';
import { logger } from '../services/logger.service';

/**
 * Rate limit configuration per endpoint
 * Different endpoints have different limits based on resource usage
 */
const rateLimits = {
  '/api/quiz/questions': { maxRequests: 20, windowMs: 60000 },      // 20 per minute
  '/api/quiz/daily': { maxRequests: 5, windowMs: 60000 },           // 5 per minute (cached)
  '/api/quiz/generate-popular': { maxRequests: 10, windowMs: 60000 }, // 10 per minute
  '/api/study/flashcards': { maxRequests: 15, windowMs: 60000 },    // 15 per minute
  '/api/scholar/chat': { maxRequests: 30, windowMs: 60000 },        // 30 per minute
  'default': { maxRequests: 60, windowMs: 60000 },                  // 60 per minute default
};

/**
 * Store for tracking request counts
 * Key: ip:endpoint, Value: array of timestamps
 * In production, replace with Redis for distributed rate limiting
 */
const requestStore = new Map<string, number[]>();

/**
 * Cleans expired entries from the request store
 * Runs periodically to prevent memory leaks
 */
const cleanExpiredEntries = () => {
  const now = Date.now();
  for (const [key, timestamps] of requestStore.entries()) {
    const windowMs = getWindowMsForEndpoint(key.split(':')[1]);
    const cutoff = now - windowMs;
    const validTimestamps = timestamps.filter(timestamp => timestamp > cutoff);
    
    if (validTimestamps.length === 0) {
      requestStore.delete(key);
    } else {
      requestStore.set(key, validTimestamps);
    }
  }
};

// Clean expired entries every 5 minutes
setInterval(cleanExpiredEntries, 5 * 60 * 1000);

/**
 * Gets the rate limit window for a specific endpoint
 */
const getWindowMsForEndpoint = (endpoint: string): number => {
  const config = rateLimits[endpoint as keyof typeof rateLimits];
  return config ? config.windowMs : rateLimits.default.windowMs;
};

/**
 * Gets the rate limit max requests for a specific endpoint
 */
const getMaxRequestsForEndpoint = (endpoint: string): number => {
  const config = rateLimits[endpoint as keyof typeof rateLimits];
  return config ? config.maxRequests : rateLimits.default.maxRequests;
};

/**
 * Main rate limiting middleware
 * Checks if request should be allowed or rejected
 */
export const rateLimiter = (req: Request, res: Response, next: NextFunction) => {
  // Skip rate limiting in development for easier testing
  if (process.env.NODE_ENV !== 'production') {
    return next();
  }

  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const endpoint = req.path;
  const key = `${ip}:${endpoint}`;
  const now = Date.now();
  const windowMs = getWindowMsForEndpoint(endpoint);
  const maxRequests = getMaxRequestsForEndpoint(endpoint);
  const cutoff = now - windowMs;

  // Get existing timestamps for this IP and endpoint
  let timestamps = requestStore.get(key) || [];
  
  // Filter out timestamps outside the current window
  timestamps = timestamps.filter(timestamp => timestamp > cutoff);
  
  // Check if rate limit would be exceeded
  if (timestamps.length >= maxRequests) {
    const resetTime = new Date(timestamps[0] + windowMs);
    logger.warn(`Rate limit exceeded for ${key}`, {
      ip,
      endpoint,
      attempts: timestamps.length,
      maxAllowed: maxRequests,
      resetAt: resetTime.toISOString()
    });
    
    return res.status(429).json({
      success: false,
      error: `Too many requests. Please wait ${Math.ceil(windowMs / 1000)} seconds before trying again.`,
      errorCode: 'RATE_LIMIT_EXCEEDED',
      retryAfter: Math.ceil((timestamps[0] + windowMs - now) / 1000)
    });
  }

  // Add current timestamp and store
  timestamps.push(now);
  requestStore.set(key, timestamps);
  
  // Add rate limit headers for client awareness
  res.setHeader('X-RateLimit-Limit', maxRequests);
  res.setHeader('X-RateLimit-Remaining', maxRequests - timestamps.length);
  res.setHeader('X-RateLimit-Reset', new Date(now + windowMs).toISOString());
  
  next();
};

/**
 * Specialized rate limiter for the Biblical Scholar
 * Slightly more restrictive due to higher token usage
 */
export const scholarRateLimiter = (req: Request, res: Response, next: NextFunction) => {
  // Override path for scholar-specific limits
  req.path = '/api/scholar/chat';
  rateLimiter(req, res, next);
};
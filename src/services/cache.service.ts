/**
 * Caching Service for AI-Bible-Mate
 * 
 * Implements in-memory caching to reduce API calls to DeepSeek.
 * Frequently requested content (like daily challenges) is cached.
 * 
 * @module CacheService
 */

import NodeCache from 'node-cache';
import { logger } from './logger.service';

/**
 * Cache configuration
 * Adjust TTL values based on content freshness requirements
 */
const cacheConfig = {
  /** Daily challenges change every 24 hours */
  dailyChallengeTTL: 86400, // 24 hours in seconds
  /** Quiz questions can be cached for 1 hour */
  quizQuestionsTTL: 3600,    // 1 hour
  /** Flashcards are valid for 2 hours */
  flashcardsTTL: 7200,       // 2 hours
  /** Default cache TTL if not specified */
  defaultTTL: 1800,          // 30 minutes
};

// Initialize cache with default settings
const cache = new NodeCache({
  stdTTL: cacheConfig.defaultTTL,
  checkperiod: 600, // Check for expired keys every 10 minutes
  useClones: false, // Improve performance by not cloning objects
});

/**
 * Generates a unique cache key based on request parameters
 * Ensures different requests don't conflict in cache
 */
const generateCacheKey = (prefix: string, params: Record<string, any>): string => {
  // Sort keys to ensure consistent key generation regardless of parameter order
  const sortedParams = Object.keys(params)
    .sort()
    .reduce((acc, key) => {
      acc[key] = params[key];
      return acc;
    }, {} as Record<string, any>);
  
  return `${prefix}:${JSON.stringify(sortedParams)}`;
};

/**
 * Retrieves cached data if it exists and hasn't expired
 * Returns null if not found or expired
 */
export const getCached = <T>(prefix: string, params: Record<string, any>): T | null => {
  const key = generateCacheKey(prefix, params);
  const data = cache.get<T>(key);
  
  if (data) {
    logger.debug(`Cache HIT: ${key}`);
  } else {
    logger.debug(`Cache MISS: ${key}`);
  }
  
  return data || null;
};

/**
 * Stores data in cache with specified TTL
 * TTL can be overridden per request
 */
export const setCached = <T>(
  prefix: string,
  params: Record<string, any>,
  data: T,
  ttl?: number
): void => {
  const key = generateCacheKey(prefix, params);
  const success = cache.set(key, data, ttl);
  
  if (success) {
    logger.debug(`Cached stored: ${key} (TTL: ${ttl || 'default'}s)`);
  } else {
    logger.warn(`Failed to cache: ${key}`);
  }
};

/**
 * Specialized cache methods for different content types
 * These provide type safety and appropriate TTL defaults
 */

export const cacheDailyChallenge = (date: string, question: any): void => {
  setCached('daily', { date }, question, cacheConfig.dailyChallengeTTL);
};

export const getCachedDailyChallenge = (date: string): any | null => {
  return getCached('daily', { date });
};

export const cacheQuizQuestions = (params: any, questions: any[]): void => {
  setCached('quiz', params, questions, cacheConfig.quizQuestionsTTL);
};

export const getCachedQuizQuestions = (params: any): any[] | null => {
  return getCached('quiz', params);
};

export const cacheFlashcards = (topic: string, cards: any[]): void => {
  setCached('flashcards', { topic }, cards, cacheConfig.flashcardsTTL);
};

export const getCachedFlashcards = (topic: string): any[] | null => {
  return getCached('flashcards', { topic });
};

/**
 * Clears all cached data (useful for testing or manual cache invalidation)
 */
export const clearCache = (): void => {
  cache.flushAll();
  logger.info('Cache cleared completely');
};

/**
 * Clears specific cache entries by prefix pattern
 * Useful when updating content without clearing everything
 */
export const clearCacheByPrefix = (prefix: string): number => {
  const keys = cache.keys();
  const matchingKeys = keys.filter(key => key.startsWith(`${prefix}:`));
  
  matchingKeys.forEach(key => cache.del(key));
  logger.info(`Cleared ${matchingKeys.length} cache entries with prefix: ${prefix}`);
  
  return matchingKeys.length;
};
/**
 * Logging Service for AI-Bible-Mate
 * 
 * Provides structured logging throughout the application.
 * Helps with debugging, monitoring, and tracking API usage.
 * 
 * @module LoggerService
 */

import winston from 'winston';
import path from 'path';

// Define custom log levels for better granularity
const customLevels = {
  levels: {
    error: 0,      // Critical errors that need immediate attention
    warn: 1,       // Warnings that don't stop execution but should be noted
    info: 2,       // General information about application flow
    http: 3,       // HTTP request logging
    debug: 4,      // Detailed debugging information
  },
  colors: {
    error: 'red',
    warn: 'yellow',
    info: 'green',
    http: 'magenta',
    debug: 'blue',
  },
};

// Configure log format for readability
const logFormat = winston.format.combine(
  // Add timestamp to each log entry
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  // Add colors for console output
  winston.format.colorize({ all: true }),
  // Format the log message with timestamp, level, and message
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    const metaStr = Object.keys(meta).length ? `\n${JSON.stringify(meta, null, 2)}` : '';
    return `${timestamp} [${level}]: ${message}${metaStr}`;
  })
);

// Create logger instance
export const logger = winston.createLogger({
  levels: customLevels.levels,
  format: logFormat,
  transports: [
    // Console transport for development - shows all logs
    new winston.transports.Console({
      level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
    }),
    // File transport for errors in production
    new winston.transports.File({
      filename: path.join('logs', 'error.log'),
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
    // File transport for all logs in production
    new winston.transports.File({
      filename: path.join('logs', 'combined.log'),
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
  ],
});

// Apply colors to console output
winston.addColors(customLevels.colors);

/**
 * Logs an API request with relevant metadata
 * Useful for monitoring API usage patterns
 */
export const logApiRequest = (req: any, endpoint: string, duration: number) => {
  logger.http(`API Request: ${req.method} ${endpoint}`, {
    ip: req.ip,
    userAgent: req.get('user-agent'),
    duration: `${duration}ms`,
    body: req.body,
  });
};

/**
 * Logs API errors with detailed context for debugging
 */
export const logApiError = (endpoint: string, error: Error, context?: any) => {
  logger.error(`API Error: ${endpoint} - ${error.message}`, {
    error: error.stack,
    context,
  });
};

/**
 * Logs AI provider interactions
 * Helps track token usage and performance
 */
export const logAiInteraction = (model: string, prompt: string, responseLength: number, duration: number) => {
  logger.info(`AI Interaction: ${model}`, {
    promptLength: prompt.length,
    responseLength,
    duration: `${duration}ms`,
  });
};
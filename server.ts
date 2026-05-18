/**
 * AI-Bible-Mate Server
 * 
 * Main entry point for the Bible study application.
 * Integrates DeepSeek AI for quiz generation, flashcards, and theological discussion.
 * 
 * Features:
 * - Bible quiz generation with progressive difficulty levels
 * - Daily challenges with consistent daily questions
 * - AI-powered Biblical Scholar for theological discussion
 * - Flashcard generation for Bible study
 * - Bible reader with search functionality
 * - User progress tracking and achievements
 * 
 * @module Server
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';

// Import route modules
import quizRoutes from './src/routes/quiz.routes';
import studyRoutes from './src/routes/study.routes';
import scholarRoutes from './src/routes/scholar.routes';

// Import middleware
import { errorHandler, notFoundHandler } from './src/middleware/errorHandler.middleware';
import { logger } from './src/services/logger.service';

// Load environment variables from .env file
dotenv.config();

/**
 * Validates required environment variables before starting the server
 * Ensures all necessary configuration is present
 */
const validateEnvironment = () => {
  const requiredVars = ['DEEPSEEK_API_KEY'];
  const missingVars = requiredVars.filter(varName => !process.env[varName]);
  
  if (missingVars.length > 0) {
    throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
  }
  
  logger.info('Environment validation passed');
};

/**
 * Initializes and starts the Express server
 * Sets up middleware, routes, and Vite for development
 */
async function startServer() {
  try {
    // Validate environment before proceeding
    validateEnvironment();
    
    const app = express();
    const PORT = process.env.PORT || 3000;

    // ========================
    // Express Middleware Setup
    // ========================
    
    // Parse JSON request bodies
    app.use(express.json({ limit: '10mb' }));
    
    // Log all incoming requests for debugging
    app.use((req, res, next) => {
      logger.debug(`${req.method} ${req.path}`);
      next();
    });

    // ========================
    // API Routes Setup
    // ========================
    
    // Health check endpoint - used for monitoring
    app.get('/api/health', (req, res) => {
      res.json({ 
        status: 'ok', 
        provider: 'deepseek',
        timestamp: new Date().toISOString(),
        version: '1.0.0'
      });
    });
    
    // Mount route modules
    app.use('/api/quiz', quizRoutes);      // Quiz generation endpoints
    app.use('/api/study', studyRoutes);    // Flashcard generation endpoints
    app.use('/api/scholar', scholarRoutes); // AI chat endpoints

    // ========================
    // Frontend Setup (Vite)
    // ========================
    
    if (process.env.NODE_ENV !== 'production') {
      // Development: Use Vite middleware for hot reloading
      logger.info('Starting in development mode with Vite...');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    } else {
      // Production: Serve built static files
      logger.info('Starting in production mode...');
      const distPath = path.join(process.cwd(), 'dist');
      app.use(express.static(distPath));
      
      // SPA fallback - serve index.html for all non-API routes
      app.get('*', (req, res) => {
        // Skip API routes
        if (req.path.startsWith('/api/')) {
          return next();
        }
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }

    // ========================
    // Error Handling
    // ========================
    
    // 404 handler for undefined routes
    app.use(notFoundHandler);
    
    // Global error handler
    app.use(errorHandler);

    // ========================
    // Server Startup
    // ========================
    
    app.listen(PORT, '0.0.0.0', () => {
      logger.info('='.repeat(50));
      logger.info('🚀 AI-Bible-Mate Server Started');
      logger.info('='.repeat(50));
      logger.info(`📡 Server running on: http://0.0.0.0:${PORT}`);
      logger.info(`🤖 AI Provider: DeepSeek`);
      logger.info(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
      logger.info('='.repeat(50));
      logger.info('✨ Ready to serve Bible study content!');
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully...');
  process.exit(0);
});

// Start the server
startServer();
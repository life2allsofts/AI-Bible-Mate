/**
 * Type Definitions for AI-Bible-Mate API
 * 
 * This file contains all TypeScript interfaces and types used throughout the application.
 * Centralizing types ensures consistency and provides better IDE support.
 * 
 * @module Types
 */

/**
 * Represents a single quiz question
 * Used for both generated and static questions
 */
export interface QuizQuestion {
  /** The question text to display to the user */
  question: string;
  /** Array of 4 possible answer choices */
  options: string[];
  /** Index (0-3) pointing to the correct answer in the options array */
  answerIndex: number;
  /** Detailed explanation shown after answering, includes theological context */
  explanation: string;
  /** Short hint to help users who are stuck (doesn't reveal answer directly) */
  hint: string;
  /** Scripture reference (e.g., "John 3:16") where the answer can be found */
  reference: string;
  /** Optional category for organizing questions (e.g., "Old Testament") */
  category?: string;
  /** Optional question type for special formats like true/false */
  type?: 'multiple-choice' | 'reference' | 'true-false';
}

/**
 * Parameters for generating quiz questions
 * Sent from frontend to customize question generation
 */
export interface QuestionGenerationParams {
  /** Difficulty level from 1-5, where 1 is easiest and 5 is most challenging */
  level: number;
  /** Bible section to focus on (e.g., "Gospels", "Paul's Letters") */
  category: string;
  /** Difficulty setting affecting question complexity */
  difficulty: 'Easy' | 'Normal' | 'Hard' | 'Expert';
  /** Optional specific text to focus generation on a particular passage */
  seedText?: string;
}

/**
 * Flashcard structure for study mode
 * Front displays term/concept, back shows explanation
 */
export interface Flashcard {
  /** The term, question, or concept on the front of the card */
  front: string;
  /** Detailed explanation or definition on the back */
  back: string;
  /** Scripture reference supporting this concept */
  scripture: string;
}

/**
 * Chat message structure for the Biblical Scholar feature
 * Supports conversation history between user and AI
 */
export interface ChatMessage {
  /** Role identifies who sent the message - either 'user' or 'assistant' (scholar) */
  role: 'user' | 'assistant';
  /** The actual message content/text */
  content: string;
}

/**
 * Standardized API response wrapper
 * Ensures consistent response format across all endpoints
 */
export interface ApiResponse<T = any> {
  /** Whether the request was successful */
  success: boolean;
  /** Response data (present on success) */
  data?: T;
  /** Error message (present on failure) */
  error?: string;
  /** Optional error code for client-side handling */
  errorCode?: string;
}

/**
 * Daily challenge request payload
 */
export interface DailyChallengeRequest {
  /** Date string to ensure unique daily questions */
  date: string;
}

/**
 * Scholar chat request payload
 */
export interface ScholarChatRequest {
  /** Array of conversation history */
  messages: ChatMessage[];
  /** Current quiz context to inform AI responses */
  context: string;
}
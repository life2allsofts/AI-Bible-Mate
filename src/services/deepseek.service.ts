/**
 * DeepSeek AI Service Integration
 * 
 * Handles all interactions with the DeepSeek API for:
 * - Generating quiz questions
 * - Creating flashcards
 * - Powering the Biblical Scholar chat
 * - Daily challenge generation
 * 
 * DeepSeek is an OpenAI-compatible API that offers cost-effective AI generation.
 * 
 * @module DeepSeekService
 */

import OpenAI from 'openai';
import dotenv from 'dotenv';
import { logger, logAiInteraction } from './logger.service';
import type {
  QuizQuestion,
  QuestionGenerationParams,
  Flashcard,
  ChatMessage,
} from '../types/api.types';

// Load environment variables
dotenv.config();

/**
 * DeepSeekService Class
 * 
 * Singleton pattern to maintain a single API connection
 * Handles all AI generation needs for the application
 */
class DeepSeekService {
  private client: OpenAI;
  private static instance: DeepSeekService;

  /**
   * Private constructor to enforce singleton pattern
   * Initializes the OpenAI client with DeepSeek configuration
   */
  private constructor() {
    // Validate API key exists
    const apiKey = process.env.DEEPSEEK_API_KEY;
    if (!apiKey) {
      throw new Error('DEEPSEEK_API_KEY is not defined in environment variables');
    }

    // Initialize DeepSeek client (OpenAI-compatible)
    this.client = new OpenAI({
      apiKey: apiKey,
      baseURL: 'https://api.deepseek.com/v1',
    });

    logger.info('DeepSeek service initialized successfully');
  }

  /**
   * Get singleton instance
   * Ensures only one connection to the API is maintained
   */
  public static getInstance(): DeepSeekService {
    if (!DeepSeekService.instance) {
      DeepSeekService.instance = new DeepSeekService();
    }
    return DeepSeekService.instance;
  }

  /**
   * Core method for making DeepSeek API calls with JSON response format
   * 
   * @param systemPrompt - Instructions for the AI about its role and behavior
   * @param userPrompt - The specific request/question for the AI
   * @returns Parsed JSON response from the AI
   */
  private async callDeepSeekWithJson<T>(
    systemPrompt: string,
    userPrompt: string
  ): Promise<T> {
    const startTime = Date.now();

    try {
      // Prepare messages in OpenAI format
      const messages = [
        {
          role: 'system',
          content: systemPrompt,
        },
        {
          role: 'user',
          content: userPrompt,
        },
      ];

      // Make API call to DeepSeek
      const response = await this.client.chat.completions.create({
        model: 'deepseek-chat',
        messages: messages,
        temperature: 0.7,    // Controls creativity (0=strict, 1=creative)
        max_tokens: 4000,    // Maximum length of response
        response_format: { type: 'json_object' }, // Ensure JSON output
      });

      // Extract and parse response
      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('Empty response from DeepSeek API');
      }

      const parsed = JSON.parse(content);
      const duration = Date.now() - startTime;

      // Log interaction for monitoring
      logAiInteraction('deepseek-chat', userPrompt, content.length, duration);

      return parsed as T;
    } catch (error) {
      logger.error('DeepSeek API call failed:', error);
      throw error;
    }
  }

  /**
   * Generates Bible quiz questions based on specified parameters
   * 
   * @param params - Configuration for question generation
   * @returns Array of QuizQuestion objects
   */
  public async generateQuizQuestions(params: QuestionGenerationParams): Promise<QuizQuestion[]> {
    const { level, category, difficulty, seedText } = params;

    // System prompt defines the AI's role and output requirements
    const systemPrompt = `You are a Bible scholar and educator creating quiz questions for a diverse Christian audience.
    Your questions should be theologically accurate, biblically grounded, and appropriate for the specified difficulty level.
    Return ONLY valid JSON. Do not include markdown formatting, code blocks, or explanatory text outside the JSON.
    Each question must have exactly 4 options, with one clearly correct answer.`;

    // User prompt provides specific generation parameters
    const userPrompt = `Generate 10 Bible quiz questions with the following specifications:

    Level ${level}: ${this.getLevelDescription(level)}
    Category: ${category || 'All'}
    Difficulty: ${difficulty || 'Normal'}
    ${seedText ? `Specific Focus: ${seedText}` : ''}

    IMPORTANT GUIDELINES:
    - For Level 1-2: Focus on well-known Bible stories, basic facts, and major figures
    - For Level 3: Include specific Old Testament laws, historical details, and prophetic books
    - For Level 4: Emphasize Pauline theology, deep doctrinal concepts, and New Testament context
    - For Level 5: Include obscure prophecies, original language nuances, and complex theological connections

    Return a JSON object with a "questions" array containing 10 objects.
    Each object must have: question (string), options (array of 4 strings), 
    answerIndex (number 0-3), explanation (string with theological insight), 
    hint (short helpful clue), reference (Book Chapter:Verse format).`;

    try {
      const result = await this.callDeepSeekWithJson<{ questions: QuizQuestion[] }>(
        systemPrompt,
        userPrompt
      );
      
      logger.info(`Generated ${result.questions?.length || 0} quiz questions for level ${level}`);
      return result.questions || [];
    } catch (error) {
      logger.error('Failed to generate quiz questions:', error);
      throw error;
    }
  }

  /**
   * Generates a single daily challenge question
   * Unique per date - same date returns same question for all users
   * 
   * @param date - Date string to ensure daily uniqueness
   * @returns Single QuizQuestion object
   */
  public async generateDailyChallenge(date: string): Promise<QuizQuestion> {
    const systemPrompt = `You are creating a daily Bible quiz question for Christians worldwide.
    The question should be accessible yet thoughtful, suitable for daily devotion and learning.
    Return ONLY valid JSON.`;

    const userPrompt = `Create ONE unique Bible quiz question for ${date}.
    The question should be moderate difficulty - not too easy, not too hard.
    
    Requirements:
    - Question should inspire deeper Scripture engagement
    - Options should include plausible distractors
    - Explanation should include practical application or historical context
    - Include a specific Bible reference
    
    Return a JSON object with a "question" property containing the question object.`;

    try {
      const result = await this.callDeepSeekWithJson<{ question: QuizQuestion }>(
        systemPrompt,
        userPrompt
      );
      
      logger.info(`Generated daily challenge for date: ${date}`);
      return result.question;
    } catch (error) {
      logger.error('Failed to generate daily challenge:', error);
      throw error;
    }
  }

  /**
   * Generates popular questions based on common Christian inquiries
   * Addresses real questions people ask about faith and Scripture
   * 
   * @param topic - Topic focus (e.g., "Faith", "Prayer", "Salvation")
   * @returns Array of enhanced QuizQuestion objects
   */
  public async generatePopularQuestions(topic: string): Promise<QuizQuestion[]> {
    const systemPrompt = `You are addressing common questions Christians ask online.
    Your responses should be compassionate, theologically sound, and practically helpful.
    Return ONLY valid JSON.`;

    const userPrompt = `Generate 10 Bible quiz questions about "${topic || 'Faith and Life'}".
    These should reflect questions real Christians are asking online.
    
    For variety, include:
    - 4 standard multiple-choice factual questions
    - 3 questions asking about specific scripture references
    - 3 True/False questions addressing common misconceptions
    
    Each question should include an explanation that addresses why this question is commonly asked.
    
    Return a JSON object with a "questions" array.`;

    try {
      const result = await this.callDeepSeekWithJson<{ questions: QuizQuestion[] }>(
        systemPrompt,
        userPrompt
      );
      
      logger.info(`Generated ${result.questions?.length || 0} popular questions for topic: ${topic}`);
      return result.questions || [];
    } catch (error) {
      logger.error('Failed to generate popular questions:', error);
      throw error;
    }
  }

  /**
   * Generates flashcards for study mode
   * Each card pairs a term/concept with its explanation and Scripture reference
   * 
   * @param topic - The Biblical topic to generate flashcards about
   * @returns Array of Flashcard objects
   */
  public async generateFlashcards(topic: string): Promise<Flashcard[]> {
    const systemPrompt = `You are creating Bible study flashcards to help Christians memorize key concepts.
    Each flashcard should be clear, accurate, and spiritually enriching.
    Return ONLY valid JSON.`;

    const userPrompt = `Create 6 Bible study flashcards about "${topic}".
    
    For each flashcard:
    - Front: A key term, question, or concept (should be brief, 5-10 words)
    - Back: A clear explanation (2-3 sentences) that defines or answers the front
    - Scripture: A specific Bible verse that supports this concept
    
    Focus on essential Christian teachings and biblical truths.
    
    Return a JSON object with a "cards" array.`;

    try {
      const result = await this.callDeepSeekWithJson<{ cards: Flashcard[] }>(
        systemPrompt,
        userPrompt
      );
      
      logger.info(`Generated ${result.cards?.length || 0} flashcards for topic: ${topic}`);
      return result.cards || [];
    } catch (error) {
      logger.error('Failed to generate flashcards:', error);
      throw error;
    }
  }

  /**
   * Powers the Biblical Scholar chat feature
   * Provides theological discussion with context-aware responses
   * 
   * @param messages - Chat history including user and assistant messages
   * @param context - Current quiz context to inform responses
   * @returns AI-generated response text
   */
  public async scholarChat(messages: ChatMessage[], context: string): Promise<string> {
    const startTime = Date.now();

    try {
      // Build conversation including system instruction
      const chatMessages = [
        {
          role: 'system',
          content: `You are a wise, gentle Biblical Scholar with deep knowledge of Scripture.
          Context of current discussion: "${context}"
          
          Guidelines:
          - Always reference specific Bible verses to support your points
          - Provide historical and cultural background when relevant
          - Be warm, encouraging, and accessible
          - If asked non-Bible questions, gently redirect to Scripture
          - Connect answers to the Gospel and Christian living
          - Acknowledge when topics have different theological interpretations`,
        },
        ...messages.map(msg => ({
          role: msg.role === 'user' ? 'user' : 'assistant',
          content: msg.content,
        })),
      ];

      const response = await this.client.chat.completions.create({
        model: 'deepseek-chat',
        messages: chatMessages,
        temperature: 0.8,    // Slightly higher for more natural conversation
        max_tokens: 2000,
      });

      const responseText = response.choices[0]?.message?.content || 
        'I apologize, but I am having trouble formulating a response right now.';

      const duration = Date.now() - startTime;
      logAiInteraction('deepseek-chat (scholar)', 
        messages[messages.length - 1]?.content || '', 
        responseText.length, 
        duration
      );

      return responseText;
    } catch (error) {
      logger.error('Scholar chat failed:', error);
      throw error;
    }
  }

  /**
   * Helper method to provide level descriptions
   * Used in prompts to guide AI difficulty adjustment
   * 
   * @param level - Difficulty level 1-5
   * @returns Description of what the level entails
   */
  private getLevelDescription(level: number): string {
    const descriptions: Record<number, string> = {
      1: 'Basic Bible stories (Creation, Noah, David & Goliath, Daniel, Jonah)',
      2: 'Famous parables of Jesus, miracles, and teachings of Christ',
      3: 'Specific Old Testament history, Mosaic law, and prophetic books',
      4: 'Pauline epistles, deep theological concepts, and church history',
      5: 'Obscure prophecies, original language nuances, and advanced theology',
    };
    return descriptions[level] || 'Standard Bible knowledge';
  }
}

// Export singleton instance
export const deepseekService = DeepSeekService.getInstance();
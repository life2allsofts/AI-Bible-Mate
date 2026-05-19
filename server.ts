import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// DeepSeek Client Helper - Enhanced with options object
const callDeepSeek = async (prompt: string, options: { 
  systemInstruction?: string, 
  isChat?: boolean, 
  history?: any[],
  expectJson?: boolean 
} = {}) => {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  const baseUrl = process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1';
  const model = process.env.DEEPSEEK_MODEL || 'deepseek-chat';

  if (!apiKey) throw new Error("DeepSeek API Key is missing.");

  const messages: any[] = [];
  if (options.systemInstruction) {
    messages.push({ role: 'system', content: options.systemInstruction });
  }
  
  if (options.isChat && options.history) {
    options.history.forEach(h => {
      messages.push({ role: h.role === 'user' ? 'user' : 'assistant', content: h.parts[0].text });
    });
  }

  // Add JSON hint only when needed (don't force for chat)
  let finalPrompt = prompt;
  if (options.expectJson && !prompt.toLowerCase().includes("json")) {
    finalPrompt += "\n\nPlease return the response in JSON format.";
  }

  messages.push({ role: 'user', content: finalPrompt });

  const body: any = {
    model,
    messages,
  };

  // Only request JSON format when explicitly expected
  if (options.expectJson) {
    body.response_format = { type: 'json_object' };
  }

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(`DeepSeek API error: ${response.status} ${errData.error?.message || response.statusText}`);
  }

  const data = await response.json();
  const content = data.choices[0].message.content;

  // Parse JSON if expected
  if (options.expectJson) {
    try {
      const cleaned = content.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(cleaned);
    } catch (e) {
      console.warn("Failed to parse DeepSeek JSON, returning raw content");
      return content;
    }
  }

  return content;
};

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 7860; // Keep HF Spaces port

  app.use(express.json());

  const handleAIError = (error: any, res: express.Response, fallbackMessage: string) => {
    console.error("AI Error:", error);
    
    const status = error?.status || 500;
    const message = error?.message || fallbackMessage;

    // Check for quota exceeded (Rate limit / 429)
    if (status === 429 || message.includes("429") || message.includes("quota")) {
      return res.status(429).json({ 
        error: "Study room is currently full (API Quota Exceeded). Please wait a moment for the Scholar and try again. The daily free limit may have been reached.",
        isQuotaError: true
      });
    }

    // Check for 503 (Service Unavailable / High Demand)
    if (status === 503 || message.includes("503") || message.includes("UNAVAILABLE")) {
      return res.status(503).json({
        error: "The Biblical Scholar is currently deep in study (Model under high demand). Please try your request again in a few seconds.",
        isRetryable: true
      });
    }

    res.status(status).json({ error: message });
  };

  // Helper to get AI response with automatic DeepSeek fallback (improved)
  const getAIResponse = async (options: {
    prompt: string,
    schema?: any,
    model?: string,
    systemInstruction?: string,
    isChat?: boolean,
    history?: any[]
  }) => {
    const modelName = options.model || "gemini-2.0-flash";

    // Try Gemini first
    try {
      if (options.isChat) {
        const chat = ai.chats.create({
          model: modelName,
          config: { systemInstruction: options.systemInstruction },
          history: options.history || []
        });

        const result = await chat.sendMessage({
          message: options.prompt
        });

        return result.text;
      } else {
        const result = await withRetry(() =>
          ai.models.generateContent({
            model: modelName,
            contents: options.prompt,
            config: {
              responseMimeType: "application/json",
              responseSchema: options.schema
            }
          })
        );

        return result.text;
      }
    } catch (err: any) {
      // IMPROVED: Fall back to DeepSeek for ANY Gemini error if configured
      if (process.env.DEEPSEEK_API_KEY) {
        console.log(`Gemini failed (${err.message || err}), falling back to DeepSeek...`);
        try {
          const result = await callDeepSeek(options.prompt, {
            systemInstruction: options.systemInstruction,
            isChat: options.isChat,
            history: options.history,
            expectJson: !options.isChat // Non-chat expects JSON
          });
          
          // Return as string (consistent with Gemini response)
          return typeof result === 'string' ? result : JSON.stringify(result);
        } catch (dsErr) {
          console.error("DeepSeek fallback failed:", dsErr);
          throw err; // Throw original Gemini error
        }
      }
      throw err;
    }
  };

  // Retry helper for temporary Gemini overloads
  const withRetry = async <T>(
    fn: () => Promise<T>,
    maxRetries = 2
  ): Promise<T> => {
    let lastError;
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await fn();
      } catch (err: any) {
        lastError = err;
        const is503 = 
          err?.status === 503 || 
          err?.message?.includes("503") || 
          err?.message?.includes("UNAVAILABLE");

        if (is503 && i < maxRetries - 1) {
          console.log(`Gemini 503 detected, retrying (${i + 1}/${maxRetries})...`);
          await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
          continue;
        }
        throw err;
      }
    }
    throw lastError;
  };

  // API Route to generate Bible questions
  app.post("/api/quiz/questions", async (req, res) => {
    const { level, category, difficulty, seedText } = req.body;
    
    if (!level || level < 1 || level > 5) {
      return res.status(400).json({ error: "Invalid level. Must be 1-5." });
    }

    try {
      const prompt = `Generate 10 Bible quiz questions for Level ${level}. 
      Category: ${category || 'All'}
      Difficulty: ${difficulty || 'Normal'}
      ${seedText ? `Specific Focus: ${seedText}` : ''}
      
      Level descriptions:
      Level 1: Basic stories (Noah, David & Goliath, etc.)
      Level 2: Famous parables and miracles
      Level 3: Specific Old Testament history and laws
      Level 4: Pauline epistles and deep theology
      Level 5: Obscure prophecies and original language nuances.
      
      The difficulty requested is ${difficulty}. Adjust the depth of theological insight and obscurity of references accordingly within the Level ${level} framework.
      
      Return a JSON array of objects with the following structure:
      {
        "question": "string",
        "options": ["string", "string", "string", "string"],
        "answerIndex": number (0-3),
        "explanation": "string",
        "hint": "A short, helpful hint that doesn't reveal the answer directly",
        "reference": "Book Chapter:Verse (e.g. Genesis 1:1)"
      }`;

      const responseText = await getAIResponse({
        prompt,
        schema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              answerIndex: { type: Type.NUMBER },
              explanation: { type: Type.STRING },
              hint: { type: Type.STRING },
              reference: { type: Type.STRING }
            },
            required: ["question", "options", "answerIndex", "explanation", "hint", "reference"]
          }
        }
      });

      const questions = JSON.parse(responseText || "[]");
      res.json({ questions });
    } catch (error: any) {
      handleAIError(error, res, "Failed to generate questions.");
    }
  });

  // API Route for Daily Challenge
  app.post("/api/quiz/daily", async (req, res) => {
    const { date } = req.body;
    
    try {
      const prompt = `Generate ONE unique Bible quiz question for the date ${date}. 
      It should be of moderate difficulty.
      
      Return a JSON object:
      {
        "question": "string",
        "options": ["string", "string", "string", "string"],
        "answerIndex": number (0-3),
        "explanation": "string",
        "hint": "A short, helpful hint",
        "reference": "Book Chapter:Verse"
      }`;

      const responseText = await getAIResponse({
        prompt,
        schema: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            options: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            answerIndex: { type: Type.NUMBER },
            explanation: { type: Type.STRING },
            hint: { type: Type.STRING },
            reference: { type: Type.STRING }
          },
          required: ["question", "options", "answerIndex", "explanation", "hint", "reference"]
        }
      });

      const question = JSON.parse(responseText || "{}");
      res.json({ question });
    } catch (error: any) {
      handleAIError(error, res, "Failed to generate daily challenge.");
    }
  });

  // API Route to generate questions based on popular online queries
  app.post("/api/quiz/generate-popular", async (req, res) => {
    const { topic } = req.body;
    
    try {
      const prompt = `Generate 10 highly engaging Bible quiz questions based on "general bible questions that Christians are asking online" regarding the topic: "${topic || 'Faith and Life'}". 
      For each question, try to provide three perspectives if possible:
      1. A standard multiple-choice question about the facts.
      2. A question specifically asking about the primary scripture reference.
      3. A True/False question about a common misconception or a key truth.

      Return a JSON array of objects with the structure:
      {
        "question": "string",
        "options": ["string", "string", "string", "string"],
        "answerIndex": number (0-3),
        "explanation": "A clear, helpful explanation that addresses why Christians commonly ask this.",
        "hint": "A short hint",
        "reference": "Book Chapter:Verse",
        "category": "Popular Questions",
        "type": "multiple-choice" | "reference" | "true-false"
      }`;

      const responseText = await getAIResponse({
        prompt,
        schema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              answerIndex: { type: Type.NUMBER },
              explanation: { type: Type.STRING },
              hint: { type: Type.STRING },
              reference: { type: Type.STRING },
              category: { type: Type.STRING },
              type: { type: Type.STRING, enum: ["multiple-choice", "reference", "true-false"] }
            },
            required: ["question", "options", "answerIndex", "explanation", "hint", "reference", "type"]
          }
        }
      });

      const questions = JSON.parse(responseText || "[]");
      res.json({ questions });
    } catch (error: any) {
      handleAIError(error, res, "The Wisdom Generator is currently offline.");
    }
  });

  // API Route for Bible Search (AI powered)
  app.post("/api/bible/search", async (req, res) => {
    const { query } = req.body;
    
    try {
      const prompt = `Act as a Bible Search Engine. Find exactly 10 scripture references that most closely match this search query: "${query}".
      Return a JSON array of objects:
      {
        "reference": "Book Chapter:Verse",
        "text": "The actual scripture text for this reference"
      }
      Focus on providing high-quality, relevant results.`;

      const responseText = await getAIResponse({
        prompt,
        schema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              reference: { type: Type.STRING },
              text: { type: Type.STRING }
            },
            required: ["reference", "text"]
          }
        }
      });

      const results = JSON.parse(responseText || "[]");
      res.json({ results });
    } catch (error: any) {
      handleAIError(error, res, "The search scrolls are currently illegible.");
    }
  });

  // API Route for Flashcards
  app.post("/api/study/flashcards", async (req, res) => {
    const { topic } = req.body;
    
    try {
      const prompt = `Generate 6 informative Bible flashcards for the topic: "${topic}". 
      Each flashcard should contain a "front" (a key term, question, or concept) 
      and a "back" (detailed explanation or definition) along with a "scripture" reference.
      
      Return a JSON array of objects:
      {
        "front": "string",
        "back": "string",
        "scripture": "string (Book Chapter:Verse)"
      }`;

      const responseText = await getAIResponse({
        prompt,
        schema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              front: { type: Type.STRING },
              back: { type: Type.STRING },
              scripture: { type: Type.STRING }
            },
            required: ["front", "back", "scripture"]
          }
        }
      });

      const cards = JSON.parse(responseText || "[]");
      res.json({ cards });
    } catch (error: any) {
      handleAIError(error, res, "Failed to generate flashcards.");
    }
  });

  // API Route for Biblical Scholar Chat
  app.post("/api/scholar/chat", async (req, res) => {
    const { messages, context } = req.body;
    
    try {
      const history = messages.slice(0, -1).map((m: any) => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.content }]
      }));

      const latestMessage = messages[messages.length - 1].content;

      const responseText = await getAIResponse({
        prompt: latestMessage,
        isChat: true,
        history: history,
        systemInstruction: `You are an expert Biblical Scholar and Theologian with a gentle, wise, and academic yet accessible tone. 
            The user is currently discussing this context: "${context}". 
            Provide deep theological insights, historical background, and scriptural connections. 
            Always provide scripture references to support your points. 
            If the user asks something unrelated to the Bible, gently guide them back to scriptural study.
            
            Keep responses conversational and natural. Start with a direct answer, then explain briefly.
            Avoid long introductions and dramatic language. Maintain respectful, thoughtful tone.`
      });

      res.json({ text: responseText });
    } catch (error: any) {
      handleAIError(error, res, "The Scholar is currently unavailable for discussion.");
    }
  });

  // API Health Check Endpoint (from your local version)
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", provider: "gemini+deepseek", timestamp: new Date().toISOString() });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Bind to 0.0.0.0 for HF Spaces compatibility, but show localhost in terminal
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
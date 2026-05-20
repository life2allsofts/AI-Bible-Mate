import express from "express";
import path from "path";
import fs from "fs";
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

// Helper to parse diverse Bible JSON formats
const parseBibleJson = (fileContent: string, chNum: number): { number: number, text: string }[] | null => {
  try {
    const data = JSON.parse(fileContent);

    // Format A: Top level array of verses
    if (Array.isArray(data)) {
      const chapterItems = data.filter((item: any) => {
        const itemCh = item.chapterNumber ?? item.chapter ?? item.c ?? item.chapter_number;
        return Number(itemCh) === chNum;
      });

      if (chapterItems.length > 0) {
        const verses = chapterItems.reduce((acc: { number: number, text: string }[], item: any) => {
          const verseNum = Number(item.verseNumber ?? item.verse ?? item.v ?? item.verse_number);
          const val = item.value ?? item.text ?? item.vText ?? item.val;
          if (!verseNum || !val) return acc;

          const existing = acc.find(v => v.number === verseNum);
          if (existing) {
            existing.text += ' ' + String(val);
          } else {
            acc.push({ number: verseNum, text: String(val) });
          }
          return acc;
        }, []);

        verses.sort((a: any, b: any) => a.number - b.number);
        return verses.length > 0 ? verses : null;
      }
    }

    // Format B: Map/Object with standard keys
    if (typeof data === "object" && data !== null) {
      if (Array.isArray(data.verses)) {
        return data.verses.map((v: any) => ({
          number: Number(v.verse ?? v.verseNumber ?? v.number ?? v.v),
          text: String(v.text ?? v.value ?? v.val ?? "")
        })).filter((v: any) => v.number && v.text);
      }

      const chapterData = data[chNum] ?? data.chapters?.[chNum] ?? data[String(chNum)];
      if (chapterData) {
        if (Array.isArray(chapterData)) {
          return chapterData.map((v: any, index: number) => ({
            number: Number(v.verse ?? v.verseNumber ?? v.number ?? (index + 1)),
            text: String(v.text ?? v.value ?? v ?? "")
          })).filter((v: any) => v.text);
        } else if (typeof chapterData === "object" && chapterData !== null) {
          return Object.keys(chapterData).map(verseKey => ({
            number: Number(verseKey),
            text: String(chapterData[verseKey])
          })).sort((a, b) => a.number - b.number);
        }
      }
    }
  } catch (err) {
    console.error("Error parsing offline Bible JSON:", err);
  }
  return null;
};

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 7860;

  app.use(express.json());

  const handleAIError = (error: any, res: express.Response, fallbackMessage: string) => {
    console.error("AI Error:", error);
    
    const status = error?.status || 500;
    const message = error?.message || fallbackMessage;

    if (status === 429 || message.includes("429") || message.includes("quota")) {
      return res.status(429).json({ 
        error: "Study room is currently full (API Quota Exceeded). Please wait a moment for the Scholar and try again. The daily free limit may have been reached.",
        isQuotaError: true
      });
    }

    if (status === 503 || message.includes("503") || message.includes("UNAVAILABLE")) {
      return res.status(503).json({
        error: "The Biblical Scholar is currently deep in study (Model under high demand). Please try your request again in a few seconds.",
        isRetryable: true
      });
    }

    res.status(status).json({ error: message });
  };

  // Helper to get AI response with automatic DeepSeek fallback
  const getAIResponse = async (options: {
    prompt: string,
    schema?: any,
    model?: string,
    systemInstruction?: string,
    isChat?: boolean,
    history?: any[]
  }) => {
    const modelName = options.model || "gemini-2.0-flash";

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
      if (process.env.DEEPSEEK_API_KEY) {
        console.log(`Gemini failed (${err.message || err}), falling back to DeepSeek...`);
        try {
          const result = await callDeepSeek(options.prompt, {
            systemInstruction: options.systemInstruction,
            isChat: options.isChat,
            history: options.history,
            expectJson: !options.isChat
          });
          
          return typeof result === 'string' ? result : JSON.stringify(result);
        } catch (dsErr) {
          console.error("DeepSeek fallback failed:", dsErr);
          throw err;
        }
      }
      throw err;
    }
  };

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
        const is503 = err?.status === 503 || err?.message?.includes("503") || err?.message?.includes("UNAVAILABLE");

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

  // ============================================
  // DEBUG ENDPOINT - Check available Bible files
  // ============================================
  app.get("/api/bible/list-files", (req, res) => {
    const biblesDir = path.join(process.cwd(), "public", "bibles");
    const result: any = { exists: false, translations: {} };
    
    if (fs.existsSync(biblesDir)) {
      result.exists = true;
      result.path = biblesDir;
      const translations = fs.readdirSync(biblesDir);
      for (const trans of translations) {
        const transDir = path.join(biblesDir, trans);
        if (fs.statSync(transDir).isDirectory()) {
          const files = fs.readdirSync(transDir);
          result.translations[trans] = {
            count: files.filter(f => f.endsWith('.json')).length,
            sample: files.slice(0, 5)
          };
        }
      }
    }
    res.json(result);
  });

  // ============================================
  // API Route to fetch a Bible chapter with local caching
  // ============================================
  app.post("/api/bible/chapter", async (req, res) => {
    const { book, chapter, translation } = req.body;
    
    if (!book || !chapter || !translation) {
      return res.status(400).json({ error: "Book, chapter, and translation are required" });
    }

    const cleanBook = book.trim();
    const cleanTranslation = (translation as string).toLowerCase();
    const chNum = parseInt(chapter);
    const bookFileName = cleanBook.toLowerCase().replace(/\s+/g, '');

    // Cache directory
    const cacheDir = path.join(process.cwd(), "cache", "bibles", cleanTranslation, cleanBook.toLowerCase());
    const cacheFile = path.join(cacheDir, `${chNum}.json`);

    console.log(`📖 Bible request: ${cleanBook} ${chNum} (${cleanTranslation})`);

    try {
      // 1. Check cache first
      if (fs.existsSync(cacheFile)) {
        console.log(`✅ Cache hit: ${cacheFile}`);
        const cachedContent = fs.readFileSync(cacheFile, "utf-8");
        return res.json(JSON.parse(cachedContent));
      }

      // 2. Look for local Bible JSON files
      const pathsToTry = [
        // New structure: public/bibles/kjv/genesis.json
        path.join(process.cwd(), "public", "bibles", cleanTranslation, `${bookFileName}.json`),
        path.join(process.cwd(), "public", "bibles", cleanTranslation, `${cleanBook.toLowerCase()}.json`),
        // Suffix style: public/bibles/genesis-kjv.json
        path.join(process.cwd(), "public", "bibles", `${bookFileName}-${cleanTranslation}.json`),
        // Legacy structure: public/bible-json/kjv/genesis.json
        path.join(process.cwd(), "public", "bible-json", cleanTranslation, `${bookFileName}.json`),
        path.join(process.cwd(), "public", "bible-json", `${bookFileName}.json`),
      ];

      for (const filePath of pathsToTry) {
        if (fs.existsSync(filePath)) {
          console.log(`📖 Found local Bible file: ${filePath}`);
          const content = fs.readFileSync(filePath, "utf-8");
          const parsed = parseBibleJson(content, chNum);
          if (parsed && parsed.length > 0) {
            console.log(`✅ Successfully parsed ${parsed.length} verses from local file`);
            // Cache for future
            fs.mkdirSync(cacheDir, { recursive: true });
            fs.writeFileSync(cacheFile, JSON.stringify({ verses: parsed }), "utf-8");
            return res.json({ verses: parsed });
          }
        }
      }

      // 3. Special handling for EWE - return helpful message
      if (cleanTranslation === "ewe") {
        console.log(`⚠️ Ewe Bible file not found for ${cleanBook}`);
        return res.json({ 
          verses: [
            { number: 1, text: `[Ewe Bible: ${cleanBook} ${chNum} not found locally]` },
            { number: 2, text: `Please place Ewe Bible JSON file at: public/bibles/ewe/${bookFileName}.json` },
            { number: 3, text: `The Ewe Bible is available under CC BY-SA license from open.bible` }
          ]
        });
      }

      // 4. Try external Bible API for WEB/KJV
      console.log(`🌐 Fetching from Bible API: ${cleanBook} ${chNum} (${cleanTranslation})`);
      const apiTranslation = cleanTranslation === 'web' ? 'web' : 'kjv';
      const apiURL = `https://bible-api.com/${encodeURIComponent(`${cleanBook} ${chNum}`)}?translation=${apiTranslation}`;
      
      const apiRes = await fetch(apiURL);
      if (apiRes.ok) {
        const data = await apiRes.json();
        const verses = (data.verses || []).map((v: any) => ({
          number: Number(v.verse),
          text: v.text.trim()
        }));
        
        if (verses.length > 0) {
          console.log(`✅ Fetched ${verses.length} verses from Bible API`);
          // Cache the result
          fs.mkdirSync(cacheDir, { recursive: true });
          fs.writeFileSync(cacheFile, JSON.stringify({ verses }), "utf-8");
          return res.json({ verses });
        }
      }

      // 5. Last resort - error
      console.log(`❌ Could not find chapter ${cleanBook} ${chNum} for ${cleanTranslation}`);
      return res.status(404).json({ 
        error: `Could not find ${cleanTranslation} Bible chapter ${cleanBook} ${chNum}. Please ensure the Bible JSON files are in public/bibles/${cleanTranslation}/`
      });

    } catch (err: any) {
      console.error(`Error in /api/bible/chapter:`, err);
      res.status(500).json({ error: err.message || "Failed to retrieve the scriptures." });
    }
  });

  // ============================================
  // API Route for AI Bible Search
  // ============================================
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

  // Health check endpoint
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

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`\n========================================`);
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`========================================`);
    console.log(`📖 Bible files debug: http://localhost:${PORT}/api/bible/list-files`);
    console.log(`💚 Health check: http://localhost:${PORT}/api/health`);
    console.log(`========================================\n`);
  });
}

startServer();
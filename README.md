---
title: AI-Bible-Mate
emoji: 📖
colorFrom: "#8B7E66"
colorTo: "#4A443D"
sdk: docker
app_port: 7860
pinned: false
license: mit
---

# AI-Bible-Mate

Your intelligent companion for scriptural study, reading, and growth. This AI-powered application features a comprehensive Bible reader, an interactive theological scholar for deep discussions, progressive quiz quests, and a modern study system with AI-generated flashcards.

## ✨ New Masterpiece Features

- **📖 Complete Bible Reader**: Explore the Word English Bible with a fluid, chapter-by-chapter reading experience.
- **🔍 Scripture Search**: Instantly find relevant verses using ultra-fast local search across all 66 books of the Bible.
- **🧠 AI Biblical Scholar Chat**: Engage in deep theological discussions to explore historical contexts and deeper meanings.
- **📇 Study Mode**: Master key verses with AI-generated flashcards tailored to topics like "Wisdom", "Faith", or "Parables".
- **🏆 Quiz Quest**: Test your knowledge across 5 progressive levels with dynamic question generation.
- **📅 Daily Challenge**: Join the global community for a unique daily scripture question and maintain your wisdom streak.
- **✨ Wisdom Generator**: A new specialized engine that generates questions based on "questions Christians are asking online," producing multifaceted challenges (Facts, References, and True/False) from popular theological topics.
- **📚 Verse Bookmarks**: Save and organize your favorite passages for later reflection.
- **🎨 Personalized Experience**: Choose between Light, Sepia, and Dark modes, and toggle background hymns for a serene study environment.
- **🎙️ Accessibility Features**: Voice-guided reading and speech-to-answer capabilities for hands-free navigation.
- **📊 Progress Dashboard**: Track your achievements, scores, and biblical journey in real-time.
- **🏗️ Enhanced Architecture**: Fully refactored codebase into modular components, custom hooks, and centralized type definitions for superior maintainability.

## Feature Overview

- **Category Selection**: Tailor your journey by focusing on the Old Testament, Gospels, Paul's Letters, Prophets, or Revelation.
- **Dynamic Difficulty Slider**: Choose your challenge level from Easy to Expert. Gemini adjusts the complexity of theological concepts and references accordingly.
- **Hint System**: Stuck on a difficult question? Use the "Hint" lightbulb to get a nudge in the right direction.
- **Personal High Scores**: Your greatest achievements are preserved in local storage.
- **Interactive Feedback**: High-quality audio feedback for correct and incorrect answers.

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS 4, Motion, Lucide React.
- **Backend**: Node.js, Express, Gemini 3 Flash.
- **APIs**: 
  - [Google Gemini API](https://aistudio.google.com/app/apikey) (Question Generation)
  - [Bible-API.com](https://bible-api.com/) & [API.Bible](https://api.bible) (Passage Retrieval & Attribution)

---

## 🏗️ Project Structure

```text
├── public/                 # Static assets
│   └── bible-json/         # Local Bible data for faster loading
├── src/
│   ├── components/
│   │   ├── ui/             # Reusable UI components (Settings, Chat, etc.)
│   │   └── views/          # Main application views
│   │       └── quiz/       # Sub-components for the Quiz Quest
│   ├── hooks/              # Custom React hooks for logic reuse
│   ├── types/              # Centralized TypeScript definitions
│   ├── App.tsx             # Root React component
│   └── main.tsx            # Frontend entry point
├── server.ts               # Express backend with Gemini & Bible API integrations
├── package.json            # Scripts & dependencies
└── .env.example            # Environment variable template
```

## Local Setup and Installation

Follow these steps to run the application on your local machine.

### 1. Prerequisites

- **Node.js**: Version 18 or higher.
- **NPM**: Usually comes with Node.js.
- **Gemini API Key**: Obtain a free key from the [Google AI Studio](https://aistudio.google.com/app/apikey).

### 2. Clone the Repository

```bash
git clone <your-repository-url>
cd bible-quiz-quest
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory (you can copy `.env.example`) and add your keys:

```env
GEMINI_API_KEY=your_actual_gemini_api_key
DEEPSEEK_API_KEY=your_deepseek_api_key_for_fallback (optional)
```

### 5. Run the Application

Start the development server (runs both frontend and backend):

```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

---

## 🏗️ Version Control (Git) Instructions

To save your changes to a Git repository:

### Initialize Git (if not already done)
```bash
git init
```

### Stage Changes
```bash
git add .
```

### Commit Changes
```bash
git commit -m "Build: Added Help menu, persistent footer, and legal attribution"
```

### Push to Remote (e.g., GitHub)
```bash
git remote add origin <your-github-repo-url>
git branch -M main
git push -u origin main
```

---

## 🛠️ Deployment & Production

This app is optimized for containerized environments (like Google Cloud Run) using a bundled server approach:

1. **Build**: `npm run build`
   - Compiles the React frontend into `dist/`.
   - Bundles the Express `server.ts` into a standalone `dist/server.cjs` file using `esbuild`.
2. **Start**: `npm start`
   - Launches the production server: `node dist/server.cjs`.

The server handles both the API endpoints and serving the static frontend files.

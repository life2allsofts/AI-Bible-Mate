# AI-Bible-Mate: Design and Evaluation

## Project Evolution
AI-Bible-Mate started as a simple **Bible Quiz Quest**, a prototype designed to test users' knowledge of scripture. Through iterative development, it evolved into a comprehensive digital companion called **AI-Bible-Mate**. 

### Key Iterations:
1.  **Bible Quiz Quest**: The initial prototype featured basic multiple-choice questions fetched from a static list.
2.  **AI Integration**: We integrated the Gemini API to generate dynamic questions based on specific categories and difficulties, ensuring a limitless study experience.
3.  **Theological Scholarship**: Added the "Discuss with Scholar" feature, allowing users to dive deeper into passage meanings with an AI Biblical scholar.
4.  **Multi-Modal Learning**: Introduced **Study Mode** with AI-generated flashcards and a **Bible Reader** for contextual study.
5.  **Refined UX/UI**: Implemented a "Journey Console" for tracking stats, achievements, and bookmarks, along with a theme-aware interface (Light, Sepia, Dark).

## Project Structure and File Descriptions

### Root Directory
- `package.json`: Manages project dependencies and scripts.
- `metadata.json`: Application metadata (name, description, permissions).
- `server.ts`: Express backend that handles API requests and proxies Gemini AI calls to keep keys secure.
- `vite.config.ts`: Configuration for the Vite build tool and development server.
- `.env.example`: Example environment variables required for the project.

### `src/` Directory
- `main.tsx`: The main entry point for the React application.
- `App.tsx`: The root component that manages global state (theme, view transitions, user progress) and coordinates all sub-views.
- `types.ts`: TypeScript interfaces and types used throughout the app for consistent data structures.
- `constants.ts`: Global constants, including asset URLs (music, sound effects) and game configuration.
- `index.css`: Global styles using Tailwind CSS.

### `src/hooks/`
- `useAudio.ts`: Manages background music and sound effects state.
- `useGameState.ts`: Handles persistent user data (scores, bookmarks, stats, theme) using localStorage.
- `useBibleData.ts`: Orchestrates all data fetching logic for Bible verses, AI questions, and scholarship.

### `src/components/ui/`
- `SettingsBar.tsx`: Persistent top-right menu for theme, audio, and game settings.
- `JourneyConsole.tsx`: The main hub for user stats, awards, bookmarked verses, and prayer notes.
- `ScholarChat.tsx`: Side drawer for AI-powered theological discussions.
- `LoadingScreen.tsx`: Elegant transition screen for data fetching states.
- `LegalAttribution.tsx`: Handles license information and data source credits.

### `src/components/views/`
- `HubView.tsx`: The central dashboard/main menu of the application.
- `ReaderView.tsx`: A dedicated interface for reading the Holy Bible (WEB version).
- `StudyView.tsx`: Flashcard-based memorization interface.

### `src/components/views/quiz/`
- `QuizStart.tsx`: Configuration screen for selecting categories and difficulties.
- `QuizPlaying.tsx`: The core gameplay loop for the Bible quiz quest.
- `QuizGameOver.tsx`: Feedback screen shown after a failed level attempt.
- `LevelUnlocked.tsx`: Celebration screen for successful level completion and achievement unlocks.

## Evaluation
The application demonstrates how Generative AI can be integrated into educational tools to provide personalized, context-aware learning. By moving from static content to AI-driven generation, we've created a platform that adapts to the user's curiosity and knowledge level.

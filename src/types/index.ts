export interface Question {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  hint: string;
  reference: string;
  category?: string;
  type?: 'multiple-choice' | 'reference' | 'true-false';
}

export interface Flashcard {
  front: string;
  back: string;
  scripture: string;
}

export interface HighScore {
  level: number;
  score: number;
  date: string;
}

export interface DailyState {
  lastCompleted: string | null;
  streak: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
}

export interface UserStats {
  totalQuestions: number;
  totalCorrect: number;
  categoryStats: Record<string, { total: number; correct: number }>;
}

export interface Bookmark {
  ref: string;
  text: string;
}

export interface Prayer {
  id: string;
  text: string;
  date: string;
}

export interface ScholarMessage {
  role: 'user' | 'scholar';
  content: string;
}

export interface ChatConversation {
  id: string;
  title: string;
  messages: ScholarMessage[];
  timestamp: string;
}

export interface Verse {
  number: number;
  text: string;
}

export interface ReadingHistoryItem {
  book: string;
  chapter: number;
  timestamp: string;
}

export interface SearchHistoryItem {
  query: string;
  timestamp: string;
}

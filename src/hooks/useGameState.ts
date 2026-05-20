import { useState, useEffect } from 'react';
import { 
  HighScore, DailyState, UserStats, Bookmark, Achievement, Prayer, 
  ChatConversation, ReadingHistoryItem, SearchHistoryItem 
} from '../types/index';
import { INITIAL_ACHIEVEMENTS } from '../constants';

/**
 * Custom hook to manage persistent application state (scores, stats, achievements, etc).
 */
export const useGameState = () => {
  const [highScores, setHighScores] = useState<HighScore[]>([]);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [stats, setStats] = useState<UserStats>({ totalQuestions: 0, totalCorrect: 0, categoryStats: {} });
  const [achievements, setAchievements] = useState<Achievement[]>(INITIAL_ACHIEVEMENTS);
  const [dailyState, setDailyState] = useState<DailyState>({ lastCompleted: null, streak: 0 });
  const [theme, setTheme] = useState<'light' | 'silver' | 'dark'>('light');
  const [isTimedMode, setIsTimedMode] = useState(false);
  const [isLocalMode, setIsLocalMode] = useState(false);
  const [prayers, setPrayers] = useState<Prayer[]>([]);
  const [scholarHistory, setScholarHistory] = useState<ChatConversation[]>([]);
  const [searchHistory, setSearchHistory] = useState<SearchHistoryItem[]>([]);
  const [readingHistory, setReadingHistory] = useState<ReadingHistoryItem[]>([]);
  const [selectedBible, setSelectedBible] = useState<'kjv' | 'web' | 'ewe'>('web');

  useEffect(() => {
    const savedScores = localStorage.getItem('bible-quiz-high-scores');
    if (savedScores) setHighScores(JSON.parse(savedScores));

    const savedDaily = localStorage.getItem('bible-quiz-daily');
    if (savedDaily) setDailyState(JSON.parse(savedDaily));

    const savedBookmarks = localStorage.getItem('bible-quiz-bookmarks');
    if (savedBookmarks) setBookmarks(JSON.parse(savedBookmarks));

    const savedStats = localStorage.getItem('bible-quiz-stats');
    if (savedStats) setStats(JSON.parse(savedStats));

    const savedAchievements = localStorage.getItem('bible-quiz-achievements');
    if (savedAchievements) setAchievements(JSON.parse(savedAchievements));

    const savedTheme = localStorage.getItem('bible-quiz-theme');
    if (savedTheme) setTheme(savedTheme as any);

    const savedTimed = localStorage.getItem('bible-quiz-timed');
    if (savedTimed) setIsTimedMode(JSON.parse(savedTimed));

    const savedPrayers = localStorage.getItem('bible-quiz-prayers');
    if (savedPrayers) setPrayers(JSON.parse(savedPrayers));

    const savedScholarHistory = localStorage.getItem('bible-quiz-scholar-history');
    if (savedScholarHistory) setScholarHistory(JSON.parse(savedScholarHistory));

    const savedSearchHistory = localStorage.getItem('bible-quiz-search-history');
    if (savedSearchHistory) setSearchHistory(JSON.parse(savedSearchHistory));

    const savedReadingHistory = localStorage.getItem('bible-quiz-reading-history');
    if (savedReadingHistory) setReadingHistory(JSON.parse(savedReadingHistory));

    const savedBible = localStorage.getItem('bible-quiz-selected-bible');
    if (savedBible) setSelectedBible(savedBible as any);
  }, []);

  const updateSelectedBible = (version: 'kjv' | 'web' | 'ewe') => {
    setSelectedBible(version);
    localStorage.setItem('bible-quiz-selected-bible', version);
  };

  const saveStats = (correct: boolean, category: string, isDailyChallenge: boolean, currentScore: number, difficulty: string) => {
    const newStats = { ...stats };
    newStats.totalQuestions += 1;
    if (correct) newStats.totalCorrect += 1;

    const catName = isDailyChallenge ? 'Daily' : category;
    if (!newStats.categoryStats[catName]) newStats.categoryStats[catName] = { total: 0, correct: 0 };
    newStats.categoryStats[catName].total += 1;
    if (correct) newStats.categoryStats[catName].correct += 1;

    setStats(newStats);
    localStorage.setItem('bible-quiz-stats', JSON.stringify(newStats));
    checkAchievements(newStats, currentScore, difficulty);
  };

  const checkAchievements = (currentStats: UserStats, currentScore: number, difficulty: string) => {
    const nextAch = achievements.map(a => {
      if (a.unlocked) return a;
      let unlocked = false;
      if (a.id === 'first_win' && highScores.length > 0) unlocked = true;
      if (a.id === 'streak_3' && dailyState.streak >= 3) unlocked = true;
      if (a.id === 'perfect_score' && currentScore === 10) unlocked = true;
      if (a.id === 'expert_king' && difficulty === 'Expert' && currentScore >= 7) unlocked = true;
      return { ...a, unlocked: unlocked || a.unlocked };
    });
    setAchievements(nextAch);
    localStorage.setItem('bible-quiz-achievements', JSON.stringify(nextAch));
  };

  const toggleBookmark = (ref: string, text: string) => {
    let newBookmarks = [...bookmarks];
    const exists = newBookmarks.find(b => b.ref === ref);
    if (exists) {
      newBookmarks = newBookmarks.filter(b => b.ref !== ref);
    } else {
      newBookmarks.push({ ref, text });
    }
    setBookmarks(newBookmarks);
    localStorage.setItem('bible-quiz-bookmarks', JSON.stringify(newBookmarks));
  };

  const saveHighScore = (level: number, score: number) => {
    const newEntry = { level, score, date: new Date().toISOString() };
    const updated = [...highScores, newEntry]
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
    setHighScores(updated);
    localStorage.setItem('bible-quiz-high-scores', JSON.stringify(updated));
  };

  const updateDailyStreak = () => {
    const today = new Date().toDateString();
    if (dailyState.lastCompleted === today) return;

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    let newStreak = 1;
    if (dailyState.lastCompleted === yesterday.toDateString()) {
      newStreak = dailyState.streak + 1;
    }

    const newState = { lastCompleted: today, streak: newStreak };
    setDailyState(newState);
    localStorage.setItem('bible-quiz-daily', JSON.stringify(newState));
  };

  const updatePrayers = (newPrayers: Prayer[]) => {
    setPrayers(newPrayers);
    localStorage.setItem('bible-quiz-prayers', JSON.stringify(newPrayers));
  };

  const updateScholarHistory = (newHistory: ChatConversation[]) => {
    setScholarHistory(newHistory);
    localStorage.setItem('bible-quiz-scholar-history', JSON.stringify(newHistory));
  };

  const addToSearchHistory = (query: string) => {
    if (!query || query.trim().length === 0) return;
    const newItem = { query: query.trim(), timestamp: new Date().toISOString() };
    setSearchHistory(prev => {
      const filtered = prev.filter(item => item.query.toLowerCase() !== query.trim().toLowerCase());
      const updated = [newItem, ...filtered].slice(0, 10);
      localStorage.setItem('bible-quiz-search-history', JSON.stringify(updated));
      return updated;
    });
  };

  const addToReadingHistory = (book: string, chapter: number) => {
    const newItem = { book, chapter, timestamp: new Date().toISOString() };
    setReadingHistory(prev => {
      const filtered = prev.filter(item => item.book !== book || item.chapter !== chapter);
      const updated = [newItem, ...filtered].slice(0, 10);
      localStorage.setItem('bible-quiz-reading-history', JSON.stringify(updated));
      return updated;
    });
  };

  return {
    highScores,
    bookmarks,
    stats,
    achievements,
    dailyState,
    theme,
    setTheme,
    isTimedMode,
    setIsTimedMode,
    prayers,
    setPrayers: updatePrayers,
    scholarHistory,
    setScholarHistory: updateScholarHistory,
    searchHistory,
    addToSearchHistory,
    readingHistory,
    addToReadingHistory,
    saveStats,
    toggleBookmark,
    saveHighScore,
    updateDailyStreak,
    isLocalMode,
    setIsLocalMode,
    selectedBible,
    setSelectedBible: updateSelectedBible
  };
};

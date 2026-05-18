/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ALL_BOOKS } from './bibleData';
import { 
  BookOpen, Trophy, RefreshCw, ChevronRight, CheckCircle2, 
  XCircle, Volume2, VolumeX, Loader2, Lightbulb, BarChart3, 
  Calendar, Share2, Music, ExternalLink, Flame, Info,
  HelpCircle, Menu, X, Mail, Scale,
  Mic, MicOff, Speaker, LightbulbOff,
  MessageSquare, Send, User, Search, WifiOff
} from 'lucide-react';
import localQuestions from './data/local_questions.json';
import localFlashcards from './data/local_flashcards.json';
import localScriptures from './data/local_scriptures.json';

interface Question {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  hint: string;
  reference: string;
}

interface Flashcard {
  front: string;
  back: string;
  scripture: string;
}

interface HighScore {
  level: number;
  score: number;
  date: string;
}

interface DailyState {
  lastCompleted: string | null;
  streak: number;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
}

interface UserStats {
  totalQuestions: number;
  totalCorrect: number;
  categoryStats: Record<string, { total: number; correct: number }>;
}

const CORRECT_SOUND = 'https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3';
const WRONG_SOUND = 'https://assets.mixkit.co/active_storage/sfx/2003/2003-preview.mp3';
const LEVEL_COMPLETE_SOUND = 'https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3';
const BG_MUSIC = 'https://cdn.pixabay.com/audio/2022/10/14/audio_9939f770f7.mp3'; // Serene Ambient

const LEVEL_THEMES = [
  { level: 1, verse: "In the beginning, God created the heavens and the earth.", ref: "Genesis 1:1" },
  { level: 2, verse: "The Lord is my shepherd; I shall not want.", ref: "Psalm 23:1" },
  { level: 3, verse: "Trust in the Lord with all your heart...", ref: "Proverbs 3:5" },
  { level: 4, verse: "For I am not ashamed of the gospel...", ref: "Romans 1:16" },
  { level: 5, verse: "He will wipe away every tear from their eyes...", ref: "Revelation 21:1" }
];

const INITIAL_ACHIEVEMENTS: Achievement[] = [
  { id: 'first_win', title: 'Beginner Disciple', description: 'Complete Level 1', icon: '🌱', unlocked: false },
  { id: 'streak_3', title: 'Faithful Follower', description: 'Maintain a 3-day streak', icon: '🔥', unlocked: false },
  { id: 'perfect_score', title: 'Scripture Scholar', description: 'Get 10/10 in any quiz', icon: '🎓', unlocked: false },
  { id: 'expert_king', title: 'Theologian', description: 'Win on Expert difficulty', icon: '👑', unlocked: false }
];

export default function App() {
  const [view, setView] = useState<'hub' | 'quiz' | 'reader' | 'study'>('hub');
  const [level, setLevel] = useState(1);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState<'start' | 'loading' | 'playing' | 'level-complete' | 'game-over' | 'daily' | 'level-unlocked' | 'study'>('start');
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [category, setCategory] = useState('All');
  const [difficulty, setDifficulty] = useState('Normal');
  const [highScores, setHighScores] = useState<HighScore[]>([]);
  const [bookmarks, setBookmarks] = useState<{ref: string, text: string}[]>([]);
  const [stats, setStats] = useState<UserStats>({ totalQuestions: 0, totalCorrect: 0, categoryStats: {} });
  const [achievements, setAchievements] = useState<Achievement[]>(INITIAL_ACHIEVEMENTS);
  const [isMuted, setIsMuted] = useState(false);
  const [isMusicMuted, setIsMusicMuted] = useState(true);
  const [volume, setVolume] = useState(50);
  const [error, setError] = useState<string | null>(null);
  const [showPassage, setShowPassage] = useState(false);
  const [passageText, setPassageText] = useState<string | null>(null);
  const [passageLoading, setPassageLoading] = useState(false);
  const [dailyState, setDailyState] = useState<DailyState>({ lastCompleted: null, streak: 0 });
  const [isDailyChallenge, setIsDailyChallenge] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLegalOpen, setIsLegalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'help' | 'stats' | 'bookmarks' | 'achievements' | 'prayers'>('help');
  const [theme, setTheme] = useState<'light' | 'sepia' | 'dark'>('light');
  const [isTimedMode, setIsTimedMode] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [prayers, setPrayers] = useState<{id: string, text: string, date: string}[]>([]);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [cardIdx, setCardIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [studyTopic, setStudyTopic] = useState('Wisdom');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isScholarOpen, setIsScholarOpen] = useState(false);
  const [scholarMessages, setScholarMessages] = useState<{role: 'user' | 'scholar', content: string}[]>([]);
  const [scholarInput, setScholarInput] = useState('');
  const [isScholarLoading, setIsScholarLoading] = useState(false);
  const [isLocalMode, setIsLocalMode] = useState(false);
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  
  // Bible Reader State
  const [readerBook, setReaderBook] = useState<string | null>(null);
  const [readerChapter, setReaderChapter] = useState<number | null>(null);
  const [readerVerses, setReaderVerses] = useState<{number: number, text: string}[]>([]);
  const [highlightedVerse, setHighlightedVerse] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{reference: string, text: string}[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isSelectingVerse, setIsSelectingVerse] = useState(false);
  const [isSelectingBook, setIsSelectingBook] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Load persisted state
    const savedScores = localStorage.getItem('bible-quiz-high-scores');
    if (savedScores) setHighScores(JSON.parse(savedScores));

    const savedVolume = localStorage.getItem('bible-quiz-volume');
    if (savedVolume) setVolume(parseInt(savedVolume));

    const savedDaily = localStorage.getItem('bible-quiz-daily');
    if (savedDaily) setDailyState(JSON.parse(savedDaily));

    const savedMusicMuted = localStorage.getItem('bible-quiz-music-muted');
    if (savedMusicMuted) setIsMusicMuted(JSON.parse(savedMusicMuted));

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
  }, []);

  // Timer logic for Timed Mode
  useEffect(() => {
    if (status === 'playing' && isTimedMode && timeLeft > 0 && selectedIdx === null) {
      timerRef.current = setInterval(() => {
        setTimeLeft(t => t - 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    
    if (timeLeft === 0 && selectedIdx === null && status === 'playing') {
      handleAnswer(-1); // Timeout is treated as wrong
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [status, timeLeft, isTimedMode, selectedIdx]);

  const saveStats = (correct: boolean) => {
    const newStats = { ...stats };
    newStats.totalQuestions += 1;
    if (correct) newStats.totalCorrect += 1;

    const catName = isDailyChallenge ? 'Daily' : category;
    if (!newStats.categoryStats[catName]) newStats.categoryStats[catName] = { total: 0, correct: 0 };
    newStats.categoryStats[catName].total += 1;
    if (correct) newStats.categoryStats[catName].correct += 1;

    setStats(newStats);
    localStorage.setItem('bible-quiz-stats', JSON.stringify(newStats));
    checkAchievements(newStats);
  };

  const checkAchievements = (currentStats: UserStats) => {
    const nextAch = achievements.map(a => {
      if (a.unlocked) return a;
      let unlocked = false;
      if (a.id === 'first_win' && highScores.some(h => h.level >= 1)) unlocked = true;
      if (a.id === 'streak_3' && dailyState.streak >= 3) unlocked = true;
      if (a.id === 'perfect_score' && score === 10) unlocked = true;
      if (a.id === 'expert_king' && difficulty === 'Expert' && score >= 7) unlocked = true;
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

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume / 100;
    }
    localStorage.setItem('bible-quiz-volume', volume.toString());
  }, [volume]);

  useEffect(() => {
    localStorage.setItem('bible-quiz-music-muted', JSON.stringify(isMusicMuted));
    if (audioRef.current) {
      if (isMusicMuted) audioRef.current.pause();
      else audioRef.current.play().catch(() => {});
    }
  }, [isMusicMuted]);

  const saveHighScore = (newLevel: number, newScore: number) => {
    const newEntry = { level: newLevel, score: newScore, date: new Date().toISOString() };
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

  const playSound = useCallback((url: string) => {
    if (isMuted) return;
    const audio = new Audio(url);
    audio.play().catch(e => console.log('Sound play error:', e));
  }, [isMuted]);

  const fetchPassage = async (ref: string) => {
    setPassageLoading(true);
    setPassageText(null);

    // Check local scriptures first
    const cleanRef = ref.trim();
    // Try to parse reference to check local files (e.g. "John 3:16" or "1 John 1:1")
    const match = cleanRef.match(/^(.+?)\s+(\d+):(\d+)(?:-(\d+))?$/);
    if (match) {
      const [_, book, ch, vStart] = match;
      const fileName = book.toLowerCase().replace(/\s+/g, '');
      try {
        const localRes = await fetch(`/bible-json/${fileName}.json`);
        if (localRes.ok) {
          const contentType = localRes.headers.get("content-type");
          if (contentType && contentType.includes("application/json")) {
            const localData = await localRes.json();
            const targetCh = parseInt(ch);
            const targetV = parseInt(vStart);
            const verseItems = localData.filter((item: any) => 
              (item.type === 'paragraph text' || item.type === 'line text') && 
              item.chapterNumber === targetCh && 
              item.verseNumber === targetV
            );
            if (verseItems.length > 0) {
              setPassageText(verseItems.map((v: any) => v.value).join(' '));
              setPassageLoading(false);
              return;
            }
          }
        }
      } catch (err) {
        console.warn("Local passage fetch failed, falling back...");
      }
    }

    if ((localScriptures as any)[cleanRef]) {
      setPassageText((localScriptures as any)[cleanRef]);
      setPassageLoading(false);
      return;
    }

    // Fallback if not found in local mode
    if (isLocalMode) {
      setPassageText("Complete passage not pre-recorded for this verse in Local Mode. But wait! The Holy Spirit is still with you.");
      setPassageLoading(false);
      return;
    }

    try {
      const res = await fetch(`https://bible-api.com/${encodeURIComponent(ref)}`);
      if (!res.ok) throw new Error("External API error");
      const contentType = res.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        const data = await res.json();
        setPassageText(data.text);
      } else {
        throw new Error("Invalid response from Bible API");
      }
    } catch (e) {
      setPassageText("Could not fetch passage text. Blessed are those who search the scriptures themselves!");
    } finally {
      setPassageLoading(false);
    }
  };

  const fetchQuestions = async (targetLevel: number) => {
    if (isLocalMode) {
      handleLocalQuestions(targetLevel);
      return;
    }

    setStatus('loading');
    setError(null);
    setQuotaExceeded(false);
    setIsDailyChallenge(false);
    try {
      const res = await fetch('/api/quiz/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ level: targetLevel, category, difficulty }),
      });
      
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Server returned non-JSON response. Dev server might still be starting.");
      }
      const data = await res.json();
      
      if (res.status === 429) {
        setError(data.error);
        setQuotaExceeded(true);
        setStatus('start');
        return;
      }

      if (data.questions && data.questions.length > 0) {
        setQuestions(data.questions);
        setCurrentIdx(0);
        setStatus('playing');
        setScore(0);
        setSelectedIdx(null);
        setShowHint(false);
        setShowPassage(false);
        setTimeLeft(30);
      } else {
        throw new Error(data.error || 'No questions received');
      }
    } catch (err: any) {
      setError(err?.message || 'Had trouble reaching the Heavens... Please try again.');
      setStatus('start');
    }
  };

  const handleLocalQuestions = (targetLevel: number) => {
    setStatus('loading');
    // Filter local questions by level
    const filtered = localQuestions.filter((q: any) => q.level === targetLevel);
    // If no exact level match, just grab some
    const selected = filtered.length > 0 ? filtered : localQuestions.slice(0, 5);
    
    // Sort randomly
    const shuffled = [...selected].sort(() => 0.5 - Math.random());
    
    setQuestions(shuffled);
    setCurrentIdx(0);
    setStatus('playing');
    setScore(0);
    setSelectedIdx(null);
    setShowHint(false);
    setShowPassage(false);
    setTimeLeft(30);
  };

  const fetchDailyChallenge = async () => {
    if (isLocalMode) {
      const shuffled = [...localQuestions].sort(() => 0.5 - Math.random());
      setQuestions([shuffled[0]]);
      setCurrentIdx(0);
      setStatus('playing');
      setScore(0);
      setSelectedIdx(null);
      setShowHint(false);
      setShowPassage(false);
      setTimeLeft(30);
      setIsDailyChallenge(true);
      return;
    }

    setStatus('loading');
    setError(null);
    setQuotaExceeded(false);
    setIsDailyChallenge(true);
    try {
      const res = await fetch('/api/quiz/daily', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: new Date().toDateString() }),
      });
      
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Server returned non-JSON response.");
      }
      const data = await res.json();

      if (res.status === 429) {
        setError(data.error);
        setQuotaExceeded(true);
        setStatus('start');
        return;
      }

      if (data.question) {
        setQuestions([data.question]);
        setCurrentIdx(0);
        setStatus('playing');
        setScore(0);
        setSelectedIdx(null);
        setShowHint(false);
        setShowPassage(false);
        setTimeLeft(30);
      } else {
        throw new Error(data.error || 'Daily challenge unavailable');
      }
    } catch (err: any) {
      setError(err?.message || 'Daily challenge scrolls are missing. Try again later.');
      setStatus('start');
    }
  };

  const fetchPopularQuestions = async (topic: string = 'General Wisdom') => {
    if (isLocalMode) {
      const shuffled = [...localQuestions].sort(() => 0.5 - Math.random()).slice(0, 10);
      setQuestions(shuffled);
      setCurrentIdx(0);
      setStatus('playing');
      setScore(0);
      setSelectedIdx(null);
      setShowHint(false);
      setShowPassage(false);
      setTimeLeft(30);
      return;
    }

    setStatus('loading');
    setError(null);
    setQuotaExceeded(false);
    try {
      const res = await fetch('/api/quiz/generate-popular', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic }),
      });
      
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Server returned non-JSON response.");
      }
      const data = await res.json();

      if (res.status === 429) {
        setError(data.error);
        setQuotaExceeded(true);
        setStatus('start');
        return;
      }

      if (data.questions && data.questions.length > 0) {
        setQuestions(data.questions);
        setCurrentIdx(0);
        setStatus('playing');
        setScore(0);
        setSelectedIdx(null);
        setShowHint(false);
        setShowPassage(false);
        setTimeLeft(30);
      } else {
        throw new Error(data.error || 'The generator is silent today.');
      }
    } catch (err: any) {
      setError(err?.message || 'The Wisdom Generator had trouble reading the signs. Try again.');
      setStatus('start');
    }
  };

  const fetchChapterQuestions = async (book: string, chapter: number) => {
    setStatus('loading');
    setError(null);
    setQuotaExceeded(false);
    setView('quiz');

    try {
      const res = await fetch('/api/quiz/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          level: 3, 
          category: `Book of ${book}`, 
          difficulty: 'Contextual',
          seedText: `Focus on Chapter ${chapter} specifically.` 
        }),
      });
      
      const data = await res.json();
      if (data.questions && data.questions.length > 0) {
        setQuestions(data.questions);
        setCurrentIdx(0);
        setStatus('playing');
        setScore(0);
        setSelectedIdx(null);
        setTimeLeft(45); // Give more time for contextual chapter questions
      } else {
        throw new Error(data.error || 'Failed to extract wisdom from this chapter.');
      }
    } catch (err: any) {
      setError(err?.message || 'The chapter was too deep to analyze. Try another.');
      setStatus('start');
    }
  };

  const handleStart = () => {
    setView('quiz');
    fetchQuestions(level);
  };
  const handleDaily = () => {
    setView('quiz');
    fetchDailyChallenge();
  };

  const handleBibleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.trim().toLowerCase();
    if (!query) return;

    setIsSearching(true);
    setError(null);
    setSearchResults([]);
    setQuotaExceeded(false);

    try {
      // Search through all books locally using Promise.all for speed
      const searchPromises = ALL_BOOKS.map(async (bookInfo) => {
        const fileName = bookInfo.name.toLowerCase().replace(/\s+/g, '');
        try {
          const res = await fetch(`/bible-json/${fileName}.json`);
          if (!res.ok) return [];
          const contentType = res.headers.get("content-type");
          if (!contentType || !contentType.includes("application/json")) {
            console.warn(`Local search: ${fileName}.json returned non-JSON content`);
            return [];
          }
          const data = await res.json();
          
          return data
            .filter((item: any) => 
              (item.type === 'paragraph text' || item.type === 'line text') && 
              item.value.toLowerCase().includes(query)
            )
            .map((item: any) => ({
              reference: `${bookInfo.name} ${item.chapterNumber}:${item.verseNumber}`,
              text: item.value.trim()
            }));
        } catch (err) {
          console.warn(`Local search failed for ${bookInfo.name}`, err);
          return [];
        }
      });

      const allResults = await Promise.all(searchPromises);
      const combinedResults = allResults.flat();
      
      setSearchResults(combinedResults.slice(0, 50));
      if (combinedResults.length === 0) {
        setError("No scriptures found matching your search. Try different keywords.");
      }
    } catch (err: any) {
      console.error(err);
      setError("The scrolls were difficult to read. Please try your search again.");
    } finally {
      setIsSearching(false);
    }
  };

  const fetchChapter = async (targetBook: string, targetChapter: number) => {
    setPassageLoading(true);
    setError(null);
    try {
      // 1. Try local JSON first
      const fileName = targetBook.toLowerCase().replace(/\s+/g, '');
      const localRes = await fetch(`/bible-json/${fileName}.json`);
      if (localRes.ok) {
        const contentType = localRes.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          try {
            const localData = await localRes.json();
            // Filter and map to simple verse format
            const chapterVerses = localData
              .filter((item: any) => 
                (item.type === 'paragraph text' || item.type === 'line text') && 
                item.chapterNumber === targetChapter
              )
              .reduce((acc: any[], item: any) => {
                const existing = acc.find(v => v.number === item.verseNumber);
                if (existing) {
                  existing.text += item.value;
                } else {
                  acc.push({ number: item.verseNumber, text: item.value });
                }
                return acc;
              }, []);

            if (chapterVerses.length > 0) {
              setReaderVerses(chapterVerses);
              setReaderBook(targetBook);
              setReaderChapter(targetChapter);
              setPassageLoading(false);
              return;
            }
          } catch (jsonErr) {
            console.warn(`Failed to parse JSON for ${fileName}:`, jsonErr);
          }
        }
      }

      // 2. Fallback to AI/External API if local fails or is incomplete
      if (isLocalMode) {
        throw new Error("This scroll is not available in local mode. Please restore AI connection.");
      }

      const res = await fetch(`https://bible-api.com/${encodeURIComponent(`${targetBook} ${targetChapter}`)}`);
      if (!res.ok) throw new Error("Bible API unavailable");
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Invalid response from scripture service.");
      }
      const data = await res.json();
      // Map API 'verse' to UI 'number'
      const mapped = (data.verses || []).map((v: any) => ({
        number: v.verse,
        text: v.text.trim()
      }));
      setReaderVerses(mapped);
      setReaderBook(targetBook);
      setReaderChapter(targetChapter);
    } catch (e: any) {
      console.error(e);
      setError(e.message || "Could not retrieve the scriptures. Try another chapter.");
    } finally {
      setPassageLoading(false);
    }
  };

  const fetchFlashcards = async (topic: string) => {
    if (isLocalMode) {
      const filtered = localFlashcards.filter((c: any) => c.topic.toLowerCase().includes(topic.toLowerCase()));
      const selected = filtered.length > 0 ? filtered : localFlashcards.slice(0, 6);
      setFlashcards(selected);
      setCardIdx(0);
      setIsFlipped(false);
      setStatus('study');
      return;
    }

    setStatus('loading');
    setError(null);
    setQuotaExceeded(false);
    try {
      const res = await fetch('/api/study/flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic }),
      });
      
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Server returned non-JSON response.");
      }
      const data = await res.json();

      if (res.status === 429) {
        setError(data.error);
        setQuotaExceeded(true);
        setStatus('start');
        return;
      }

      if (data.cards && data.cards.length > 0) {
        setFlashcards(data.cards);
        setCardIdx(0);
        setIsFlipped(false);
        setStatus('study');
      } else {
        throw new Error(data.error || 'No cards received');
      }
    } catch (err: any) {
      setError(err?.message || 'Had trouble gathering the study scrolls...');
      setStatus('start');
    }
  };

  const speak = (text: string) => {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition not supported in this browser.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.start();
    setIsListening(true);
    
    recognition.onresult = (event: any) => {
      const command = event.results[0][0].transcript.toLowerCase();
      console.log('Voice Command:', command);
      setIsListening(false);
      
      if (status === 'playing') {
        if (command.includes('option a')) handleAnswer(0);
        else if (command.includes('option b')) handleAnswer(1);
        else if (command.includes('option c')) handleAnswer(2);
        else if (command.includes('option d')) handleAnswer(3);
      }
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
  };

  const handleScholarChat = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!scholarInput.trim() || isScholarLoading) return;

    const userMsg = scholarInput;
    setScholarInput('');
    const newMsgs: {role: 'user' | 'scholar', content: string}[] = [...scholarMessages, { role: 'user', content: userMsg }];
    setScholarMessages(newMsgs);
    setIsScholarLoading(true);

    if (isLocalMode) {
      setTimeout(() => {
        setScholarMessages(prev => [...prev, { role: 'scholar', content: "Peace be with you. I am currently in Local Mode (Offline) to save resources, so I cannot provide new AI insights today. Please switch back to AI Mode if you wish to continue our deep scriptural discussion!" }]);
        setIsScholarLoading(false);
      }, 800);
      return;
    }

    try {
      const q = questions[currentIdx];
      const context = `Question: ${q.question}. Correct Answer: ${q.options[q.answerIndex]}. Explanation: ${q.explanation}. Reference: ${q.reference}.`;
      
      const res = await fetch('/api/scholar/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          messages: newMsgs.map(m => ({ role: m.role === 'scholar' ? 'model' : 'user', content: m.content })),
          context 
        }),
      });
      
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Server returned non-JSON response.");
      }
      const data = await res.json();

      if (res.status === 429) {
        setScholarMessages([...newMsgs, { role: 'scholar', content: data.error + " Feel free to switch to Local Mode for static quizzes and flashcards." }]);
        return;
      }

      setScholarMessages([...newMsgs, { role: 'scholar', content: data.text }]);
    } catch (err) {
      setScholarMessages([...newMsgs, { role: 'scholar', content: "I apologize, but my library is currently being reorganized. Please try again in a moment." }]);
    } finally {
      setIsScholarLoading(false);
    }
  };

  const handleAnswer = (idx: number) => {
    if (selectedIdx !== null) return;
    
    setSelectedIdx(idx);
    const correct = idx === questions[currentIdx].answerIndex;
    
    if (correct) {
      setScore(s => s + 1);
      playSound(CORRECT_SOUND);
    } else {
      playSound(WRONG_SOUND);
    }

    saveStats(correct);

    if (questions[currentIdx].reference) {
      fetchPassage(questions[currentIdx].reference);
    }
  };

  const handleNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(c => c + 1);
      setSelectedIdx(null);
      setShowHint(false);
      setShowPassage(false);
      setPassageText(null);
      setTimeLeft(30);
    } else {
      // Finished set
      if (isDailyChallenge) {
        if (score >= 1) updateDailyStreak();
        setStatus('start');
        setIsDailyChallenge(false);
      } else {
        const finalScore = score;
        if (finalScore >= questions.length * 0.7) {
          playSound(LEVEL_COMPLETE_SOUND);
          saveHighScore(level, finalScore);
          setStatus('level-unlocked');
        } else {
          setStatus('game-over');
        }
      }
    }
  };

  const handleNextLevel = () => {
    if (level < 5) {
      const nextLevel = level + 1;
      setLevel(nextLevel);
      fetchQuestions(nextLevel);
    } else {
      setStatus('start');
      setLevel(1);
    }
  };

  const shareScore = () => {
    const text = `I reached Level ${level} on Bible Quiz Quest! 'Your word is a lamp to my feet.' — Psalm 119:105`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-500 overflow-x-hidden selection:bg-[#E6D5B8] ${
      theme === 'light' ? 'bg-[#FAF8F4] text-[#4A443D]' : 
      theme === 'sepia' ? 'bg-[#F4ECD8] text-[#5C4033]' : 
      'bg-[#121212] text-[#E0E0E0]'
    }`}>
      <audio ref={audioRef} src={BG_MUSIC} loop />

      {/* Settings Bar - Only show in active Quiz gameplay */}
      {view === 'quiz' && status === 'playing' && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2">
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-[#DCD3C1] shadow-sm px-3 py-2 flex items-center gap-2 md:gap-3">
            <button 
              onClick={() => setIsMenuOpen(true)}
              className="p-1 hover:bg-[#F5F1E6] rounded-full transition-colors flex items-center gap-1.5"
              title="More Options"
            >
              <Menu className="w-4 h-4 text-[#8B7E66]" />
              <span className="text-[10px] uppercase tracking-wider font-bold text-[#8B7E66] hidden sm:inline">More</span>
            </button>
            <div className="w-[1px] h-4 bg-[#DCD3C1]" />
            <button 
              onClick={() => {
                const next = theme === 'light' ? 'sepia' : theme === 'sepia' ? 'dark' : 'light';
                setTheme(next);
                localStorage.setItem('bible-quiz-theme', next);
              }}
              className="p-1 hover:bg-[#F5F1E6] rounded-full transition-colors flex items-center gap-1"
              title="Switch Theme"
            >
              <div className={`w-3 h-3 rounded-full ${theme === 'light' ? 'bg-white border border-gray-300' : theme === 'sepia' ? 'bg-[#F4ECD8]' : 'bg-[#1a1a1a]'}`} />
            </button>
            <button 
              onClick={() => {
                const next = !isTimedMode;
                setIsTimedMode(next);
                localStorage.setItem('bible-quiz-timed', JSON.stringify(next));
              }}
              className={`p-1 rounded-full transition-colors flex items-center gap-1 ${isTimedMode ? 'text-amber-600' : 'text-gray-400'}`}
              title="Toggle Timed Mode"
            >
              <RefreshCw className={`w-4 h-4 ${isTimedMode ? 'animate-spin-slow' : ''}`} />
            </button>
            <div className="w-[1px] h-4 bg-[#DCD3C1]" />
            <button 
              onClick={() => setIsMusicMuted(!isMusicMuted)}
              className="p-1 hover:bg-[#F5F1E6] rounded-full transition-colors"
            >
              {isMusicMuted ? <Music className="w-4 h-4 text-gray-400" /> : <Music className="w-4 h-4 text-[#8B7E66]" />}
            </button>
            <input 
              type="range" 
              min="0" max="100" 
              value={volume} 
              onChange={(e) => setVolume(parseInt(e.target.value))}
              className="w-16 h-1 accent-[#8B7E66] cursor-pointer"
            />
            <div className="w-[1px] h-4 bg-[#DCD3C1]" />
            <button 
              onClick={() => setIsMuted(!isMuted)}
              className="p-1 hover:bg-[#F5F1E6] rounded-full transition-colors"
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-gray-400" /> : <Volume2 className="w-4 h-4 text-[#8B7E66]" />}
            </button>
          </div>
        </div>
      )}

      <main className="max-w-2xl mx-auto px-6 py-12 flex flex-col min-h-screen justify-center">
        <AnimatePresence mode="wait">
          {view === 'hub' ? (
            <motion.div 
              key="hub"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="space-y-12 py-8"
            >
              <div className="text-center space-y-4">
                <div className="inline-block p-4 bg-[#8B7E66] rounded-3xl shadow-xl shadow-[#8B7E66]/20">
                  <BookOpen className="w-12 h-12 text-white" />
                </div>
                <h1 className="text-5xl md:text-6xl font-serif text-[#4A443D] tracking-tight">AI-Bible-Mate</h1>
                <p className="text-[#8B7E66] text-sm uppercase tracking-[0.2em] font-bold">Your Companion in the Word</p>
              </div>

              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="max-w-md mx-auto p-4 bg-red-50 border border-red-100 rounded-2xl text-red-700 text-xs flex flex-col gap-3"
                >
                  <div className="flex items-center gap-3">
                    <XCircle className="w-5 h-5 shrink-0" />
                    <p className="flex-1 text-left">{error}</p>
                    <button onClick={() => { setError(null); setQuotaExceeded(false); }} className="p-1 hover:bg-red-100 rounded-full transition-colors">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {quotaExceeded && (
                    <button 
                      onClick={() => {
                        setIsLocalMode(true);
                        setError(null);
                        setQuotaExceeded(false);
                      }}
                      className="w-full py-2 bg-[#8B7E66] text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-[#706552] transition-colors"
                    >
                      <WifiOff className="w-4 h-4" />
                      Switch to Local Mode
                    </button>
                  )}
                </motion.div>
              )}

              {isLocalMode && (
                <div className="max-w-md mx-auto p-3 bg-amber-50 border border-amber-100 rounded-2xl text-amber-700 text-[10px] font-bold uppercase tracking-widest flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <WifiOff className="w-3.5 h-3.5" />
                    Local Mode Active (Static Content)
                  </div>
                  <button 
                    onClick={() => setIsLocalMode(false)}
                    className="underline hover:text-amber-900"
                  >
                    Restore AI
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
                <button 
                  onClick={() => setView('reader')}
                  className="group p-8 bg-white border border-[#EAE1D3] rounded-[2.5rem] text-left hover:border-[#8B7E66] transition-all hover:shadow-xl hover:-translate-y-1"
                >
                  <div className="p-3 bg-[#F5F1E6] rounded-2xl w-fit mb-6 group-hover:bg-[#8B7E66] transition-colors">
                    <BookOpen className="w-6 h-6 text-[#8B7E66] group-hover:text-white transition-colors" />
                  </div>
                  <h3 className="text-2xl font-serif mb-2">Read Bible</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">Explore the World English Bible chapter by chapter.</p>
                </button>

                <button 
                  onClick={() => {
                    setView('study');
                    setStatus('study');
                    if (flashcards.length === 0) fetchFlashcards('Faith and Wisdom');
                  }}
                  className="group p-8 bg-white border border-[#EAE1D3] rounded-[2.5rem] text-left hover:border-[#8B7E66] transition-all hover:shadow-xl hover:-translate-y-1"
                >
                  <div className="p-3 bg-[#F5F1E6] rounded-2xl w-fit mb-6 group-hover:bg-[#8B7E66] transition-colors">
                    <Lightbulb className="w-6 h-6 text-[#8B7E66] group-hover:text-white transition-colors" />
                  </div>
                  <h3 className="text-2xl font-serif mb-2">Study Mode</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">AI-generated flashcards to help you memorize key verses.</p>
                </button>

                <button 
                  onClick={handleDaily}
                  className="group p-8 bg-amber-50 border border-amber-100 rounded-[2.5rem] text-left hover:border-amber-400 transition-all hover:shadow-xl hover:-translate-y-1"
                >
                  <div className="p-3 bg-amber-200 rounded-2xl w-fit mb-6 group-hover:bg-amber-500 transition-colors">
                    <Calendar className="w-6 h-6 text-amber-700 group-hover:text-white transition-colors" />
                  </div>
                  <h3 className="text-2xl font-serif mb-2 text-amber-900">Daily Challenge</h3>
                  <p className="text-sm text-amber-700/70 leading-relaxed">Join the global community for a unique daily scripture question.</p>
                </button>

                <button 
                  onClick={() => {
                    setView('quiz');
                    setStatus('start');
                  }}
                  className="group p-8 bg-white border border-[#EAE1D3] rounded-[2.5rem] text-left hover:border-[#8B7E66] transition-all hover:shadow-xl hover:-translate-y-1"
                >
                  <div className="p-3 bg-[#F5F1E6] rounded-2xl w-fit mb-6 group-hover:bg-[#8B7E66] transition-colors">
                    <Trophy className="w-6 h-6 text-[#8B7E66] group-hover:text-white transition-colors" />
                  </div>
                  <h3 className="text-2xl font-serif mb-2">Quiz Quest</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">Test your knowledge with 5 levels of progressive challenges.</p>
                </button>

                <button 
                  onClick={() => {
                    setView('quiz');
                    fetchPopularQuestions();
                  }}
                  className="group p-8 bg-indigo-50 border border-indigo-100 rounded-[2.5rem] text-left hover:border-indigo-400 transition-all hover:shadow-xl hover:-translate-y-1 md:col-span-2"
                >
                  <div className="flex items-center gap-6">
                    <div className="p-3 bg-indigo-200 rounded-2xl w-fit group-hover:bg-indigo-500 transition-colors">
                      <Scale className="w-6 h-6 text-indigo-700 group-hover:text-white transition-colors" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-serif mb-1 text-indigo-900">Wisdom Generator</h3>
                      <p className="text-sm text-indigo-700/70 leading-relaxed">Generate 10 questions based on "questions Christians ask online" across 3 formats (facts, refs, T/F).</p>
                    </div>
                  </div>
                </button>
              </div>

              <div className="flex justify-center pt-8">
                <div className="flex bg-white rounded-full p-1 border border-[#EAE1D3] shadow-inner">
                  <button onClick={() => setView('hub')} className="px-6 py-2 rounded-full bg-[#8B7E66] text-white text-xs font-bold uppercase tracking-widest flex items-center gap-2 shadow-sm">
                    Home
                  </button>
                  <button onClick={() => setView('reader')} className="px-6 py-2 rounded-full text-[#8B7E66] text-xs font-bold uppercase tracking-widest hover:bg-[#F5F1E6] transition-colors">
                    Bible
                  </button>
                  <button onClick={() => setView('quiz')} className="px-6 py-2 rounded-full text-[#8B7E66] text-xs font-bold uppercase tracking-widest hover:bg-[#F5F1E6] transition-colors">
                    Quiz
                  </button>
                </div>
              </div>
            </motion.div>
          ) : view === 'reader' ? (
            <motion.div 
              key="reader"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="flex justify-between items-center">
                <button onClick={() => setView('hub')} className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#8B7E66] hover:underline">
                  <X className="w-4 h-4" /> Exit Reader
                </button>
                <div className="flex items-center gap-2">
                  <form onSubmit={handleBibleSearch} className="relative">
                    <input 
                      type="text" 
                      placeholder="Search Bible..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-8 pr-4 py-2 bg-white border border-[#EAE1D3] rounded-full text-xs focus:outline-none focus:ring-1 focus:ring-[#8B7E66] w-48 transition-all focus:w-64"
                    />
                    <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  </form>
                </div>
              </div>

              {searchResults.length > 0 && searchQuery && (
                <div className="bg-white rounded-3xl border border-[#EAE1D3] p-8 space-y-6">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xl font-serif">Search Results</h3>
                    <button onClick={() => setSearchResults([])} className="text-xs text-[#8B7E66] font-bold uppercase">Clear</button>
                  </div>
                  <div className="space-y-6 max-h-[50vh] overflow-y-auto pr-4 scrollbar-hide">
                    {searchResults.map((res, i) => (
                      <div 
                        key={`${res.reference}-${i}`} 
                        className="space-y-2 border-b border-dashed border-[#EAE1D3] pb-4 last:border-0 cursor-pointer hover:bg-[#F5F1E6]/30 p-2 rounded-xl transition-colors"
                        onClick={() => {
                          const match = res.reference.match(/^(.+)\s+(\d+):(\d+)$/);
                          if (match) {
                            const [_, book, chapter, verse] = match;
                            const chNum = parseInt(chapter);
                            const vNum = parseInt(verse);
                            setReaderBook(book);
                            setReaderChapter(chNum);
                            setIsSelectingVerse(false);
                            setHighlightedVerse(vNum);
                            fetchChapter(book, chNum);
                            setSearchResults([]);
                            setTimeout(() => {
                              document.getElementById(`v-${vNum}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            }, 500);
                          }
                        }}
                      >
                        <p className="text-xs font-bold text-[#8B7E66] uppercase tracking-widest">{res.reference}</p>
                        <p className="text-sm font-serif leading-relaxed italic">"{res.text}"</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {passageLoading && (
                <div className="flex flex-col items-center justify-center py-20 gap-4">
                  <Loader2 className="w-8 h-8 text-[#8B7E66] animate-spin" />
                  <p className="text-xs font-bold uppercase tracking-widest text-[#8B7E66]">Opening the scrolls...</p>
                </div>
              )}

              {!passageLoading && !readerBook && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {ALL_BOOKS.map((book) => (
                    <button 
                      key={book.name}
                      onClick={() => {
                        setReaderBook(book.name);
                        setReaderChapter(null);
                      }}
                      className="p-4 bg-white border border-[#EAE1D3] rounded-2xl text-center hover:border-[#8B7E66] hover:bg-[#FDFCF8] transition-all group"
                    >
                      <p className="text-sm font-medium group-hover:text-[#8B7E66]">{book.name}</p>
                      <p className="text-[10px] text-gray-400 uppercase tracking-tighter">{book.chapters} Chapters</p>
                    </button>
                  ))}
                </div>
              )}

              {readerBook && !readerChapter && !isSelectingBook && (
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <button onClick={() => setReaderBook(null)} className="text-[#8B7E66]">
                      <ChevronRight className="w-5 h-5 rotate-180" />
                    </button>
                    <button 
                      onClick={() => setIsSelectingBook(true)}
                      className="text-3xl font-serif hover:text-amber-600 transition-colors"
                    >
                      {readerBook}
                    </button>
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
                    {Array.from({ length: ALL_BOOKS.find(b => b.name === readerBook)?.chapters || 0 }).map((_, i) => (
                      <button 
                        key={i}
                        onClick={() => {
                          setReaderChapter(i + 1);
                          setIsSelectingVerse(true);
                          fetchChapter(readerBook, i + 1);
                        }}
                        className="aspect-square flex items-center justify-center bg-white border border-[#EAE1D3] rounded-xl text-sm font-medium hover:border-[#8B7E66] hover:bg-[#FDFCF8] transition-all"
                      >
                        {i + 1}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {readerBook && readerChapter && isSelectingVerse && !passageLoading && (
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <button onClick={() => setIsSelectingVerse(false)} className="text-[#8B7E66]">
                      <ChevronRight className="w-5 h-5 rotate-180" />
                    </button>
                    <button 
                      onClick={() => setIsSelectingBook(true)}
                      className="text-3xl font-serif hover:text-amber-600 transition-colors"
                    >
                      {readerBook}
                    </button>
                    <span className="text-3xl font-serif">{readerChapter}</span>
                  </div>
                  <p className="text-xs font-bold uppercase tracking-widest text-[#8B7E66]">Select a Verse</p>
                  <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2">
                    {readerVerses.map((v) => (
                      <button 
                        key={v.number}
                        onClick={() => {
                          setIsSelectingVerse(false);
                          setHighlightedVerse(v.number);
                          setTimeout(() => {
                            document.getElementById(`v-${v.number}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                          }, 100);
                        }}
                        className="aspect-square flex items-center justify-center bg-white border border-[#EAE1D3] rounded-lg text-xs font-bold text-[#8B7E66] hover:bg-[#8B7E66] hover:text-white transition-all shadow-sm"
                      >
                        {v.number}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {readerBook && isSelectingBook && !passageLoading && (
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <button onClick={() => setIsSelectingBook(false)} className="text-[#8B7E66]">
                      <ChevronRight className="w-5 h-5 rotate-180" />
                    </button>
                    <h2 className="text-3xl font-serif">Select Book</h2>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 max-h-[60vh] overflow-y-auto pr-2 scrollbar-hide">
                    {ALL_BOOKS.map((book) => (
                      <button 
                        key={book.name}
                        onClick={() => {
                          setReaderBook(book.name);
                          setReaderChapter(null);
                          setIsSelectingBook(false);
                          setIsSelectingVerse(false);
                        }}
                        className={`p-4 bg-white border rounded-2xl text-center hover:border-[#8B7E66] hover:bg-[#FDFCF8] transition-all group ${readerBook === book.name ? 'border-[#8B7E66] ring-1 ring-[#8B7E66]' : 'border-[#EAE1D3]'}`}
                      >
                        <p className="text-sm font-medium group-hover:text-[#8B7E66]">{book.name}</p>
                        <p className="text-[10px] text-gray-400 uppercase tracking-tighter">{book.chapters} Chapters</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {readerBook && readerChapter && !isSelectingVerse && !isSelectingBook && (
                <div className="space-y-8 pb-20">
                  <div className="flex justify-between items-center bg-white p-4 rounded-full border border-[#EAE1D3] sticky top-20 z-40">
                    <div className="flex items-center gap-3">
                      <button onClick={() => setReaderChapter(null)} className="p-1 hover:bg-[#F5F1E6] rounded-full">
                        <ChevronRight className="w-4 h-4 rotate-180" />
                      </button>
                      <div className="flex items-center">
                        <button 
                          onClick={() => setIsSelectingBook(true)}
                          className="font-serif text-lg hover:text-amber-600 transition-colors flex items-center gap-1"
                          title="Change Book"
                        >
                          {readerBook}
                        </button>
                        <span className="font-serif text-lg ml-1">{readerChapter}</span>
                      </div>
                      <button 
                        onClick={() => setIsSelectingVerse(true)}
                        className="text-[10px] font-bold uppercase tracking-widest text-amber-600 hover:bg-amber-50 px-3 py-1 rounded-full border border-amber-100 transition-colors"
                      >
                        Verse Select
                      </button>
                      <button 
                        onClick={() => readerBook && readerChapter && fetchChapterQuestions(readerBook, readerChapter)}
                        className="text-[10px] font-bold uppercase tracking-widest text-indigo-600 hover:bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100 transition-colors flex items-center gap-1"
                        title="Quiz on this Chapter"
                      >
                        <Trophy className="w-3 h-3" />
                        Test Knowledge
                      </button>
                    </div>
                    <div className="flex gap-2">
                       <button 
                        onClick={() => readerChapter > 1 && fetchChapter(readerBook, readerChapter - 1)}
                        disabled={readerChapter === 1}
                        className="p-2 hover:bg-[#F5F1E6] rounded-full disabled:opacity-30"
                       >
                         <ChevronRight className="w-4 h-4 rotate-180" />
                       </button>
                       <button 
                        onClick={() => {
                          const max = ALL_BOOKS.find(b => b.name === readerBook)?.chapters || 0;
                          if (readerChapter < max) fetchChapter(readerBook, readerChapter + 1);
                        }}
                        disabled={readerChapter === (ALL_BOOKS.find(b => b.name === readerBook)?.chapters || 0)}
                        className="p-2 hover:bg-[#F5F1E6] rounded-full disabled:opacity-30"
                       >
                         <ChevronRight className="w-4 h-4" />
                       </button>
                    </div>
                  </div>

                  <div className="space-y-1 max-w-xl mx-auto">
                    {readerVerses.map((v) => (
                      <motion.div 
                        key={v.number}
                        id={`v-${v.number}`}
                        initial={{ opacity: 0, backgroundColor: 'rgba(251, 191, 36, 0)' }}
                        animate={{ 
                          opacity: 1,
                          backgroundColor: highlightedVerse === v.number ? 'rgba(251, 191, 36, 0.1)' : 'rgba(251, 191, 36, 0)',
                        }}
                        className={`group relative pl-10 py-1.5 transition-all cursor-pointer rounded-lg ${highlightedVerse === v.number ? 'ring-1 ring-amber-200' : 'hover:bg-[#F5F1E6]/20'}`}
                        onClick={() => {
                          setHighlightedVerse(v.number === highlightedVerse ? null : v.number);
                        }}
                      >
                        <span className={`absolute left-2 top-2 text-[11px] font-black w-6 text-center transition-colors ${highlightedVerse === v.number ? 'text-amber-600' : 'text-amber-700'}`}>
                          {v.number}
                        </span>
                        <p className="text-lg font-serif leading-relaxed text-[#4A443D]">
                          {v.text}
                        </p>
                        <div className="flex gap-4 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              speak(v.text);
                            }}
                            className="text-[9px] uppercase font-bold text-[#8B7E66] flex items-center gap-1"
                          >
                            <Speaker className="w-2.5 h-2.5" /> Read
                          </button>
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleBookmark(`${readerBook} ${readerChapter}:${v.number}`, v.text);
                            }}
                            className="text-[9px] uppercase font-bold text-[#8B7E66] flex items-center gap-1"
                          >
                            <BookOpen className="w-2.5 h-2.5" /> Bookmark
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          ) : view === 'quiz' && status === 'start' ? (
            <motion.div 
              key="quiz-start"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center space-y-6 pt-20"
            >
              <div className="flex justify-center mb-8">
                <button 
                  onClick={() => setView('hub')}
                  className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#8B7E66] hover:bg-[#F5F1E6] transition-colors bg-white px-5 py-2.5 rounded-full border border-[#EAE1D3] shadow-sm relative z-[60]"
                >
                  <X className="w-4 h-4" /> Exit Quiz
                </button>
              </div>
              <div className="inline-block p-4 bg-[#F5F1E6] rounded-3xl shadow-sm border border-[#EAE1D3]">
                <Trophy className="w-12 h-12 text-[#8B7E66]" />
              </div>
              <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-[#4A443D] font-serif">
                Bible Quiz Quest
              </h1>

              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="max-w-md mx-auto p-4 bg-red-50 border border-red-100 rounded-2xl text-red-700 text-xs flex flex-col gap-3"
                >
                  <div className="flex items-center gap-3">
                    <XCircle className="w-5 h-5 shrink-0" />
                    <p className="flex-1 text-left">{error}</p>
                    <button onClick={() => { setError(null); setQuotaExceeded(false); }} className="p-1 hover:bg-red-100 rounded-full transition-colors">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {quotaExceeded && (
                    <button 
                      onClick={() => {
                        setIsLocalMode(true);
                        setError(null);
                        setQuotaExceeded(false);
                      }}
                      className="w-full py-2 bg-[#8B7E66] text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-[#706552] transition-colors"
                    >
                      <WifiOff className="w-4 h-4" />
                      Switch to Local Mode
                    </button>
                  )}
                </motion.div>
              )}

              {isLocalMode && (
                <div className="max-w-md mx-auto p-3 bg-amber-50 border border-amber-100 rounded-2xl text-amber-700 text-[10px] font-bold uppercase tracking-widest flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <WifiOff className="w-3.5 h-3.5" />
                    Local Mode Active (Static Content)
                  </div>
                  <button 
                    onClick={() => setIsLocalMode(false)}
                    className="underline hover:text-amber-900"
                  >
                    Restore AI
                  </button>
                </div>
              )}
              
              <div className="max-w-md mx-auto grid gap-6 p-6 bg-white shadow-sm rounded-[2rem] border border-[#EAE1D3]">
                <div className="space-y-2 text-left">
                  <label className="text-xs uppercase tracking-widest font-bold text-[#A89D88] ml-2">Category</label>
                  <select 
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full p-4 rounded-2xl bg-white border border-[#EAE1D3] focus:ring-2 focus:ring-[#8B7E66] outline-none text-[#4A443D]"
                  >
                    {['All', 'Old Testament', 'New Testament', 'Gospels', 'Paul\'s Letters', 'Prophets', 'Revelation'].map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2 text-left">
                  <div className="flex justify-between items-center px-2">
                    <label className="text-xs uppercase tracking-widest font-bold text-[#A89D88]">Difficulty</label>
                    <span className="text-xs font-bold text-[#8B7E66]">{difficulty}</span>
                  </div>
                  <input 
                    type="range"
                    min="0"
                    max="3"
                    step="1"
                    value={['Easy', 'Normal', 'Hard', 'Expert'].indexOf(difficulty)}
                    onChange={(e) => setDifficulty(['Easy', 'Normal', 'Hard', 'Expert'][parseInt(e.target.value)])}
                    className="w-full accent-[#8B7E66]"
                  />
                  <div className="flex justify-between px-1 text-[10px] text-[#A89D88] font-bold uppercase">
                    <span>Easy</span>
                    <span>Expert</span>
                  </div>
                </div>
              </div>

              {highScores.length > 0 && (
                <div className="flex justify-center items-center gap-2 text-[#8B7E66] font-medium text-sm">
                  <BarChart3 className="w-4 h-4" />
                  <span>Personal Best Level {Math.max(...highScores.map(h => h.level))}: {Math.max(...highScores.map(h => h.score))} pts</span>
                </div>
              )}

              <button
                onClick={handleStart}
                className="group relative inline-flex items-center justify-center px-10 py-5 font-bold text-white transition-all duration-200 bg-[#8B7E66] rounded-full hover:bg-[#706552] shadow-lg shadow-[#8B7E66]/20"
              >
                <span>Begin Level {level}</span>
                <ChevronRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </motion.div>
          ) : status === 'loading' ? (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center space-y-4"
            >
              <Loader2 className="w-10 h-10 text-[#8B7E66] animate-spin mx-auto" />
              <p className="text-[#8B7E66] font-medium italic">Gathering scrolls...</p>
            </motion.div>
          ) : status === 'playing' ? (
            <motion.div 
              key="playing"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              className="space-y-8"
            >
              <div className="flex justify-between items-start">
                <button 
                  onClick={() => setView('hub')}
                  className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#8B7E66] hover:underline bg-white px-3 py-1.5 rounded-full border border-[#EAE1D3]"
                >
                  <X className="w-3 h-3" /> Exit
                </button>
                <div className="flex justify-between items-end flex-1 ml-4">
                  <div>
                    <span className="text-xs uppercase tracking-widest font-bold text-[#A89D88]">{isDailyChallenge ? 'Daily Challenge' : `Level ${level}`}</span>
                    <div className="flex gap-1 mt-2">
                      {Array.from({ length: questions.length }).map((_, i) => (
                        <div 
                          key={i} 
                          className={`h-1.5 w-6 rounded-full transition-all duration-300 ${
                            i < currentIdx ? 'bg-[#8B7E66]' : i === currentIdx ? 'bg-[#8B7E66] animate-pulse' : 'bg-[#EAE1D3]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs uppercase tracking-widest font-bold text-[#A89D88]">Score</span>
                    <p className="text-2xl font-serif font-medium text-[#4A443D]">{score}/{questions.length}</p>
                  </div>
                </div>
              </div>

              {isTimedMode && (
                <div className="flex justify-center mb-6">
                  <div className={`px-4 py-1.5 rounded-full border flex items-center gap-2 transition-colors ${timeLeft <= 5 ? 'bg-red-50 border-red-200 text-red-600 animate-pulse' : 'bg-amber-50 border-amber-100 text-amber-700'}`}>
                    <div className="w-2 h-2 rounded-full bg-current" />
                    <span className="text-xs font-bold uppercase tracking-widest">{timeLeft}s remaining</span>
                  </div>
                </div>
              )}

              <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-[#EAE1D3] space-y-6 relative overflow-hidden">
                <div className="flex justify-between items-start">
                  <h2 className="text-2xl font-serif leading-snug text-[#4A443D] pr-12">
                    {questions[currentIdx].question}
                  </h2>
                  <button 
                    onClick={() => setShowHint(!showHint)}
                    disabled={selectedIdx !== null}
                    className={`p-2 rounded-full transition-colors ${showHint ? 'bg-amber-100 text-amber-600' : 'bg-gray-50 text-gray-400 hover:bg-amber-50 hover:text-amber-500 disabled:opacity-30'}`}
                    title="Get a hint"
                  >
                    <Lightbulb className="w-5 h-5" />
                  </button>
                </div>

                <AnimatePresence>
                  {showHint && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="bg-amber-50 border border-amber-100 rounded-xl p-4 text-sm text-amber-800 italic"
                    >
                      <span className="font-bold not-italic mr-2">Hint:</span>
                      {questions[currentIdx].hint}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="grid gap-3">
                  {questions[currentIdx].options.map((option, i) => (
                    <button
                      key={i}
                      disabled={selectedIdx !== null}
                      onClick={() => handleAnswer(i)}
                      className={`relative w-full text-left p-5 rounded-2xl border transition-all duration-200 flex items-center justify-between group ${
                        selectedIdx === null 
                          ? 'border-[#EAE1D3] hover:border-[#8B7E66] hover:bg-[#FDFCF8]' 
                          : i === questions[currentIdx].answerIndex
                            ? 'border-[#8B7E66] bg-[#F5F9F1] text-[#4A5D3D]'
                            : i === selectedIdx
                              ? 'border-red-200 bg-red-50 text-red-800'
                              : 'border-[#EAE1D3] opacity-40'
                      }`}
                    >
                      <span className="font-medium pr-4">{option}</span>
                      {selectedIdx !== null && i === questions[currentIdx].answerIndex && (
                        <CheckCircle2 className="w-5 h-5 text-[#8B7E66] shrink-0" />
                      )}
                      {selectedIdx === i && i !== questions[currentIdx].answerIndex && (
                        <XCircle className="w-5 h-5 text-red-500 shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <AnimatePresence>
                {selectedIdx !== null && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    <div className="p-6 bg-[#F5F1E6]/50 rounded-2xl border border-[#EAE1D3] text-[#6B6158] leading-relaxed">
                      <p className="italic mb-4">"{questions[currentIdx].explanation}"</p>
                      
                      <div className="flex items-center justify-between pt-4 border-t border-[#DCD3C1]">
                        <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#8B7E66]">
                          <Info className="w-3 h-3" /> {questions[currentIdx].reference}
                        </span>
                        <div className="flex items-center gap-4">
                          {passageText && !passageLoading && (
                            <button 
                              onClick={() => toggleBookmark(questions[currentIdx].reference, passageText)}
                              className={`p-1 rounded-full transition-colors ${bookmarks.find(b => b.ref === questions[currentIdx].reference) ? 'text-[#8B7E66]' : 'text-gray-300 hover:text-[#8B7E66]'}`}
                              title="Bookmark this verse"
                            >
                              <BookOpen className="w-4 h-4" />
                            </button>
                          )}
                          <button 
                            onClick={() => setShowPassage(!showPassage)}
                            className="text-xs font-bold text-[#4A443D] hover:underline flex items-center gap-1"
                          >
                            {showPassage ? 'Hide Passage' : 'Read Full Passage'}
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-4 flex justify-center">
                        <button 
                          onClick={() => {
                            setIsScholarOpen(true);
                            if (scholarMessages.length === 0) {
                              setScholarMessages([{ 
                                role: 'scholar', 
                                content: `Peace be with you. I am here to help you explore the depths of this passage (${questions[currentIdx].reference}). What would you like to discuss?` 
                              }]);
                            }
                          }}
                          className="flex items-center gap-2 px-4 py-2 bg-[#8B7E66] text-white rounded-full text-xs font-bold uppercase tracking-widest hover:bg-[#706552] transition-colors shadow-sm"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          Discuss with Scholar
                        </button>
                      </div>

                      <AnimatePresence>
                        {showPassage && (
                          <motion.div 
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            className="pt-4 mt-4 border-t border-dashed border-[#DCD3C1] text-sm text-[#4A443D] max-h-48 overflow-y-auto pr-2"
                          >
                            {passageLoading ? (
                              <Loader2 className="w-4 h-4 animate-spin text-[#8B7E66] mx-auto" />
                            ) : (
                              <p className="font-serif leading-relaxed">{passageText}</p>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <button
                      onClick={handleNext}
                      className="w-full py-4 bg-[#4A443D] text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#2D2926] transition-colors"
                    >
                      {currentIdx < questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ) : status === 'level-unlocked' ? (
            <motion.div 
              key="unlocked"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-[#FDFCF8]/95 backdrop-blur-md"
            >
              <div className="max-w-md w-full text-center space-y-8 bg-white p-12 rounded-[3rem] shadow-2xl border border-[#EAE1D3]">
                <motion.div
                  animate={{ rotate: [0, -10, 10, -10, 0], scale: [1, 1.1, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="inline-block p-6 bg-[#8B7E66] rounded-full text-white"
                >
                  <Trophy className="w-16 h-16" />
                </motion.div>

                <div className="space-y-2">
                  <h2 className="text-4xl font-serif text-[#4A443D]">Level {level} Mastered</h2>
                  <p className="text-xl font-serif text-[#8B7E66]">Achievement Unlocked</p>
                </div>

                <div className="p-6 bg-[#F5F1E6] rounded-3xl space-y-3">
                  <p className="italic text-[#6B6158]">"{LEVEL_THEMES[level - 1].verse}"</p>
                  <p className="text-xs font-bold text-[#8B7E66] uppercase">{LEVEL_THEMES[level - 1].ref}</p>
                </div>

                <div className="flex flex-col gap-3">
                  <button
                    onClick={handleNextLevel}
                    className="w-full py-5 bg-[#8B7E66] text-white rounded-2xl font-bold text-lg hover:bg-[#706552] transition-colors shadow-lg shadow-[#8B7E66]/20"
                  >
                    {level < 5 ? `Ascend to Level ${level + 1}` : 'Complete Journey'}
                  </button>
                  <button 
                    onClick={() => {
                      setView('hub');
                      setStatus('start');
                      setLevel(1);
                    }}
                    className="w-full py-3 bg-white border border-[#DCD3C1] text-[#8B7E66] rounded-2xl font-bold text-sm hover:bg-[#F5F1E6] transition-colors"
                  >
                    Return to Hub
                  </button>
                  <button 
                    onClick={shareScore}
                    className="flex items-center justify-center gap-2 text-sm font-bold text-[#8B7E66] hover:underline"
                  >
                    <Share2 className="w-4 h-4" />
                    {copied ? 'Copied to Clipboard!' : 'Share my Achievement'}
                  </button>
                </div>
              </div>
            </motion.div>
          ) : status === 'game-over' ? (
            <motion.div 
              key="retry"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center space-y-8"
            >
              <div className="inline-block p-6 bg-[#F5E6E6] rounded-full text-red-500 shadow-sm">
                <RefreshCw className="w-16 h-16" />
              </div>
              
              <div className="space-y-4">
                <h2 className="text-3xl font-serif text-[#4A443D]">Do Not Lose Heart</h2>
                <p className="text-lg text-[#6B6158] max-w-sm mx-auto">
                  Even the greatest scholars stumble. Seek and you shall find more knowledge.
                </p>
                <div className="text-4xl font-serif text-red-400 py-4">{score}/{questions.length}</div>
                <p className="text-sm text-red-400 font-medium italic">Requirement: 70% correct to proceed</p>
              </div>

              <div className="flex flex-col items-center gap-4">
                <button
                  onClick={() => fetchQuestions(level)}
                  className="inline-flex items-center justify-center px-10 py-5 font-bold text-white bg-[#4A443D] rounded-full hover:bg-[#2D2926] transition-all transform hover:scale-105"
                >
                  <RefreshCw className="mr-2 w-5 h-5" />
                  Try Again
                </button>
                <button
                  onClick={() => {
                    setView('hub');
                    setStatus('start');
                  }}
                  className="text-[#8B7E66] font-bold hover:underline"
                >
                  Return Home
                </button>
              </div>
            </motion.div>
          ) : (status === 'study' || view === 'study') ? (
            <motion.div 
              key="study"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8 w-full max-w-lg mx-auto"
            >
              <div className="flex justify-between items-center px-4">
                <button onClick={() => { setView('hub'); setStatus('start'); }} className="text-xs font-bold text-[#8B7E66] uppercase tracking-widest hover:underline flex items-center gap-1">
                  <X className="w-3 h-3" /> Exit Study
                </button>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={studyTopic}
                    onChange={(e) => setStudyTopic(e.target.value)}
                    placeholder="Topic (e.g. Wisdom)"
                    className="text-xs px-3 py-1 bg-white border border-[#EAE1D3] rounded-full w-32 focus:outline-none"
                  />
                  <button onClick={() => fetchFlashcards(studyTopic)} className="p-1 hover:bg-[#F5F1E6] rounded-full transition-colors text-[#8B7E66]">
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div 
                className="perspective-1000 cursor-pointer h-80 relative"
                onClick={() => setIsFlipped(!isFlipped)}
              >
                <motion.div 
                  initial={false}
                  animate={{ rotateY: isFlipped ? 180 : 0 }}
                  transition={{ duration: 0.6, type: 'spring', stiffness: 260, damping: 20 }}
                  style={{ transformStyle: 'preserve-3d' }}
                  className="w-full h-full relative"
                >
                  {/* Front */}
                  <div className={`absolute inset-0 bg-white border border-[#EAE1D3] rounded-[2.5rem] shadow-sm p-10 flex flex-col items-center justify-center text-center backface-hidden ${isFlipped ? 'invisible' : 'visible'}`}>
                    <p className="text-[10px] uppercase tracking-widest text-[#A89D88] font-bold mb-4">Front</p>
                    <h3 className="text-3xl font-serif text-[#4A443D] leading-tight">{flashcards[cardIdx].front}</h3>
                    <p className="mt-8 text-xs text-[#8B7E66] italic">Tap to reveal explanation</p>
                  </div>
                  {/* Back */}
                  <div 
                    className="absolute inset-0 bg-[#FDFCF8] border border-[#8B7E66] rounded-[2.5rem] shadow-sm p-10 flex flex-col items-center justify-center text-center backface-hidden"
                    style={{ transform: 'rotateY(180deg)' }}
                  >
                    <p className="text-[10px] uppercase tracking-widest text-[#8B7E66] font-bold mb-4">Interpretation</p>
                    <p className="text-lg font-medium text-[#4A443D] leading-relaxed mb-6">{flashcards[cardIdx].back}</p>
                    <div className="flex items-center gap-2 text-xs font-bold text-[#8B7E66] uppercase tracking-widest bg-[#F5F1E6] px-4 py-2 rounded-full">
                      <BookOpen className="w-3 h-3" /> {flashcards[cardIdx].scripture}
                    </div>
                  </div>
                </motion.div>
              </div>

              <div className="flex justify-between items-center px-4">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setCardIdx(c => (c > 0 ? c - 1 : flashcards.length - 1));
                    setIsFlipped(false);
                  }}
                  className="p-4 bg-white border border-[#EAE1D3] rounded-full hover:bg-[#F5F1E6] transition-colors"
                >
                  <ChevronRight className="w-6 h-6 rotate-180 text-[#8B7E66]" />
                </button>
                <div className="text-xs font-bold text-[#A89D88] uppercase tracking-widest">
                  {cardIdx + 1} / {flashcards.length}
                </div>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setCardIdx(c => (c < flashcards.length - 1 ? c + 1 : 0));
                    setIsFlipped(false);
                  }}
                  className="p-4 bg-white border border-[#EAE1D3] rounded-full hover:bg-[#F5F1E6] transition-colors"
                >
                  <ChevronRight className="w-6 h-6 text-[#8B7E66]" />
                </button>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </main>

      {/* Accessibility Controls */}
      <div className="fixed bottom-24 right-4 z-50 flex flex-col gap-2">
        <button 
          onClick={startListening}
          className={`p-3 rounded-full shadow-lg transition-all ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-white text-[#8B7E66] border border-[#EAE1D3] hover:bg-[#F5F1E6]'}`}
          title="Voice Control"
        >
          {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>
        <button 
          onClick={() => {
            if (status === 'playing') {
              const q = questions[currentIdx];
              speak(`${q.question}. Option A. ${q.options[0]}. Option B. ${q.options[1]}. Option C. ${q.options[2]}. Option D. ${q.options[3]}.`);
            } else if (status === 'study') {
              speak(`${flashcards[cardIdx].front}. Interpretation: ${flashcards[cardIdx].back}`);
            }
          }}
          className={`p-3 rounded-full shadow-lg transition-all ${isSpeaking ? 'bg-[#8B7E66] text-white animate-pulse' : 'bg-white text-[#8B7E66] border border-[#EAE1D3] hover:bg-[#F5F1E6]'}`}
          title="Read Aloud"
        >
          <Speaker className="w-5 h-5" />
        </button>
      </div>

      {/* Biblical Scholar Chat Overlay */}
      <AnimatePresence>
        {isScholarOpen && (
          <motion.div key="scholar-root" className="fixed inset-0 z-[80]">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              key="scholar-overlay"
              onClick={() => setIsScholarOpen(false)}
              className="fixed inset-0 bg-[#2D2926]/20 backdrop-blur-[2px]"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              key="scholar-drawer"
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl flex flex-col"
            >
              <div className="p-6 border-b border-[#EAE1D3] flex justify-between items-center bg-[#FDFCF8]">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-[#F5F1E6] rounded-xl">
                    <User className="w-5 h-5 text-[#8B7E66]" />
                  </div>
                  <div>
                    <h3 className="font-serif text-[#4A443D] leading-tight">Biblical Scholar</h3>
                    <p className="text-[10px] uppercase tracking-widest text-[#8B7E66] font-bold">Theological Discussion</p>
                  </div>
                </div>
                <button onClick={() => setIsScholarOpen(false)} className="p-2 hover:bg-[#F5F1E6] rounded-full transition-colors">
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#FAF8F4]/50">
                {scholarMessages.map((msg, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[85%] p-4 rounded-2xl text-sm ${
                      msg.role === 'user' 
                        ? 'bg-[#8B7E66] text-white rounded-tr-none' 
                        : 'bg-white border border-[#EAE1D3] text-[#4A443D] rounded-tl-none shadow-sm shadow-[#8B7E66]/5'
                    }`}>
                      <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                    </div>
                  </motion.div>
                ))}
                {isScholarLoading && (
                  <div key="scholar-loading" className="flex justify-start">
                    <div className="bg-white border border-[#EAE1D3] p-4 rounded-2xl rounded-tl-none flex gap-2">
                      <div key="dot-1" className="w-1.5 h-1.5 bg-[#8B7E66] rounded-full animate-bounce" />
                      <div key="dot-2" className="w-1.5 h-1.5 bg-[#8B7E66] rounded-full animate-bounce [animation-delay:0.2s]" />
                      <div key="dot-3" className="w-1.5 h-1.5 bg-[#8B7E66] rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                )}
                <div key="scholar-bottom-anchor" id="scholar-bottom" />
              </div>

              <form onSubmit={handleScholarChat} className="p-6 border-t border-[#EAE1D3] bg-white">
                <div className="relative">
                  <input 
                    type="text"
                    value={scholarInput}
                    onChange={(e) => setScholarInput(e.target.value)}
                    placeholder="Ask a question..."
                    className="w-full pl-4 pr-12 py-4 bg-[#F5F1E6] border-none rounded-2xl text-sm focus:ring-2 focus:ring-[#8B7E66] outline-none"
                  />
                  <button 
                    type="submit"
                    disabled={!scholarInput.trim() || isScholarLoading}
                    className="absolute right-2 top-2 p-2 bg-[#8B7E66] text-white rounded-xl hover:bg-[#706552] transition-colors disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-[10px] text-gray-400 text-center mt-3">Insights provided by AI • Please verify with Scripture</p>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Branding */}
      <footer className="w-full py-8 px-6 mt-auto border-t border-[#EAE1D3] bg-[#FDFCF8]">
        <div className="max-w-2xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div className="space-y-1">
            {view === 'quiz' ? (
              <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#8B7E66]">Sola Scriptura • Level {level}</p>
            ) : (
              <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#8B7E66]">Sola Scriptura</p>
            )}
            <p className="text-[10px] text-[#A89D88]">
              Scripture: World English Bible (WEB) – Public Domain
            </p>
          </div>
          <div className="flex flex-col items-center md:items-end gap-1">
            <p className="text-[10px] text-[#A89D88]">
              © {new Date().getFullYear()} • Bible data: <a href="https://api.bible" target="_blank" rel="noreferrer" className="underline hover:text-[#8B7E66]">API.Bible</a>
            </p>
            <button 
              onClick={() => setIsLegalOpen(true)}
              className="text-[10px] font-bold text-[#8B7E66] hover:underline"
            >
              Legal & Attribution
            </button>
          </div>
        </div>
      </footer>

      {/* Legal & Attribution Modal */}
      <AnimatePresence>
        {isLegalOpen && (
          <motion.div 
            key="legal-root"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#2D2926]/60 backdrop-blur-md"
          >
            <motion.div 
              key="legal-content"
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="w-full max-w-lg bg-white rounded-[2rem] shadow-2xl p-8 overflow-y-auto max-h-[80vh]"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="flex items-center gap-2 text-xl font-serif text-[#4A443D]">
                  <Scale className="w-5 h-5 text-[#8B7E66]" /> Legal & Attribution
                </h2>
                <button onClick={() => setIsLegalOpen(false)} className="p-1 hover:bg-[#F5F1E6] rounded-full transition-colors">
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <div className="space-y-6 text-xs text-[#6B6158] leading-relaxed">
                <div>
                  <h4 className="font-bold text-[#4A443D] uppercase tracking-widest mb-2">World English Bible (WEB)</h4>
                  <p>
                    The World English Bible is in the Public Domain. It is not copyrighted. Permission is granted to copy it freely. 
                    However, we acknowledge its use as our primary source of scriptural wisdom.
                  </p>
                  <p className="mt-2 italic">
                    "Scripture taken from the World English Bible (WEB), a public domain translation."
                  </p>
                </div>

                <div>
                  <h4 className="font-bold text-[#4A443D] uppercase tracking-widest mb-2">Bible API Attribution</h4>
                  <p>
                    Bible API provided by <a href="https://api.bible" target="_blank" rel="noreferrer" className="underline">API.Bible</a>. 
                    Biblical data used with permission. This application fetches scripture passages in real-time to enhance the educational experience.
                  </p>
                </div>

                <div>
                  <h4 className="font-bold text-[#4A443D] uppercase tracking-widest mb-2">AI-Generated Content</h4>
                  <p>
                    Quiz questions, hints, and explanations are generated using DeepSeek AI model. 
                    While we strive for scriptural accuracy, always refer to your own printed scriptures for final study.
                  </p>
                </div>

                <button 
                  onClick={() => setIsLegalOpen(false)}
                  className="w-full py-4 mt-4 bg-[#F5F1E6] text-[#8B7E66] rounded-xl font-bold uppercase tracking-widest hover:bg-[#EAE1D3] transition-colors"
                >
                  Understood
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
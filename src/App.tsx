import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence } from 'motion/react';

// Types
import { ScholarMessage, Bookmark, ReadingHistoryItem, SearchHistoryItem, Verse } from './types/index';

// Constants
import { CORRECT_SOUND, WRONG_SOUND, LEVEL_COMPLETE_SOUND, BG_MUSIC } from './constants';

// Hooks
import { useAudio } from './hooks/useAudio';
import { useGameState } from './hooks/useGameState';
import { useBibleData } from './hooks/useBibleData';

// Components
import { SettingsBar } from './components/ui/SettingsBar';
import { ScholarChat } from './components/ui/ScholarChat';
import { JourneyConsole } from './components/ui/JourneyConsole';
import { LegalAttribution } from './components/ui/LegalAttribution';
import { LoadingScreen } from './components/ui/LoadingScreen';
import { HubView } from './components/views/HubView';
import { ReaderView } from './components/views/ReaderView';
import { StudyView } from './components/views/StudyView';
import { QuizStart } from './components/views/quiz/QuizStart';
import { QuizPlaying } from './components/views/quiz/QuizPlaying';
import { QuizGameOver } from './components/views/quiz/QuizGameOver';
import { LevelUnlocked } from './components/views/quiz/LevelUnlocked';
import { BibleSelectionModal } from './components/modals/BibleSelectionModal';
import { SideBySideReader } from './components/reader/SideBySideReader';

// Icons for the main layout
import { Mic, MicOff, Speaker } from 'lucide-react';
import { ALL_BOOKS } from './bibleData';

export default function App() {
  const [view, setView] = useState<'hub' | 'quiz' | 'reader' | 'study'>('hub');
  const [showBibleModal, setShowBibleModal] = useState(false);
  const [status, setStatus] = useState<'start' | 'loading' | 'playing' | 'level-complete' | 'game-over' | 'daily' | 'level-unlocked' | 'study'>('start');
  const [level, setLevel] = useState(1);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [category, setCategory] = useState('All');
  const [difficulty, setDifficulty] = useState('Normal');
  const [showPassage, setShowPassage] = useState(false);
  const [isDailyChallenge, setIsDailyChallenge] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLegalOpen, setIsLegalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'help' | 'stats' | 'bookmarks' | 'achievements' | 'prayers'>('help');
  const [timeLeft, setTimeLeft] = useState(30);
  const [cardIdx, setCardIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [studyTopic, setStudyTopic] = useState('Wisdom');
  const [isScholarOpen, setIsScholarOpen] = useState(false);
  const [scholarMessages, setScholarMessages] = useState<ScholarMessage[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [scholarInput, setScholarInput] = useState('');
  const [isScholarLoading, setIsScholarLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  // Reader local state
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedVerse, setHighlightedVerse] = useState<number | null>(null);
  const [isSelectingVerse, setIsSelectingVerse] = useState(false);
  const [isSelectingBook, setIsSelectingBook] = useState(false);

  // Side-by-side state
  const [isSideBySideOpen, setIsSideBySideOpen] = useState(false);
  const [leftTranslation, setLeftTranslation] = useState<string>('web');
  const [rightTranslation, setRightTranslation] = useState<string>('kjv');
  const [leftChapterVerses, setLeftChapterVerses] = useState<Verse[]>([]);
  const [rightChapterVerses, setRightChapterVerses] = useState<Verse[]>([]);
  const [leftBook, setLeftBook] = useState<string>('');
  const [rightBook, setRightBook] = useState<string>('');
  const [leftChapter, setLeftChapter] = useState<number>(1);
  const [rightChapter, setRightChapter] = useState<number>(1);

  // Available translations for the side-by-side reader
  const availableTranslations = [
    { id: 'kjv', name: 'King James Version' },
    { id: 'web', name: 'World English Bible' },
    { id: 'ewe', name: 'Ewe Bible' }
  ];

  // --- CUSTOM HOOKS ---
  const { isMuted, setIsMuted, isMusicMuted, setIsMusicMuted, volume, setVolume, audioRef, playSound } = useAudio();
  const { 
    highScores, bookmarks, stats, achievements, theme, setTheme, 
    isTimedMode, setIsTimedMode, prayers, setPrayers, scholarHistory, setScholarHistory, 
    searchHistory, addToSearchHistory, readingHistory, addToReadingHistory,
    saveStats, toggleBookmark, saveHighScore, updateDailyStreak, isLocalMode, setIsLocalMode,
    selectedBible, setSelectedBible
  } = useGameState();

  useEffect(() => {
    document.documentElement.className = theme;
  }, [theme]);
  
  const { 
    questions, setQuestions, flashcards, setFlashcards, readerVerses, setReaderVerses,
    readerBook, setReaderBook, readerChapter, setReaderChapter,
    searchResults, setSearchResults, passageText, setPassageText, passageLoading, 
    error, setError, quotaExceeded, setQuotaExceeded, fetchPassage, fetchQuestions, 
    fetchChapter, fetchFlashcards, fetchDailyChallenge, fetchPopularQuestions, handleBibleSearch
  } = useBibleData(isLocalMode, selectedBible);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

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
      handleAnswer(-1);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [status, timeLeft, isTimedMode, selectedIdx]);

  // Helper function to get total chapters for a book
  const getTotalChapters = (bookName: string): number => {
    const book = ALL_BOOKS.find(b => b.name === bookName);
    return book?.chapters || 0;
  };

  // FIXED: Load both translations using returned verses
  const loadBothTranslations = async (book: string, chapter: number) => {
    // Load left translation and get verses directly
    const leftVersesData = await fetchChapter(
      book,
      chapter,
      leftTranslation as 'kjv' | 'web' | 'ewe'
    );
    setLeftChapterVerses(leftVersesData || []);
    
    // Load right translation and get verses directly
    const rightVersesData = await fetchChapter(
      book,
      chapter,
      rightTranslation as 'kjv' | 'web' | 'ewe'
    );
    setRightChapterVerses(rightVersesData || []);
    
    setLeftBook(book);
    setRightBook(book);
    setLeftChapter(chapter);
    setRightChapter(chapter);
  };

  // FIXED: Swap translations with proper verse loading
  const handleSwapTranslations = async () => {
    const newLeftTranslation = rightTranslation;
    const newRightTranslation = leftTranslation;

    // Update the translation states
    setLeftTranslation(newLeftTranslation);
    setRightTranslation(newRightTranslation);

    // Load left side with new translation (was right)
    const leftVersesData = await fetchChapter(
      leftBook,
      leftChapter,
      newLeftTranslation as 'kjv' | 'web' | 'ewe'
    );
    setLeftChapterVerses(leftVersesData || []);

    // Load right side with new translation (was left)
    const rightVersesData = await fetchChapter(
      rightBook,
      rightChapter,
      newRightTranslation as 'kjv' | 'web' | 'ewe'
    );
    setRightChapterVerses(rightVersesData || []);
  };

  // FIXED: Book change with proper verse loading
  const handleBookChange = async (side: 'left' | 'right', book: string, chapter: number) => {
    if (side === 'left') {
      // Load left side with its current translation
      const leftVersesData = await fetchChapter(
        book,
        chapter,
        leftTranslation as 'kjv' | 'web' | 'ewe'
      );
      setLeftBook(book);
      setLeftChapter(chapter);
      setLeftChapterVerses(leftVersesData || []);
      
      // Sync right side to same book/chapter with its translation
      const rightVersesData = await fetchChapter(
        book,
        chapter,
        rightTranslation as 'kjv' | 'web' | 'ewe'
      );
      setRightBook(book);
      setRightChapter(chapter);
      setRightChapterVerses(rightVersesData || []);
    } else {
      // Load right side with its current translation
      const rightVersesData = await fetchChapter(
        book,
        chapter,
        rightTranslation as 'kjv' | 'web' | 'ewe'
      );
      setRightBook(book);
      setRightChapter(chapter);
      setRightChapterVerses(rightVersesData || []);
      
      // Sync left side to same book/chapter with its translation
      const leftVersesData = await fetchChapter(
        book,
        chapter,
        leftTranslation as 'kjv' | 'web' | 'ewe'
      );
      setLeftBook(book);
      setLeftChapter(chapter);
      setLeftChapterVerses(leftVersesData || []);
    }
  };

  // FIXED: Chapter change with proper verse loading
  const handleChapterChange = async (side: 'left' | 'right', chapter: number) => {
    if (side === 'left') {
      const book = leftBook;
      // Load left side with its current translation
      const leftVersesData = await fetchChapter(
        book,
        chapter,
        leftTranslation as 'kjv' | 'web' | 'ewe'
      );
      setLeftChapter(chapter);
      setLeftChapterVerses(leftVersesData || []);
      
      // Sync right side to same chapter with its translation
      const rightVersesData = await fetchChapter(
        rightBook,
        chapter,
        rightTranslation as 'kjv' | 'web' | 'ewe'
      );
      setRightChapter(chapter);
      setRightChapterVerses(rightVersesData || []);
    } else {
      const book = rightBook;
      // Load right side with its current translation
      const rightVersesData = await fetchChapter(
        book,
        chapter,
        rightTranslation as 'kjv' | 'web' | 'ewe'
      );
      setRightChapter(chapter);
      setRightChapterVerses(rightVersesData || []);
      
      // Sync left side to same chapter with its translation
      const leftVersesData = await fetchChapter(
        leftBook,
        chapter,
        leftTranslation as 'kjv' | 'web' | 'ewe'
      );
      setLeftChapter(chapter);
      setLeftChapterVerses(leftVersesData || []);
    }
  };

  // FIXED: Translation change with proper verse loading
  const handleTranslationChange = async (side: 'left' | 'right', translation: string) => {
    if (side === 'left') {
      setLeftTranslation(translation);
      const versesData = await fetchChapter(
        leftBook,
        leftChapter,
        translation as 'kjv' | 'web' | 'ewe'
      );
      setLeftChapterVerses(versesData || []);
    } else {
      setRightTranslation(translation);
      const versesData = await fetchChapter(
        rightBook,
        rightChapter,
        translation as 'kjv' | 'web' | 'ewe'
      );
      setRightChapterVerses(versesData || []);
    }
  };

  const handleStart = async () => {
    setStatus('loading');
    try {
      await fetchQuestions(level, category, difficulty);
      setCurrentIdx(0);
      setScore(0);
      setSelectedIdx(null);
      setShowHint(false);
      setShowPassage(false);
      setTimeLeft(30);
      setView('quiz');
      setStatus('playing');
    } catch (e) {
      console.error("Failed to start quiz:", e);
      setStatus('start');
    }
  };

  const handleDaily = async () => {
    setIsDailyChallenge(true);
    setStatus('loading');
    try {
      await fetchDailyChallenge();
      setCurrentIdx(0);
      setScore(0);
      setSelectedIdx(null);
      setShowHint(false);
      setShowPassage(false);
      setTimeLeft(30);
      setView('quiz');
      setStatus('playing');
    } catch (e) {
      console.error("Failed to fetch daily challenge:", e);
      setStatus('start');
    }
  };

  const handlePopular = async (topic?: string) => {
    setStatus('loading');
    try {
      await fetchPopularQuestions(topic);
      setCurrentIdx(0);
      setScore(0);
      setSelectedIdx(null);
      setShowHint(false);
      setShowPassage(false);
      setTimeLeft(30);
      setView('quiz');
      setStatus('playing');
    } catch (e) {
      console.error("Failed to fetch popular questions:", e);
      setStatus('start');
    }
  };

  const handleChapterQuiz = async (book: string, chapter: number) => {
    setStatus('loading');
    await fetchQuestions(3, `Book of ${book}`, 'Contextual');
    setCurrentIdx(0);
    setScore(0);
    setSelectedIdx(null);
    setShowHint(false);
    setShowPassage(false);
    setTimeLeft(45);
    setView('quiz');
    setStatus('playing');
  };

  const handleStudyMode = async (topic: string) => {
    setStatus('loading');
    try {
      await fetchFlashcards(topic);
      setCardIdx(0);
      setIsFlipped(false);
      setStudyTopic(topic);
      setView('study');
      setStatus('study');
    } catch (e) {
      console.error("Failed to fetch flashcards:", e);
      setStatus('study');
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

    saveStats(correct, category, isDailyChallenge, score + (correct ? 1 : 0), difficulty);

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
      if (isDailyChallenge) {
        if (score >= 1) updateDailyStreak();
        setStatus('start');
        setIsDailyChallenge(false);
      } else {
        if (score >= questions.length * 0.7) {
          playSound(LEVEL_COMPLETE_SOUND);
          saveHighScore(level, score);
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
      setStatus('start');
    } else {
      setStatus('start');
      setLevel(1);
    }
  };

  const shareScore = () => {
    const text = `I reached Level ${level} on Bible Quiz Quest!`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const onBibleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      addToSearchHistory(searchQuery);
      await handleBibleSearch(searchQuery);
    }
  };

  const handleFetchChapter = async (book: string, chapter: number, translationOverride?: 'kjv' | 'web' | 'ewe') => {
    addToReadingHistory(book, chapter);
    const verses = await fetchChapter(book, chapter, translationOverride);
    return verses;
  };

  const handleScholarChat = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!scholarInput.trim() || isScholarLoading) return;

    const userMsg = scholarInput;
    setScholarInput('');
    const newMsgs: ScholarMessage[] = [...scholarMessages, { role: 'user', content: userMsg }];
    setScholarMessages(newMsgs);
    setIsScholarLoading(true);

    let chatId = activeChatId;
    if (!chatId) {
      chatId = Date.now().toString();
      setActiveChatId(chatId);
    }

    try {
      const q = questions[currentIdx] || { question: "General Theology", options: [], answerIndex: 0, explanation: "", reference: "" };
      const context = q.question ? `Question: ${q.question}. Correct Answer: ${q.options?.[q.answerIndex]}. Explanation: ${q.explanation}. Reference: ${q.reference}.` : "General inquiry about the Bible.";
      
      const res = await fetch('/api/scholar/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          messages: newMsgs.map(m => ({ role: m.role === 'scholar' ? 'model' : 'user', content: m.content })),
          context 
        }),
      });
      const data = await res.json();
      const finalMsgs: ScholarMessage[] = [...newMsgs, { role: 'scholar', content: data.text || "I apologize, my library is being reorganized." }];
      setScholarMessages(finalMsgs);

      const newHistory = [...scholarHistory];
      const chatIdx = newHistory.findIndex(h => h.id === chatId);
      if (chatIdx > -1) {
        newHistory[chatIdx] = { ...newHistory[chatIdx], messages: finalMsgs, timestamp: new Date().toISOString() };
      } else {
        newHistory.unshift({
          id: chatId,
          title: userMsg.slice(0, 30) + (userMsg.length > 30 ? '...' : ''),
          messages: finalMsgs,
          timestamp: new Date().toISOString()
        });
      }
      setScholarHistory(newHistory.slice(0, 20));
    } catch (err) {
      setScholarMessages([...newMsgs, { role: 'scholar', content: "The Scholar is currently deep in study. Please try again soon." }]);
    } finally {
      setIsScholarLoading(false);
    }
  };

  const speak = (text: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
  };

  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.start();
    setIsListening(true);
    
    recognition.onresult = (event: any) => {
      const command = event.results[0][0].transcript.toLowerCase();
      setIsListening(false);
      if (status === 'playing') {
        if (command.includes('option a')) handleAnswer(0);
        else if (command.includes('option b')) handleAnswer(1);
        else if (command.includes('option c')) handleAnswer(2);
        else if (command.includes('option d')) handleAnswer(3);
      }
    };
    recognition.onend = () => setIsListening(false);
  };

  const handleOpenSideBySide = async () => {
    if (readerBook && readerChapter) {
      await loadBothTranslations(readerBook, readerChapter);
      setIsSideBySideOpen(true);
    }
  };

  const handleCloseSideBySide = () => {
    setIsSideBySideOpen(false);
    setLeftChapterVerses([]);
    setRightChapterVerses([]);
  };

  const handleVerseSelect = (side: 'left' | 'right', verse: number) => {
    console.log(`Selected verse ${verse} on ${side} side`);
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-500 overflow-x-hidden ${
      theme === 'light' ? 'bg-[#FAF8F4] text-[#4A443D]' : 
      theme === 'silver' ? 'bg-slate-50 text-slate-800' : 
      'bg-[#121212] text-[#E0E0E0]'
    }`}>
      <audio ref={audioRef} src={BG_MUSIC} loop />

      <SettingsBar
        setIsMenuOpen={setIsMenuOpen} theme={theme} setTheme={setTheme}
        isTimedMode={isTimedMode} setIsTimedMode={setIsTimedMode}
        isMusicMuted={isMusicMuted} setIsMusicMuted={setIsMusicMuted}
        volume={volume} setVolume={setVolume} isMuted={isMuted} setIsMuted={setIsMuted}
      />

      <main className={`max-w-2xl mx-auto px-6 pb-12 flex flex-col min-h-screen ${
        view === 'reader' ? 'justify-start pt-0' : 'justify-center pt-24'
      }`}>
        <AnimatePresence mode="wait">
          {status === 'loading' && <LoadingScreen key="loading" />}
          
          {view === 'hub' && status !== 'loading' && (
             <HubView 
                setView={setView} setStatus={setStatus} handleDaily={handleDaily} 
                setIsMenuOpen={setIsMenuOpen}
                fetchPopularQuestions={handlePopular}
                error={error} setError={setError} 
                isLocalMode={isLocalMode} setIsLocalMode={setIsLocalMode} 
                quotaExceeded={quotaExceeded} setQuotaExceeded={setQuotaExceeded}
                hasFlashcards={flashcards.length > 0} fetchFlashcards={handleStudyMode}
                theme={theme}
                setShowBibleModal={setShowBibleModal}
                selectedBible={selectedBible}
             />
          )}

          {view === 'reader' && status !== 'loading' && (
            <ReaderView 
               readerBook={readerBook} readerChapter={readerChapter} readerVerses={readerVerses} 
               highlightedVerse={highlightedVerse} searchQuery={searchQuery} setSearchQuery={setSearchQuery}
               searchResults={searchResults} isSearching={false} passageLoading={passageLoading}
               error={error} setError={setError}
               isSelectingVerse={isSelectingVerse} setIsSelectingVerse={setIsSelectingVerse}
               isSelectingBook={isSelectingBook} setIsSelectingBook={setIsSelectingBook}
               handleBibleSearch={onBibleSearch} fetchChapter={handleFetchChapter}
               fetchChapterQuestions={handleChapterQuiz}
               toggleBookmark={toggleBookmark} bookmarks={bookmarks} setHighlightedVerse={setHighlightedVerse}
               setView={setView} setReaderBook={setReaderBook} setReaderChapter={setReaderChapter}
               setSearchResults={setSearchResults}
               searchHistory={searchHistory} readingHistory={readingHistory}
               theme={theme}
               selectedBible={selectedBible}
               onBibleSelectionClick={() => setShowBibleModal(true)}
               onOpenSideBySide={handleOpenSideBySide}
            />
          )}

          {view === 'study' && status !== 'loading' && (
            <StudyView 
              setView={setView} setStatus={setStatus} flashcards={flashcards} cardIdx={cardIdx}
              setCardIdx={setCardIdx} isFlipped={isFlipped} setIsFlipped={setIsFlipped}
              studyTopic={studyTopic} setStudyTopic={setStudyTopic} fetchFlashcards={handleStudyMode}
              theme={theme}
            />
          )}

          {view === 'quiz' && status !== 'loading' && (
            <>
              {status === 'start' && (
                <QuizStart 
                  level={level} category={category} setCategory={setCategory} 
                  difficulty={difficulty} setDifficulty={setDifficulty}
                  handleStart={handleStart} handleDaily={handleDaily} 
                  setView={setView} error={error} setError={setError}
                  quotaExceeded={quotaExceeded} setIsLocalMode={setIsLocalMode}
                  highScores={highScores}
                  theme={theme}
                />
              )}
              
              {status === 'playing' && (
                <QuizPlaying 
                  questions={questions} currentIdx={currentIdx} selectedIdx={selectedIdx}
                  score={score} timeLeft={timeLeft} isTimedMode={isTimedMode}
                  showHint={showHint} setShowHint={setShowHint} showPassage={showPassage}
                  setShowPassage={setShowPassage} passageText={passageText}
                  passageLoading={passageLoading} bookmarks={bookmarks}
                  toggleBookmark={toggleBookmark} handleAnswer={handleAnswer}
                  handleNext={handleNext} setIsScholarOpen={setIsScholarOpen}
                  setScholarMessages={setScholarMessages} setView={setView} setStatus={setStatus}
                  theme={theme}
                />
              )}

              {status === 'game-over' && (
                <QuizGameOver 
                   score={score} total={questions.length} level={level}
                   fetchQuestions={() => handleStart()} setView={setView} setStatus={setStatus}
                   theme={theme}
                />
              )}

              {status === 'level-unlocked' && (
                <LevelUnlocked 
                  level={level} handleNextLevel={handleNextLevel} setView={setView}
                  setStatus={setStatus} setLevel={setLevel} shareScore={shareScore} copied={copied}
                  theme={theme}
                />
              )}
            </>
          )}
        </AnimatePresence>
      </main>

      {/* Side by Side Reader Modal */}
      <AnimatePresence>
        {isSideBySideOpen && (
          <SideBySideReader
            leftVerses={leftChapterVerses}
            rightVerses={rightChapterVerses}
            leftTranslation={leftTranslation}
            rightTranslation={rightTranslation}
            leftBook={leftBook}
            rightBook={rightBook}
            leftChapter={leftChapter}
            rightChapter={rightChapter}
            onClose={handleCloseSideBySide}
            onSwap={handleSwapTranslations}
            onTranslationChange={handleTranslationChange}
            onBookChange={handleBookChange}
            onChapterChange={handleChapterChange}
            onVerseSelect={handleVerseSelect}
            theme={theme}
            availableTranslations={availableTranslations}
            totalChapters={getTotalChapters}
          />
        )}
      </AnimatePresence>

      {/* Persistence and accessibility UI */}
      <div className="fixed bottom-24 right-4 z-50 flex flex-col gap-2">
        <button onClick={startListening} className={`p-3 rounded-full shadow-lg transition-all ${isListening ? 'bg-red-500 text-white' : 'bg-white text-[#8B7E66]'}`}>
          {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>
        <button onClick={() => speak(status === 'playing' ? questions[currentIdx].question : "")} className="p-3 rounded-full shadow-lg transition-all bg-white text-[#8B7E66]">
          <Speaker className="w-5 h-5" />
        </button>
      </div>

      <ScholarChat 
        isScholarOpen={isScholarOpen} setIsScholarOpen={setIsScholarOpen}
        scholarMessages={scholarMessages} scholarInput={scholarInput}
        setScholarInput={setScholarInput} isScholarLoading={isScholarLoading}
        handleScholarChat={handleScholarChat}
        history={scholarHistory}
        onSelectSession={(session) => {
          setScholarMessages(session.messages);
          setActiveChatId(session.id);
        }}
        onNewChat={() => {
          setScholarMessages([]);
          setActiveChatId(null);
        }}
        theme={theme}
      />

      <JourneyConsole 
        isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen} activeTab={activeTab}
        setActiveTab={setActiveTab} stats={stats} bookmarks={bookmarks}
        achievements={achievements} prayers={prayers} setPrayers={setPrayers}
        toggleBookmark={toggleBookmark} onBookmarkClick={(b) => {
            const match = b.ref.match(/^(.+)\s+(\d+):(\d+)$/);
            if (match) {
                const [_, book, ch, v] = match;
                setView('reader');
                setIsSelectingVerse(false);
                setIsSelectingBook(false);
                handleFetchChapter(book, parseInt(ch));
                setHighlightedVerse(parseInt(v));
                setIsMenuOpen(false);
            }
        }}
        theme={theme}
      />

      <BibleSelectionModal
        isOpen={showBibleModal}
        onClose={() => setShowBibleModal(false)}
        onSelect={(version) => {
          setSelectedBible(version);
          setView('reader');
          if (readerBook && readerChapter) {
            handleFetchChapter(readerBook, readerChapter, version);
          } else {
            handleFetchChapter('John', 3, version);
          }
        }}
        theme={theme}
      />

      <LegalAttribution isLegalOpen={isLegalOpen} setIsLegalOpen={setIsLegalOpen} />

      <footer className={`w-full py-8 px-6 mt-auto border-t transition-colors duration-500 ${
        theme === 'dark' ? 'bg-[#0a0a0a] border-gray-800' : 
        theme === 'silver' ? 'bg-slate-100 border-slate-200' : 
        'bg-[#FDFCF8] border-[#EAE1D3]'
      }`}>
        <div className="max-w-2xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <p className={`text-[10px] ${theme === 'dark' ? 'text-gray-500' : 'text-[#A89D88]'}`}>© {new Date().getFullYear()} • Bible data: <a href="https://api.bible" target="_blank" rel="noreferrer" className="underline">API.Bible</a></p>
          <button onClick={() => setIsLegalOpen(true)} className={`text-[10px] font-bold hover:underline ${
            theme === 'dark' ? 'text-blue-400' : 'text-[#8B7E66]'
          }`}>Legal & Attribution</button>
        </div>
      </footer>
    </div>
  );
}
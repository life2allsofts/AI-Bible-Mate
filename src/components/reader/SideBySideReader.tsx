import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LayoutGrid, X, BookOpen, ChevronDown, ChevronLeft, ChevronRight, Hash } from 'lucide-react';
import { ALL_BOOKS } from '../../bibleData';

interface SideBySideReaderProps {
  leftVerses: { number: number; text: string }[];
  rightVerses: { number: number; text: string }[];
  leftTranslation: string;
  rightTranslation: string;
  leftBook: string;
  rightBook: string;
  leftChapter: number;
  rightChapter: number;
  onClose: () => void;
  onSwap: () => void;
  onTranslationChange: (side: 'left' | 'right', translation: string) => void;
  onBookChange: (side: 'left' | 'right', book: string, chapter: number) => void;
  onChapterChange: (side: 'left' | 'right', chapter: number) => void;
  onVerseSelect?: (side: 'left' | 'right', verse: number) => void;
  theme: 'light' | 'silver' | 'dark';
  availableTranslations: { id: string; name: string }[];
  totalChapters: (book: string) => number;
}

export const SideBySideReader: React.FC<SideBySideReaderProps> = ({
  leftVerses,
  rightVerses,
  leftTranslation,
  rightTranslation,
  leftBook,
  rightBook,
  leftChapter,
  rightChapter,
  onClose,
  onSwap,
  onTranslationChange,
  onBookChange,
  onChapterChange,
  onVerseSelect,
  theme,
  availableTranslations,
  totalChapters
}) => {
  const isDark = theme === 'dark';
  const isSilver = theme === 'silver';
  const [showLeftMenu, setShowLeftMenu] = useState<boolean>(false);
  const [showRightMenu, setShowRightMenu] = useState<boolean>(false);
  const [showLeftBookMenu, setShowLeftBookMenu] = useState<boolean>(false);
  const [showRightBookMenu, setShowRightBookMenu] = useState<boolean>(false);
  const [showLeftChapterMenu, setShowLeftChapterMenu] = useState<boolean>(false);
  const [showRightChapterMenu, setShowRightChapterMenu] = useState<boolean>(false);
  const [showLeftVerseMenu, setShowLeftVerseMenu] = useState<boolean>(false);
  const [showRightVerseMenu, setShowRightVerseMenu] = useState<boolean>(false);
  const [isScrolling, setIsScrolling] = useState<boolean>(false);
  
  const leftScrollRef = useRef<HTMLDivElement | null>(null);
  const rightScrollRef = useRef<HTMLDivElement | null>(null);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const touchStartX = useRef<number>(0);
  const touchEndX = useRef<number>(0);

  const leftTotalChapters = totalChapters(leftBook);
  const rightTotalChapters = totalChapters(rightBook);

  // Synchronized scrolling
  const handleLeftScroll = () => {
    if (isScrolling) return;
    setIsScrolling(true);
    
    if (leftScrollRef.current && rightScrollRef.current) {
      const leftScroll = leftScrollRef.current;
      const rightScroll = rightScrollRef.current;
      const scrollPercentage = leftScroll.scrollTop / (leftScroll.scrollHeight - leftScroll.clientHeight);
      const targetScrollTop = scrollPercentage * (rightScroll.scrollHeight - rightScroll.clientHeight);
      rightScroll.scrollTop = targetScrollTop;
    }
    
    if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    scrollTimeoutRef.current = setTimeout(() => setIsScrolling(false), 100);
  };

  const handleRightScroll = () => {
    if (isScrolling) return;
    setIsScrolling(true);
    
    if (rightScrollRef.current && leftScrollRef.current) {
      const rightScroll = rightScrollRef.current;
      const leftScroll = leftScrollRef.current;
      const scrollPercentage = rightScroll.scrollTop / (rightScroll.scrollHeight - rightScroll.clientHeight);
      const targetScrollTop = scrollPercentage * (leftScroll.scrollHeight - leftScroll.clientHeight);
      leftScroll.scrollTop = targetScrollTop;
    }
    
    if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    scrollTimeoutRef.current = setTimeout(() => setIsScrolling(false), 100);
  };

  const scrollToVerse = (side: 'left' | 'right', verseNumber: number) => {
    const verseElement = document.getElementById(`verse-${side}-${verseNumber}`);
    if (verseElement) {
      verseElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleBookSelect = async (side: 'left' | 'right', book: string) => {
    if (side === 'left') {
      setShowLeftBookMenu(false);
    } else {
      setShowRightBookMenu(false);
    }
    await onBookChange(side, book, 1);
  };

  const handleChapterSelect = (side: 'left' | 'right', chapter: number) => {
    if (side === 'left') {
      setShowLeftChapterMenu(false);
    } else {
      setShowRightChapterMenu(false);
    }
    onChapterChange(side, chapter);
  };

  const handleVerseSelect = (side: 'left' | 'right', verse: number) => {
    if (side === 'left') {
      setShowLeftVerseMenu(false);
    } else {
      setShowRightVerseMenu(false);
    }
    if (onVerseSelect) {
      onVerseSelect(side, verse);
    }
    scrollToVerse(side, verse);
  };

  const handlePreviousChapter = (side: 'left' | 'right') => {
    const currentChapter = side === 'left' ? leftChapter : rightChapter;
    if (currentChapter > 1) {
      onChapterChange(side, currentChapter - 1);
    }
  };

  const handleNextChapter = (side: 'left' | 'right') => {
    const currentChapter = side === 'left' ? leftChapter : rightChapter;
    const maxChapters = side === 'left' ? leftTotalChapters : rightTotalChapters;
    if (currentChapter < maxChapters) {
      onChapterChange(side, currentChapter + 1);
    }
  };

  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    };
  }, []);

  // Panel Header Component
  const PanelHeader = ({ 
    side, 
    book, 
    chapter, 
    verses,
    translation, 
    totalChaptersCount,
    showTranslationMenu, 
    setShowTranslationMenu,
    showBookMenu,
    setShowBookMenu,
    showChapterMenu,
    setShowChapterMenu,
    showVerseMenu,
    setShowVerseMenu,
  }: { 
    side: 'left' | 'right';
    book: string;
    chapter: number;
    verses: { number: number; text: string }[];
    translation: string;
    totalChaptersCount: number;
    showTranslationMenu: boolean;
    setShowTranslationMenu: (v: boolean) => void;
    showBookMenu: boolean;
    setShowBookMenu: (v: boolean) => void;
    showChapterMenu: boolean;
    setShowChapterMenu: (v: boolean) => void;
    showVerseMenu: boolean;
    setShowVerseMenu: (v: boolean) => void;
  }) => {
    return (
      <div className={`p-3 sm:p-4 border-b ${
        isDark ? 'border-gray-800' : isSilver ? 'border-slate-200' : 'border-[#EAE1D3]'
      }`}>
        {/* Row 1: Translation Selector & Navigation Arrows */}
        <div className="flex justify-between items-center mb-2 sm:mb-3">
          <div className="relative">
            <button
              onClick={() => setShowTranslationMenu(!showTranslationMenu)}
              className={`flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                isDark
                  ? 'bg-gray-800 hover:bg-gray-700 text-white'
                  : isSilver
                  ? 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                  : 'bg-[#F5F1E6] hover:bg-[#EAE1D3] text-[#4A443D]'
              }`}
            >
              <BookOpen className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">{availableTranslations.find(t => t.id === translation)?.name || translation.toUpperCase()}</span>
              <span className="sm:hidden">{translation.toUpperCase()}</span>
              <ChevronDown className="w-3 h-3" />
            </button>
            
            <AnimatePresence>
              {showTranslationMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={`absolute top-12 left-0 w-56 rounded-xl shadow-xl z-50 ${
                    isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-[#EAE1D3]'
                  }`}
                  style={{ backdropFilter: 'none', backgroundColor: isDark ? '#1f2937' : '#ffffff' }}
                >
                  {availableTranslations.map((trans) => (
                    <button
                      key={trans.id}
                      onClick={() => {
                        onTranslationChange(side, trans.id);
                        setShowTranslationMenu(false);
                      }}
                      className={`w-full px-4 py-2 text-left text-sm transition-colors ${
                        translation === trans.id
                          ? (isDark ? 'bg-amber-900/40 text-amber-400' : 'bg-amber-50 text-amber-600')
                          : (isDark ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-[#F5F1E6] text-[#4A443D]')
                      }`}
                    >
                      {trans.name}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => handlePreviousChapter(side)}
              disabled={chapter <= 1}
              className={`p-1 sm:p-1.5 rounded-lg transition-colors ${
                chapter <= 1
                  ? 'opacity-30 cursor-not-allowed'
                  : isDark
                  ? 'hover:bg-gray-800 text-gray-400'
                  : 'hover:bg-[#F5F1E6] text-[#8B7E66]'
              }`}
            >
              <ChevronLeft className="w-3 h-3 sm:w-4 sm:h-4" />
            </button>
            <span className={`text-xs sm:text-sm font-medium ${isDark ? 'text-gray-300' : 'text-[#4A443D]'}`}>
              {chapter}/{totalChaptersCount}
            </span>
            <button
              onClick={() => handleNextChapter(side)}
              disabled={chapter >= totalChaptersCount}
              className={`p-1 sm:p-1.5 rounded-lg transition-colors ${
                chapter >= totalChaptersCount
                  ? 'opacity-30 cursor-not-allowed'
                  : isDark
                  ? 'hover:bg-gray-800 text-gray-400'
                  : 'hover:bg-[#F5F1E6] text-[#8B7E66]'
              }`}
            >
              <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4" />
            </button>
          </div>
        </div>

        {/* Row 2: Book | Chapter | Verse Selectors */}
        <div className="flex gap-1 sm:gap-2">
          <div className="relative flex-1">
            <button
              onClick={() => setShowBookMenu(!showBookMenu)}
              className={`w-full flex items-center justify-between gap-1 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                isDark
                  ? 'bg-gray-800 hover:bg-gray-700 text-white'
                  : isSilver
                  ? 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                  : 'bg-[#F5F1E6] hover:bg-[#EAE1D3] text-[#4A443D]'
              }`}
            >
              <span className="truncate text-xs sm:text-sm">{book}</span>
              <ChevronDown className="w-3 h-3 flex-shrink-0" />
            </button>
            
            <AnimatePresence>
              {showBookMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={`absolute top-12 left-0 w-64 max-h-80 overflow-y-auto rounded-xl shadow-xl z-50 ${
                    isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-[#EAE1D3]'
                  }`}
                  style={{ backdropFilter: 'none', backgroundColor: isDark ? '#1f2937' : '#ffffff' }}
                >
                  {ALL_BOOKS.map((b) => (
                    <button
                      key={b.name}
                      onClick={() => handleBookSelect(side, b.name)}
                      className={`w-full px-4 py-2 text-left text-sm transition-colors ${
                        book === b.name
                          ? (isDark ? 'bg-amber-900/40 text-amber-400' : 'bg-amber-50 text-amber-600')
                          : (isDark ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-[#F5F1E6] text-[#4A443D]')
                      }`}
                    >
                      <div className="font-medium">{b.name}</div>
                      <div className={`text-xs ${isDark ? 'text-gray-500' : 'text-[#A89D88]'}`}>
                        {b.chapters} chapters
                      </div>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="relative">
            <button
              onClick={() => setShowChapterMenu(!showChapterMenu)}
              className={`flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                isDark
                  ? 'bg-gray-800 hover:bg-gray-700 text-white'
                  : isSilver
                  ? 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                  : 'bg-[#F5F1E6] hover:bg-[#EAE1D3] text-[#4A443D]'
              }`}
            >
              <span className="hidden sm:inline">Ch.</span>
              {chapter}
              <ChevronDown className="w-3 h-3" />
            </button>
            
            <AnimatePresence>
              {showChapterMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={`absolute top-12 right-0 w-20 sm:w-24 max-h-80 overflow-y-auto rounded-xl shadow-xl z-50 ${
                    isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-[#EAE1D3]'
                  }`}
                  style={{ backdropFilter: 'none', backgroundColor: isDark ? '#1f2937' : '#ffffff' }}
                >
                  {Array.from({ length: totalChaptersCount }, (_, i) => i + 1).map((ch) => (
                    <button
                      key={ch}
                      onClick={() => handleChapterSelect(side, ch)}
                      className={`w-full px-2 sm:px-3 py-2 text-center text-xs sm:text-sm transition-colors ${
                        chapter === ch
                          ? (isDark ? 'bg-amber-900/40 text-amber-400' : 'bg-amber-50 text-amber-600')
                          : (isDark ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-[#F5F1E6] text-[#4A443D]')
                      }`}
                    >
                      {ch}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="relative">
            <button
              onClick={() => setShowVerseMenu(!showVerseMenu)}
              className={`flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                isDark
                  ? 'bg-gray-800 hover:bg-gray-700 text-white'
                  : isSilver
                  ? 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                  : 'bg-[#F5F1E6] hover:bg-[#EAE1D3] text-[#4A443D]'
              }`}
            >
              <Hash className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Verse</span>
              <ChevronDown className="w-3 h-3" />
            </button>
            
            <AnimatePresence>
              {showVerseMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={`absolute top-12 right-0 w-20 sm:w-24 max-h-80 overflow-y-auto rounded-xl shadow-xl z-50 ${
                    isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-[#EAE1D3]'
                  }`}
                  style={{ backdropFilter: 'none', backgroundColor: isDark ? '#1f2937' : '#ffffff' }}
                >
                  {verses.map((verse) => (
                    <button
                      key={verse.number}
                      onClick={() => handleVerseSelect(side, verse.number)}
                      className={`w-full px-2 sm:px-3 py-2 text-center text-xs sm:text-sm transition-colors ${
                        isDark
                          ? 'hover:bg-gray-700 text-gray-300'
                          : 'hover:bg-[#F5F1E6] text-[#4A443D]'
                      }`}
                    >
                      {verse.number}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md overflow-y-auto"
    >
      <div className="sticky top-0 z-20 p-3 sm:p-4 flex justify-between items-center bg-black/50 backdrop-blur-sm">
        <button
          onClick={onClose}
          className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
        >
          <X className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
        </button>
        
        <button
          onClick={onSwap}
          className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-medium transition-colors flex items-center gap-2"
        >
          <LayoutGrid className="w-4 h-4" />
          <span className="hidden sm:inline">Swap Translations</span>
          <span className="sm:hidden">Swap</span>
        </button>
        
        <div className="w-8 sm:w-10" />
      </div>

      <div className="max-w-7xl mx-auto px-2 sm:px-4 py-4 sm:py-8">
        {/* Always show two panels side by side, even on mobile */}
        <div className="grid grid-cols-2 gap-1 sm:gap-8">
          {/* Left Panel */}
          <div className={`rounded-2xl overflow-hidden ${
            isDark ? 'bg-gray-900' : isSilver ? 'bg-slate-100' : 'bg-white'
          } shadow-xl flex flex-col max-h-[80vh] sm:max-h-[85vh]`}>
            <PanelHeader
              side="left"
              book={leftBook}
              chapter={leftChapter}
              verses={leftVerses}
              translation={leftTranslation}
              totalChaptersCount={leftTotalChapters}
              showTranslationMenu={showLeftMenu}
              setShowTranslationMenu={setShowLeftMenu}
              showBookMenu={showLeftBookMenu}
              setShowBookMenu={setShowLeftBookMenu}
              showChapterMenu={showLeftChapterMenu}
              setShowChapterMenu={setShowLeftChapterMenu}
              showVerseMenu={showLeftVerseMenu}
              setShowVerseMenu={setShowLeftVerseMenu}
            />
            
            <div 
              ref={leftScrollRef}
              onScroll={handleLeftScroll}
              className="flex-1 overflow-y-auto p-3 sm:p-6 space-y-3 sm:space-y-4"
            >
              {leftVerses.map((verse) => (
                <div 
                  key={verse.number} 
                  id={`verse-left-${verse.number}`}
                  className="group relative pl-6 sm:pl-8 hover:bg-opacity-20 rounded-lg transition-colors cursor-pointer"
                  onClick={() => scrollToVerse('left', verse.number)}
                >
                  <span className={`absolute left-0 text-xs sm:text-sm font-bold ${
                    isDark ? 'text-amber-500' : 'text-amber-600'
                  }`}>
                    {verse.number}
                  </span>
                  <p className={`text-sm sm:text-base leading-relaxed ${isDark ? 'text-gray-300' : 'text-[#4A443D]'}`}>
                    {verse.text}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Panel */}
          <div className={`rounded-2xl overflow-hidden ${
            isDark ? 'bg-gray-900' : isSilver ? 'bg-slate-100' : 'bg-white'
          } shadow-xl flex flex-col max-h-[80vh] sm:max-h-[85vh]`}>
            <PanelHeader
              side="right"
              book={rightBook}
              chapter={rightChapter}
              verses={rightVerses}
              translation={rightTranslation}
              totalChaptersCount={rightTotalChapters}
              showTranslationMenu={showRightMenu}
              setShowTranslationMenu={setShowRightMenu}
              showBookMenu={showRightBookMenu}
              setShowBookMenu={setShowRightBookMenu}
              showChapterMenu={showRightChapterMenu}
              setShowChapterMenu={setShowRightChapterMenu}
              showVerseMenu={showRightVerseMenu}
              setShowVerseMenu={setShowRightVerseMenu}
            />
            
            <div 
              ref={rightScrollRef}
              onScroll={handleRightScroll}
              className="flex-1 overflow-y-auto p-3 sm:p-6 space-y-3 sm:space-y-4"
            >
              {rightVerses.map((verse) => (
                <div 
                  key={verse.number}
                  id={`verse-right-${verse.number}`}
                  className="group relative pl-6 sm:pl-8 hover:bg-opacity-20 rounded-lg transition-colors cursor-pointer"
                  onClick={() => scrollToVerse('right', verse.number)}
                >
                  <span className={`absolute left-0 text-xs sm:text-sm font-bold ${
                    isDark ? 'text-amber-500' : 'text-amber-600'
                  }`}>
                    {verse.number}
                  </span>
                  <p className={`text-sm sm:text-base leading-relaxed ${isDark ? 'text-gray-300' : 'text-[#4A443D]'}`}>
                    {verse.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
import React, { useRef, useEffect } from 'react';
import { useSwipeable } from 'react-swipeable';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ChapterSwiperProps {
  currentBook: string;
  currentChapter: number;
  totalChapters: number;
  onPrevious: () => void;
  onNext: () => void;
  onChapterSelect: (chapter: number) => void;
  onBookChange: (book: string) => void;
  theme: 'light' | 'silver' | 'dark';
  children: React.ReactNode;
}

export const ChapterSwiper: React.FC<ChapterSwiperProps> = ({
  currentBook,
  currentChapter,
  totalChapters,
  onPrevious,
  onNext,
  onChapterSelect,
  onBookChange,
  theme,
  children
}) => {
  const isDark = theme === 'dark';
  const isSilver = theme === 'silver';
  const [direction, setDirection] = React.useState<'left' | 'right'>('right');
  const [showChapterMenu, setShowChapterMenu] = React.useState(false);

  const handlers = useSwipeable({
    onSwipedLeft: () => {
      if (currentChapter < totalChapters) {
        setDirection('left');
        onNext();
      }
    },
    onSwipedRight: () => {
      if (currentChapter > 1) {
        setDirection('right');
        onPrevious();
      }
    },
    trackMouse: true,
    trackTouch: true,
    preventScrollOnSwipe: true,
    delta: 50
  });

  return (
    <div className="relative">
      {/* Chapter Navigation Buttons */}
      <div className="fixed left-4 top-1/2 -translate-y-1/2 z-20">
        <button
          onClick={onPrevious}
          disabled={currentChapter <= 1}
          className={`p-3 rounded-full transition-all duration-300 ${
            currentChapter <= 1
              ? 'opacity-30 cursor-not-allowed'
              : isDark
              ? 'bg-gray-800/80 hover:bg-gray-700 text-white backdrop-blur-sm'
              : isSilver
              ? 'bg-slate-200/80 hover:bg-slate-300 text-slate-700 backdrop-blur-sm'
              : 'bg-white/80 hover:bg-[#F5F1E6] text-[#8B7E66] backdrop-blur-sm shadow-lg'
          }`}
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      </div>

      <div className="fixed right-4 top-1/2 -translate-y-1/2 z-20">
        <button
          onClick={onNext}
          disabled={currentChapter >= totalChapters}
          className={`p-3 rounded-full transition-all duration-300 ${
            currentChapter >= totalChapters
              ? 'opacity-30 cursor-not-allowed'
              : isDark
              ? 'bg-gray-800/80 hover:bg-gray-700 text-white backdrop-blur-sm'
              : isSilver
              ? 'bg-slate-200/80 hover:bg-slate-300 text-slate-700 backdrop-blur-sm'
              : 'bg-white/80 hover:bg-[#F5F1E6] text-[#8B7E66] backdrop-blur-sm shadow-lg'
          }`}
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      {/* Chapter Selector Dropdown */}
      <div className="fixed top-24 right-4 z-20">
        <button
          onClick={() => setShowChapterMenu(!showChapterMenu)}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
            isDark
              ? 'bg-gray-800/80 hover:bg-gray-700 text-white backdrop-blur-sm'
              : isSilver
              ? 'bg-slate-200/80 hover:bg-slate-300 text-slate-700 backdrop-blur-sm'
              : 'bg-white/80 hover:bg-[#F5F1E6] text-[#8B7E66] backdrop-blur-sm shadow-lg'
          }`}
        >
          Chapter {currentChapter}
        </button>
        
        <AnimatePresence>
          {showChapterMenu && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`absolute top-12 right-0 w-48 max-h-96 overflow-y-auto rounded-xl shadow-xl ${
                isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-[#EAE1D3]'
              }`}
            >
              {Array.from({ length: totalChapters }, (_, i) => i + 1).map((ch) => (
                <button
                  key={ch}
                  onClick={() => {
                    onChapterSelect(ch);
                    setShowChapterMenu(false);
                  }}
                  className={`w-full px-4 py-2 text-left text-sm transition-colors ${
                    ch === currentChapter
                      ? (isDark ? 'bg-amber-900/40 text-amber-400' : 'bg-amber-50 text-amber-600')
                      : (isDark ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-[#F5F1E6] text-[#4A443D]')
                  }`}
                >
                  Chapter {ch}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Swipeable Content */}
      <motion.div
        key={`${currentBook}-${currentChapter}`}
        initial={{ x: direction === 'right' ? -50 : 50, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: direction === 'right' ? 50 : -50, opacity: 0 }}
        transition={{ duration: 0.3 }}
        {...handlers}
      >
        {children}
      </motion.div>
    </div>
  );
};
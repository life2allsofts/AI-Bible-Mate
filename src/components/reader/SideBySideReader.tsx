import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LayoutGrid, Columns, X, BookOpen } from 'lucide-react';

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
  theme: 'light' | 'silver' | 'dark';
  availableTranslations: { id: string; name: string }[];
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
  theme,
  availableTranslations
}) => {
  const isDark = theme === 'dark';
  const isSilver = theme === 'silver';
  const [showLeftMenu, setShowLeftMenu] = useState(false);
  const [showRightMenu, setShowRightMenu] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md overflow-y-auto"
    >
      <div className="sticky top-0 z-10 p-4 flex justify-between items-center bg-black/50 backdrop-blur-sm">
        <button
          onClick={onClose}
          className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
        >
          <X className="w-6 h-6 text-white" />
        </button>
        
        <div className="flex items-center gap-4">
          <button
            onClick={onSwap}
            className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm font-medium transition-colors flex items-center gap-2"
          >
            <LayoutGrid className="w-4 h-4" />
            Swap Translations
          </button>
        </div>
        
        <div className="w-10" />
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Left Panel */}
          <div className={`rounded-2xl overflow-hidden ${
            isDark ? 'bg-gray-900' : isSilver ? 'bg-slate-100' : 'bg-white'
          } shadow-xl`}>
            <div className={`p-4 border-b ${
              isDark ? 'border-gray-800' : isSilver ? 'border-slate-200' : 'border-[#EAE1D3]'
            }`}>
              <div className="flex justify-between items-center">
                <div className="relative">
                  <button
                    onClick={() => setShowLeftMenu(!showLeftMenu)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                      isDark
                        ? 'bg-gray-800 hover:bg-gray-700 text-white'
                        : isSilver
                        ? 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                        : 'bg-[#F5F1E6] hover:bg-[#EAE1D3] text-[#4A443D]'
                    }`}
                  >
                    <BookOpen className="w-4 h-4" />
                    {availableTranslations.find(t => t.id === leftTranslation)?.name || leftTranslation.toUpperCase()}
                  </button>
                  
                  <AnimatePresence>
                    {showLeftMenu && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className={`absolute top-12 left-0 w-48 rounded-xl shadow-xl ${
                          isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-[#EAE1D3]'
                        }`}
                      >
                        {availableTranslations.map((trans) => (
                          <button
                            key={trans.id}
                            onClick={() => {
                              onTranslationChange('left', trans.id);
                              setShowLeftMenu(false);
                            }}
                            className={`w-full px-4 py-2 text-left text-sm transition-colors ${
                              leftTranslation === trans.id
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
                <span className={`text-sm ${isDark ? 'text-gray-500' : 'text-[#A89D88]'}`}>
                  {leftBook} {leftChapter}
                </span>
              </div>
            </div>
            
            <div className="p-6 space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto">
              {leftVerses.map((verse) => (
                <div key={verse.number} className="group relative pl-8">
                  <span className={`absolute left-0 text-sm font-bold ${
                    isDark ? 'text-amber-500' : 'text-amber-600'
                  }`}>
                    {verse.number}
                  </span>
                  <p className={`leading-relaxed ${isDark ? 'text-gray-300' : 'text-[#4A443D]'}`}>
                    {verse.text}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Panel */}
          <div className={`rounded-2xl overflow-hidden ${
            isDark ? 'bg-gray-900' : isSilver ? 'bg-slate-100' : 'bg-white'
          } shadow-xl`}>
            <div className={`p-4 border-b ${
              isDark ? 'border-gray-800' : isSilver ? 'border-slate-200' : 'border-[#EAE1D3]'
            }`}>
              <div className="flex justify-between items-center">
                <div className="relative">
                  <button
                    onClick={() => setShowRightMenu(!showRightMenu)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                      isDark
                        ? 'bg-gray-800 hover:bg-gray-700 text-white'
                        : isSilver
                        ? 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                        : 'bg-[#F5F1E6] hover:bg-[#EAE1D3] text-[#4A443D]'
                    }`}
                  >
                    <BookOpen className="w-4 h-4" />
                    {availableTranslations.find(t => t.id === rightTranslation)?.name || rightTranslation.toUpperCase()}
                  </button>
                  
                  <AnimatePresence>
                    {showRightMenu && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className={`absolute top-12 left-0 w-48 rounded-xl shadow-xl ${
                          isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-[#EAE1D3]'
                        }`}
                      >
                        {availableTranslations.map((trans) => (
                          <button
                            key={trans.id}
                            onClick={() => {
                              onTranslationChange('right', trans.id);
                              setShowRightMenu(false);
                            }}
                            className={`w-full px-4 py-2 text-left text-sm transition-colors ${
                              rightTranslation === trans.id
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
                <span className={`text-sm ${isDark ? 'text-gray-500' : 'text-[#A89D88]'}`}>
                  {rightBook} {rightChapter}
                </span>
              </div>
            </div>
            
            <div className="p-6 space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto">
              {rightVerses.map((verse) => (
                <div key={verse.number} className="group relative pl-8">
                  <span className={`absolute left-0 text-sm font-bold ${
                    isDark ? 'text-amber-500' : 'text-amber-600'
                  }`}>
                    {verse.number}
                  </span>
                  <p className={`leading-relaxed ${isDark ? 'text-gray-300' : 'text-[#4A443D]'}`}>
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
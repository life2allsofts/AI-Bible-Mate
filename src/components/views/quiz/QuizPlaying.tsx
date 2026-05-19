import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Lightbulb, LightbulbOff, CheckCircle2, XCircle, Info, BookOpen, ExternalLink, MessageSquare, Loader2, ChevronRight } from 'lucide-react';
import { Question, Bookmark } from '../../../types';

interface QuizPlayingProps {
  questions: Question[];
  currentIdx: number;
  selectedIdx: number | null;
  score: number;
  timeLeft: number;
  isTimedMode: boolean;
  showHint: boolean;
  setShowHint: (show: boolean) => void;
  showPassage: boolean;
  setShowPassage: (show: boolean) => void;
  passageText: string | null;
  passageLoading: boolean;
  bookmarks: Bookmark[];
  toggleBookmark: (ref: string, text: string) => void;
  handleAnswer: (idx: number) => void;
  handleNext: () => void;
  setIsScholarOpen: (open: boolean) => void;
  setScholarMessages: (msgs: any) => void;
  setView: (view: any) => void;
  setStatus: (status: any) => void;
  theme: 'light' | 'silver' | 'dark';
}

/**
 * QuizPlaying component for the active gameplay state.
 */
export const QuizPlaying: React.FC<QuizPlayingProps> = ({
  questions,
  currentIdx,
  selectedIdx,
  score,
  timeLeft,
  isTimedMode,
  showHint,
  setShowHint,
  showPassage,
  setShowPassage,
  passageText,
  passageLoading,
  bookmarks,
  toggleBookmark,
  handleAnswer,
  handleNext,
  setIsScholarOpen,
  setScholarMessages,
  setView,
  setStatus,
  theme
}) => {
  const q = questions[currentIdx];
  const isDark = theme === 'dark';
  const isSilver = theme === 'silver';

  if (!q) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center space-y-4">
        <div className={`p-4 rounded-full ${isDark ? 'bg-red-900/20' : 'bg-red-50'}`}>
          <XCircle className="w-8 h-8 text-red-500" />
        </div>
        <h3 className={`text-xl font-serif ${isDark ? 'text-white' : 'text-[#4A443D]'}`}>The scrolls are missing</h3>
        <p className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>We couldn't retrieve the questions. Please check your connection or try again.</p>
        <button 
          onClick={() => { setView('hub'); setStatus('start'); }}
          className={`px-6 py-2 rounded-full font-bold uppercase tracking-widest text-xs shadow-lg transition-colors ${
             isDark ? 'bg-gray-800 text-white hover:bg-gray-700' : 'bg-[#8B7E66] text-white hover:bg-[#706552]'
          }`}
        >
          Return to Hub
        </button>
      </div>
    );
  }

  return (
    <motion.div 
      key="playing"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-8 pb-12"
    >
      <div className="flex justify-between items-center px-2">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => { setView('hub'); setStatus('start'); }} 
            className={`p-2 rounded-full transition-colors ${
               isDark ? 'hover:bg-gray-800 text-gray-400 hover:text-white' : 'hover:bg-[#F5F1E6] text-gray-400 hover:text-[#8B7E66]'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex flex-col">
            <span className={`text-[10px] uppercase tracking-widest font-bold ${isDark ? 'text-gray-600' : 'text-[#A89D88]'}`}>Progress</span>
            <div className="flex items-center gap-2">
              <div className={`w-32 h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-gray-800' : 'bg-[#F5F1E6]'}`}>
                <div 
                  className={`h-full transition-all duration-500 ${isDark ? 'bg-amber-600' : 'bg-[#8B7E66]'}`} 
                  style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }} 
                />
              </div>
              <span className={`text-xs font-bold ${isDark ? 'text-gray-400' : 'text-[#4A443D]'}`}>{currentIdx + 1}/{questions.length}</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          {isTimedMode && (
             <div className="flex flex-col items-end">
                <span className={`text-[10px] uppercase tracking-widest font-bold ${isDark ? 'text-gray-600' : 'text-[#A89D88]'}`}>Time</span>
                <span className={`text-xl font-mono font-bold ${timeLeft <= 5 ? 'text-red-500 animate-pulse' : (isDark ? 'text-amber-500' : 'text-[#4A443D]')}`}>
                  {timeLeft}s
                </span>
             </div>
          )}
          <div className="flex flex-col items-end">
            <span className={`text-[10px] uppercase tracking-widest font-bold ${isDark ? 'text-gray-600' : 'text-[#A89D88]'}`}>Faith Score</span>
            <span className={`text-xl font-serif font-bold transition-all ${isDark ? 'text-amber-500' : 'text-[#8B7E66]'}`}>{score * 100}</span>
          </div>
        </div>
      </div>

      <div className={`border rounded-[3rem] p-10 shadow-sm space-y-8 relative overflow-hidden transition-colors ${
         isDark ? 'bg-gray-900 border-gray-800' : isSilver ? 'bg-slate-50 border-slate-300' : 'bg-white border-[#EAE1D3]'
      }`}>
        <div className={`absolute top-0 left-0 w-full h-1 ${isDark ? 'bg-amber-600/20' : isSilver ? 'bg-slate-300' : 'bg-[#8B7E66]/5'}`} />
        <div className="space-y-4">
          <div className="flex justify-between items-start gap-4">
            <h3 className={`text-2xl md:text-3xl font-serif leading-snug ${isDark ? 'text-white' : isSilver ? 'text-slate-800' : 'text-[#4A443D]'}`}>
              {q.question}
            </h3>
            <button 
              onClick={() => setShowHint(!showHint)}
              className={`p-3 rounded-2xl transition-all ${
                 showHint 
                  ? (isDark ? 'bg-amber-900/50 text-amber-400 scale-110' : isSilver ? 'bg-slate-300 text-slate-800 scale-110' : 'bg-amber-100 text-amber-600 scale-110') 
                  : (isDark ? 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white' : isSilver ? 'bg-slate-200 text-slate-600 hover:bg-slate-300' : 'bg-[#F5F1E6] text-[#8B7E66] hover:bg-[#EAE1D3]')
              }`}
            >
              {showHint ? <Lightbulb className="w-5 h-5" /> : <LightbulbOff className="w-5 h-5" />}
            </button>
          </div>

          <AnimatePresence>
            {showHint && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className={`border border-dashed p-4 rounded-xl text-xs italic ${
                  isDark ? 'bg-amber-900/10 border-amber-900/40 text-amber-200/60' : 
                  isSilver ? 'bg-slate-200/50 border-slate-400 text-slate-800' :
                  'bg-amber-50/50 border-amber-200 text-amber-800'
                }`}
              >
                Spark of Wisdom: {q.hint}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="grid gap-3">
          {q.options.map((option, i) => (
            <button
              key={i}
              onClick={() => handleAnswer(i)}
              disabled={selectedIdx !== null}
              className={`w-full p-5 text-left rounded-2xl border-2 transition-all flex items-center justify-between group ${
                selectedIdx === null 
                  ? (isDark ? 'border-gray-800 hover:border-amber-600 hover:bg-gray-800 text-gray-300' : isSilver ? 'border-slate-300 hover:border-slate-500 hover:bg-slate-100 text-slate-700' : 'border-[#EAE1D3] hover:border-[#8B7E66] hover:bg-[#FDFCF8]') 
                  : i === q.answerIndex
                    ? (isDark ? 'border-amber-600 bg-amber-900/20 text-amber-400' : isSilver ? 'border-slate-600 bg-slate-200 text-slate-800' : 'border-[#8B7E66] bg-[#F5F9F1] text-[#4A5D3D]')
                    : i === selectedIdx
                      ? 'border-red-200 bg-red-50 text-red-800'
                      : (isDark ? 'border-gray-900 opacity-20 text-gray-600' : 'border-[#EAE1D3] opacity-40')
              }`}
            >
              <span className="font-medium pr-4">{option}</span>
              {selectedIdx !== null && i === q.answerIndex && (
                <CheckCircle2 className={`w-5 h-5 shrink-0 ${isDark ? 'text-amber-500' : 'text-[#8B7E66]'}`} />
              )}
              {selectedIdx === i && i !== q.answerIndex && (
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
            <div className={`p-6 rounded-2xl border leading-relaxed ${
               isDark ? 'bg-gray-900 border-gray-800 text-gray-400' : 
               isSilver ? 'bg-slate-100 border-slate-300 text-slate-700' :
               'bg-[#F5F1E6]/50 border-[#EAE1D3] text-[#6B6158]'
            }`}>
              <p className="italic mb-4">"{q.explanation}"</p>
              
              <div className={`flex items-center justify-between pt-4 border-t ${isDark ? 'border-gray-800' : isSilver ? 'border-slate-300' : 'border-[#DCD3C1]'}`}>
                <span className={`flex items-center gap-2 text-xs font-bold uppercase tracking-widest ${isDark ? 'text-amber-500/60' : isSilver ? 'text-slate-500' : 'text-[#8B7E66]'}`}>
                  <Info className="w-3 h-3" /> {q.reference}
                </span>
                <div className="flex items-center gap-4">
                  {passageText && !passageLoading && (
                    <button 
                      onClick={() => toggleBookmark(q.reference, passageText!)}
                      className={`p-1 rounded-full transition-colors ${
                         bookmarks.find(b => b.ref === q.reference) 
                          ? (isDark ? 'text-amber-500' : isSilver ? 'text-slate-700' : 'text-[#8B7E66]') 
                          : (isDark ? 'text-gray-700 hover:text-amber-500' : isSilver ? 'text-slate-300 hover:text-slate-500' : 'text-gray-300 hover:text-[#8B7E66]')
                      }`}
                      title="Bookmark this verse"
                    >
                      <BookOpen className="w-4 h-4" />
                    </button>
                  )}
                  <button 
                    onClick={() => setShowPassage(!showPassage)}
                    className={`text-xs font-bold hover:underline flex items-center gap-1 ${isDark ? 'text-gray-500 hover:text-white' : isSilver ? 'text-slate-600' : 'text-[#4A443D]'}`}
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
                    setScholarMessages([{ 
                      role: 'scholar', 
                      content: `Peace be with you. I am here to help you explore the depths of this passage (${q.reference}). What would you like to discuss?` 
                    }]);
                  }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-colors shadow-sm ${
                     isDark ? 'bg-amber-700 text-white hover:bg-amber-600' : 
                     isSilver ? 'bg-slate-600 text-white hover:bg-slate-500' :
                     'bg-[#8B7E66] text-white hover:bg-[#706552]'
                  }`}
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
                    className={`pt-4 mt-4 border-t border-dashed text-sm max-h-48 overflow-y-auto pr-2 ${
                       isDark ? 'border-gray-800 text-gray-400' : 
                       isSilver ? 'border-slate-300 text-slate-700' :
                       'border-[#DCD3C1] text-[#4A443D]'
                    }`}
                  >
                    {passageLoading ? (
                      <Loader2 className={`w-4 h-4 animate-spin mx-auto ${isDark ? 'text-gray-600' : isSilver ? 'text-slate-400' : 'text-[#8B7E66]'}`} />
                    ) : (
                      <p className="font-serif leading-relaxed">{passageText}</p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              onClick={handleNext}
              className={`w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-colors ${
                 isDark ? 'bg-amber-700 text-white hover:bg-amber-600' : 
                 isSilver ? 'bg-slate-700 text-white hover:bg-slate-600' :
                 'bg-[#4A443D] text-white hover:bg-[#2D2926]'
              }`}
            >
              {currentIdx < questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
              <ChevronRight className="w-5 h-5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

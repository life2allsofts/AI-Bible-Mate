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
}) => {
  const q = questions[currentIdx];

  if (!q) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center space-y-4">
        <div className="p-4 bg-red-50 rounded-full">
          <XCircle className="w-8 h-8 text-red-500" />
        </div>
        <h3 className="text-xl font-serif text-[#4A443D]">The scrolls are missing</h3>
        <p className="text-sm text-gray-500">We couldn't retrieve the questions. Please check your connection or try again.</p>
        <button 
          onClick={() => { setView('hub'); setStatus('start'); }}
          className="px-6 py-2 bg-[#8B7E66] text-white rounded-full font-bold uppercase tracking-widest text-xs shadow-lg"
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
            className="p-2 hover:bg-[#F5F1E6] rounded-full transition-colors text-gray-400 hover:text-[#8B7E66]"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-widest font-bold text-[#A89D88]">Progress</span>
            <div className="flex items-center gap-2">
              <div className="w-32 h-1.5 bg-[#F5F1E6] rounded-full overflow-hidden">
                <div 
                  className="h-full bg-[#8B7E66] transition-all duration-500" 
                  style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }} 
                />
              </div>
              <span className="text-xs font-bold text-[#4A443D]">{currentIdx + 1}/{questions.length}</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          {isTimedMode && (
             <div className="flex flex-col items-end">
                <span className="text-[10px] uppercase tracking-widest font-bold text-[#A89D88]">Time</span>
                <span className={`text-xl font-mono font-bold ${timeLeft <= 5 ? 'text-red-500 animate-pulse' : 'text-[#4A443D]'}`}>
                  {timeLeft}s
                </span>
             </div>
          )}
          <div className="flex flex-col items-end">
            <span className="text-[10px] uppercase tracking-widest font-bold text-[#A89D88]">Faith Score</span>
            <span className="text-xl font-serif text-[#8B7E66] font-bold transition-all">{score * 100}</span>
          </div>
        </div>
      </div>

      <div className="bg-white border border-[#EAE1D3] rounded-[3rem] p-10 shadow-sm space-y-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-[#8B7E66]/5" />
        <div className="space-y-4">
          <div className="flex justify-between items-start gap-4">
            <h3 className="text-2xl md:text-3xl font-serif text-[#4A443D] leading-snug">
              {q.question}
            </h3>
            <button 
              onClick={() => setShowHint(!showHint)}
              className={`p-3 rounded-2xl transition-all ${showHint ? 'bg-amber-100 text-amber-600 scale-110' : 'bg-[#F5F1E6] text-[#8B7E66] hover:bg-[#EAE1D3]'}`}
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
                className="bg-amber-50/50 border border-dashed border-amber-200 p-4 rounded-xl text-amber-800 text-xs italic"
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
                  ? 'border-[#EAE1D3] hover:border-[#8B7E66] hover:bg-[#FDFCF8]' 
                  : i === q.answerIndex
                    ? 'border-[#8B7E66] bg-[#F5F9F1] text-[#4A5D3D]'
                    : i === selectedIdx
                      ? 'border-red-200 bg-red-50 text-red-800'
                      : 'border-[#EAE1D3] opacity-40'
              }`}
            >
              <span className="font-medium pr-4">{option}</span>
              {selectedIdx !== null && i === q.answerIndex && (
                <CheckCircle2 className="w-5 h-5 text-[#8B7E66] shrink-0" />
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
            <div className="p-6 bg-[#F5F1E6]/50 rounded-2xl border border-[#EAE1D3] text-[#6B6158] leading-relaxed">
              <p className="italic mb-4">"{q.explanation}"</p>
              
              <div className="flex items-center justify-between pt-4 border-t border-[#DCD3C1]">
                <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#8B7E66]">
                  <Info className="w-3 h-3" /> {q.reference}
                </span>
                <div className="flex items-center gap-4">
                  {passageText && !passageLoading && (
                    <button 
                      onClick={() => toggleBookmark(q.reference, passageText!)}
                      className={`p-1 rounded-full transition-colors ${bookmarks.find(b => b.ref === q.reference) ? 'text-[#8B7E66]' : 'text-gray-300 hover:text-[#8B7E66]'}`}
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
                    setScholarMessages([{ 
                      role: 'scholar', 
                      content: `Peace be with you. I am here to help you explore the depths of this passage (${q.reference}). What would you like to discuss?` 
                    }]);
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
  );
};

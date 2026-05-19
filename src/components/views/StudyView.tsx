import React from 'react';
import { motion } from 'motion/react';
import { X, RefreshCw, BookOpen, ChevronRight } from 'lucide-react';
import { Flashcard } from '../../types';

interface StudyViewProps {
  setView: (view: 'hub' | 'quiz' | 'reader' | 'study') => void;
  setStatus: (status: any) => void;
  flashcards: Flashcard[];
  cardIdx: number;
  setCardIdx: (idx: number | ((prev: number) => number)) => void;
  isFlipped: boolean;
  setIsFlipped: (flipped: boolean) => void;
  studyTopic: string;
  setStudyTopic: (topic: string) => void;
  fetchFlashcards: (topic: string) => void;
  theme: 'light' | 'silver' | 'dark';
}

/**
 * StudyView component for memorizing scriptures using flashcards.
 */
export const StudyView: React.FC<StudyViewProps> = ({
  setView,
  setStatus,
  flashcards,
  cardIdx,
  setCardIdx,
  isFlipped,
  setIsFlipped,
  studyTopic,
  setStudyTopic,
  fetchFlashcards,
  theme,
}) => {
  if (flashcards.length === 0) return null;

  const isDark = theme === 'dark';
  const isSilver = theme === 'silver';

  return (
    <motion.div 
      key="study"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 w-full max-w-lg mx-auto"
    >
      <div className="flex justify-between items-center px-4">
        <button onClick={() => { setView('hub'); setStatus('start'); }} className={`text-xs font-bold uppercase tracking-widest hover:underline flex items-center gap-1 ${
          isDark ? 'text-gray-400' : 'text-[#8B7E66]'
        }`}>
          <X className="w-3 h-3" /> Exit Study
        </button>
        <div className="flex gap-2">
          <input 
            type="text" 
            value={studyTopic}
            onChange={(e) => setStudyTopic(e.target.value)}
            placeholder="Topic (e.g. Wisdom)"
            className={`text-xs px-3 py-1 border rounded-full w-32 focus:outline-none ${
              isDark ? 'bg-gray-900 border-gray-800 text-white focus:ring-gray-700' : 'bg-white border-[#EAE1D3] focus:ring-[#8B7E66]'
            }`}
          />
          <button onClick={() => fetchFlashcards(studyTopic)} className={`p-1 rounded-full transition-colors ${
             isDark ? 'hover:bg-gray-800 text-gray-400' : 'hover:bg-[#F5F1E6] text-[#8B7E66]'
          }`}>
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
          <div className={`absolute inset-0 border rounded-[2.5rem] shadow-sm p-10 flex flex-col items-center justify-center text-center backface-hidden ${isFlipped ? 'invisible' : 'visible'} ${
             isDark ? 'bg-gray-900 border-gray-800' : isSilver ? 'bg-slate-50 border-slate-300' : 'bg-white border-[#EAE1D3]'
          }`}>
            <p className={`text-[10px] uppercase tracking-widest font-bold mb-4 ${isDark ? 'text-gray-600' : isSilver ? 'text-slate-400' : 'text-[#A89D88]'}`}>Front</p>
            <h3 className={`text-3xl font-serif leading-tight ${isDark ? 'text-white' : isSilver ? 'text-slate-800' : 'text-[#4A443D]'}`}>{flashcards[cardIdx].front}</h3>
            <p className={`mt-8 text-xs italic ${isDark ? 'text-gray-500' : isSilver ? 'text-slate-500' : 'text-[#8B7E66]'}`}>Tap to reveal explanation</p>
          </div>
          {/* Back */}
          <div 
            className={`absolute inset-0 border rounded-[2.5rem] shadow-sm p-10 flex flex-col items-center justify-center text-center backface-hidden ${
               isDark ? 'bg-gray-950 border-amber-900/50' : isSilver ? 'bg-slate-100 border-slate-400' : 'bg-[#FDFCF8] border-[#8B7E66]'
            }`}
            style={{ transform: 'rotateY(180deg)' }}
          >
            <p className={`text-[10px] uppercase tracking-widest font-bold mb-4 ${isDark ? 'text-amber-500/60' : isSilver ? 'text-slate-600' : 'text-[#8B7E66]'}`}>Interpretation</p>
            <p className={`text-lg font-medium leading-relaxed mb-6 ${isDark ? 'text-gray-300' : isSilver ? 'text-slate-800' : 'text-[#4A443D]'}`}>{flashcards[cardIdx].back}</p>
            <div className={`flex items-center gap-2 text-xs font-bold uppercase tracking-widest px-4 py-2 rounded-full ${
               isDark ? 'bg-gray-900 text-amber-500' : isSilver ? 'bg-slate-300 text-slate-800' : 'bg-[#F5F1E6] text-[#8B7E66]'
            }`}>
              <BookOpen className="w-3 h-3" /> {flashcards[cardIdx].scripture}
            </div>
          </div>
        </motion.div>
      </div>

      <div className="flex justify-between items-center px-4">
        <button 
          onClick={(e) => {
            e.stopPropagation();
            setCardIdx(c => (c > 0 ? (c as number)- 1 : flashcards.length - 1));
            setIsFlipped(false);
          }}
          className={`p-4 border rounded-full transition-colors ${
             isDark ? 'bg-gray-900 border-gray-800 hover:bg-gray-800 text-gray-400' : 'bg-white border-[#EAE1D3] hover:bg-[#F5F1E6] text-[#8B7E66]'
          }`}
        >
          <ChevronRight className="w-6 h-6 rotate-180" />
        </button>
        <div className={`text-xs font-bold uppercase tracking-widest ${isDark ? 'text-gray-600' : 'text-[#A89D88]'}`}>
          {cardIdx + 1} / {flashcards.length}
        </div>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            setCardIdx(c => ((c as number) < flashcards.length - 1 ? (c as number) + 1 : 0));
            setIsFlipped(false);
          }}
          className={`p-4 border rounded-full transition-colors ${
             isDark ? 'bg-gray-900 border-gray-800 hover:bg-gray-800 text-gray-400' : 'bg-white border-[#EAE1D3] hover:bg-[#F5F1E6] text-[#8B7E66]'
          }`}
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>
    </motion.div>
  );
};

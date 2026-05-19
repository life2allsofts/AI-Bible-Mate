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
}) => {
  if (flashcards.length === 0) return null;

  return (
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
            setCardIdx(c => (c > 0 ? (c as number)- 1 : flashcards.length - 1));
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
            setCardIdx(c => ((c as number) < flashcards.length - 1 ? (c as number) + 1 : 0));
            setIsFlipped(false);
          }}
          className="p-4 bg-white border border-[#EAE1D3] rounded-full hover:bg-[#F5F1E6] transition-colors"
        >
          <ChevronRight className="w-6 h-6 text-[#8B7E66]" />
        </button>
      </div>
    </motion.div>
  );
};

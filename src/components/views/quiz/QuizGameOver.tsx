import React from 'react';
import { motion } from 'motion/react';
import { RefreshCw } from 'lucide-react';

interface QuizGameOverProps {
  score: number;
  total: number;
  level: number;
  fetchQuestions: (level: number) => void;
  setView: (view: 'hub' | 'quiz' | 'reader' | 'study') => void;
  setStatus: (status: any) => void;
}

/**
 * QuizGameOver component shown when the user does not meet the pass threshold.
 */
export const QuizGameOver: React.FC<QuizGameOverProps> = ({
  score,
  total,
  level,
  fetchQuestions,
  setView,
  setStatus,
}) => {
  return (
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
        <div className="text-4xl font-serif text-red-400 py-4">{score}/{total}</div>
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
  );
};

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
  theme: 'light' | 'silver' | 'dark';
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
  theme
}) => {
  const isDark = theme === 'dark';
  const isSilver = theme === 'silver';

  return (
    <motion.div 
      key="retry"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="text-center space-y-8"
    >
      <div className={`inline-block p-6 rounded-full shadow-sm ${isDark ? 'bg-red-900/20 text-red-500' : 'bg-[#F5E6E6] text-red-500'}`}>
        <RefreshCw className="w-16 h-16" />
      </div>
      
      <div className="space-y-4">
        <h2 className={`text-3xl font-serif ${isDark ? 'text-white' : 'text-[#4A443D]'}`}>Do Not Lose Heart</h2>
        <p className={`text-lg max-w-sm mx-auto ${isDark ? 'text-gray-500' : 'text-[#6B6158]'}`}>
          Even the greatest scholars stumble. Seek and you shall find more knowledge.
        </p>
        <div className={`text-4xl font-serif py-4 ${isDark ? 'text-red-500' : 'text-red-400'}`}>{score}/{total}</div>
        <p className={`text-sm font-medium italic ${isDark ? 'text-red-400/60' : 'text-red-400'}`}>Requirement: 70% correct to proceed</p>
      </div>

      <div className="flex flex-col items-center gap-4">
        <button
          onClick={() => fetchQuestions(level)}
          className={`inline-flex items-center justify-center px-10 py-5 font-bold text-white rounded-full transition-all transform hover:scale-105 ${
             isDark ? 'bg-gray-800 hover:bg-gray-700' : 'bg-[#4A443D] hover:bg-[#2D2926]'
          }`}
        >
          <RefreshCw className="mr-2 w-5 h-5" />
          Try Again
        </button>
        <button
          onClick={() => {
            setView('hub');
            setStatus('start');
          }}
          className={`font-bold hover:underline ${isDark ? 'text-gray-500 hover:text-white' : 'text-[#8B7E66]'}`}
        >
          Return Home
        </button>
      </div>
    </motion.div>
  );
};

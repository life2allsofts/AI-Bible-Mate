import React from 'react';
import { motion } from 'motion/react';
import { Trophy, X, ChevronRight, XCircle, WifiOff } from 'lucide-react';
import { CATEGORIES, DIFFICULTIES } from '../../../constants';

interface QuizStartProps {
  level: number;
  category: string;
  setCategory: (c: string) => void;
  difficulty: string;
  setDifficulty: (d: string) => void;
  handleStart: () => void;
  handleDaily: () => void;
  setView: (v: 'hub' | 'quiz' | 'reader' | 'study') => void;
  error?: string | null;
  quotaExceeded?: boolean;
  setIsLocalMode: (v: boolean) => void;
  setError: (v: string | null) => void;
  highScores: { level: number, score: number }[];
}

export const QuizStart: React.FC<QuizStartProps> = ({
  level, category, setCategory, difficulty, setDifficulty,
  handleStart, handleDaily, setView, error, quotaExceeded,
  setIsLocalMode, setError, highScores
}) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="text-center space-y-6 pt-20"
    >
      <div className="flex justify-center mb-8">
        <button 
          onClick={() => setView('hub')}
          className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#8B7E66] hover:bg-[#F5F1E6] transition-colors bg-white px-5 py-2.5 rounded-full border border-[#EAE1D3] shadow-sm relative z-[60]"
        >
          <X className="w-4 h-4" /> Exit Quiz
        </button>
      </div>
      <div className="inline-block p-4 bg-[#F5F1E6] rounded-3xl shadow-sm border border-[#EAE1D3]">
        <Trophy className="w-12 h-12 text-[#8B7E66]" />
      </div>
      <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-[#4A443D] font-serif">
        Bible Quiz Quest
      </h1>

      {error && (
        <div className="max-w-md mx-auto p-4 bg-red-50 border border-red-100 rounded-2xl text-red-700 text-xs flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <XCircle className="w-5 h-5 shrink-0" />
            <p className="flex-1 text-left">{error}</p>
            <button onClick={() => setError(null)} className="p-1 hover:bg-red-100 rounded-full transition-colors">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          {quotaExceeded && (
            <button 
              onClick={() => { setIsLocalMode(true); setError(null); }}
              className="w-full py-2 bg-[#8B7E66] text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-[#706552] transition-colors"
            >
              <WifiOff className="w-4 h-4" /> Switch to Local Mode
            </button>
          )}
        </div>
      )}

      <div className="max-w-md mx-auto grid gap-6 p-6 bg-white shadow-sm rounded-[2rem] border border-[#EAE1D3]">
        <div className="space-y-2 text-left">
          <label className="text-xs uppercase tracking-widest font-bold text-[#A89D88] ml-2">Category</label>
          <select 
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full p-4 rounded-2xl bg-white border border-[#EAE1D3] focus:ring-2 focus:ring-[#8B7E66] outline-none text-[#4A443D]"
          >
            {CATEGORIES.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2 text-left">
          <div className="flex justify-between items-center px-2">
            <label className="text-xs uppercase tracking-widest font-bold text-[#A89D88]">Difficulty</label>
            <span className="text-xs font-bold text-[#8B7E66]">{difficulty}</span>
          </div>
          <input 
            type="range"
            min="0"
            max="3"
            step="1"
            value={DIFFICULTIES.indexOf(difficulty)}
            onChange={(e) => setDifficulty(DIFFICULTIES[parseInt(e.target.value)])}
            className="w-full accent-[#8B7E66]"
          />
          <div className="flex justify-between px-1 text-[10px] text-[#A89D88] font-bold uppercase">
            <span>Easy</span>
            <span>Expert</span>
          </div>
        </div>
      </div>

      {highScores.length > 0 && (
        <div className="flex justify-center items-center gap-2 text-[#8B7E66] font-medium text-sm">
          <span>Personal Best Level {Math.max(...highScores.map(h => h.level))}: {Math.max(...highScores.map(h => h.score))} pts</span>
        </div>
      )}

      <button
        onClick={handleStart}
        className="group relative inline-flex items-center justify-center px-10 py-5 font-bold text-white bg-[#8B7E66] rounded-full hover:bg-[#706552] shadow-lg"
      >
        <span>Begin Level {level}</span>
        <ChevronRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
      </button>
    </motion.div>
  );
};

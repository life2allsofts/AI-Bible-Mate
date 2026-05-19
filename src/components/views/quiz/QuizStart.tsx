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
  theme: 'light' | 'silver' | 'dark';
}

export const QuizStart: React.FC<QuizStartProps> = ({
  level, category, setCategory, difficulty, setDifficulty,
  handleStart, handleDaily, setView, error, quotaExceeded,
  setIsLocalMode, setError, highScores, theme
}) => {
  const isDark = theme === 'dark';
  const isSilver = theme === 'silver';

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
          className={`flex items-center gap-2 text-xs font-bold uppercase tracking-widest px-5 py-2.5 rounded-full border shadow-sm relative z-[60] transition-colors ${
            isDark ? 'bg-gray-900 border-gray-800 text-gray-400 hover:text-white' : 'bg-white border-[#EAE1D3] text-[#8B7E66] hover:bg-[#F5F1E6]'
          }`}
        >
          <X className="w-4 h-4" /> Exit Quiz
        </button>
      </div>
      <div className={`inline-block p-4 rounded-3xl shadow-sm border ${
         isDark ? 'bg-gray-800 border-gray-700' : 
         isSilver ? 'bg-slate-200 border-slate-300' :
         'bg-[#F5F1E6] border-[#EAE1D3]'
      }`}>
        <Trophy className={`w-12 h-12 ${isDark ? 'text-amber-500' : isSilver ? 'text-slate-600' : 'text-[#8B7E66]'}`} />
      </div>
      <h1 className={`text-4xl md:text-5xl font-medium tracking-tight font-serif ${isDark ? 'text-white' : isSilver ? 'text-slate-800' : 'text-[#4A443D]'}`}>
        Bible Quiz Quest
      </h1>

      {error && (
        <div className={`max-w-md mx-auto p-4 border rounded-2xl text-xs flex flex-col gap-3 ${
          isDark ? 'bg-red-900/20 border-red-900/50 text-red-200' : 'bg-red-50 border-red-100 text-red-700'
        }`}>
          <div className="flex items-center gap-3">
            <XCircle className="w-5 h-5 shrink-0" />
            <p className="flex-1 text-left">{error}</p>
            <button onClick={() => setError(null)} className={`p-1 rounded-full transition-colors ${isDark ? 'hover:bg-red-900/40' : 'hover:bg-red-100'}`}>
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

      <div className={`max-w-md mx-auto grid gap-6 p-6 shadow-sm rounded-[2rem] border transition-colors ${
        isDark ? 'bg-gray-900 border-gray-800' : 
        isSilver ? 'bg-slate-100 border-slate-300' :
        'bg-white border-[#EAE1D3]'
      }`}>
        <div className="space-y-2 text-left">
          <label className={`text-xs uppercase tracking-widest font-bold ml-2 ${isDark ? 'text-gray-500' : 'text-[#A89D88]'}`}>Category</label>
          <select 
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={`w-full p-4 rounded-2xl border outline-none focus:ring-2 transition-all ${
               isDark ? 'bg-gray-800 border-gray-700 text-white focus:ring-gray-700' : 
               isSilver ? 'bg-white border-slate-300 text-slate-800 focus:ring-slate-400' :
               'bg-white border-[#EAE1D3] text-[#4A443D] focus:ring-[#8B7E66]'
            }`}
          >
            {CATEGORIES.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2 text-left">
          <div className="flex justify-between items-center px-2">
            <label className={`text-xs uppercase tracking-widest font-bold ${isDark ? 'text-gray-500' : 'text-[#A89D88]'}`}>Difficulty</label>
            <span className={`text-xs font-bold ${isDark ? 'text-amber-500' : 'text-[#8B7E66]'}`}>{difficulty}</span>
          </div>
          <input 
            type="range"
            min="0"
            max="3"
            step="1"
            value={DIFFICULTIES.indexOf(difficulty)}
            onChange={(e) => setDifficulty(DIFFICULTIES[parseInt(e.target.value)])}
            className={`w-full ${isDark ? 'accent-amber-600' : 'accent-[#8B7E66]'}`}
          />
          <div className={`flex justify-between px-1 text-[10px] font-bold uppercase ${isDark ? 'text-gray-700' : 'text-[#A89D88]'}`}>
            <span>Easy</span>
            <span>Expert</span>
          </div>
        </div>
      </div>

      {highScores.length > 0 && (
        <div className={`flex justify-center items-center gap-2 font-medium text-sm ${isDark ? 'text-amber-500/60' : 'text-[#8B7E66]'}`}>
          <span>Personal Best Level {Math.max(...highScores.map(h => h.level))}: {Math.max(...highScores.map(h => h.score))} pts</span>
        </div>
      )}

      <button
        onClick={handleStart}
        className={`group relative inline-flex items-center justify-center px-10 py-5 font-bold text-white rounded-full shadow-lg transition-colors ${
           isDark ? 'bg-amber-700 hover:bg-amber-600' : 
           isSilver ? 'bg-slate-600 hover:bg-slate-500' :
           'bg-[#8B7E66] hover:bg-[#706552]'
        }`}
      >
        <span>Begin Level {level}</span>
        <ChevronRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
      </button>
    </motion.div>
  );
};

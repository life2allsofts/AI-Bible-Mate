import React from 'react';
import { motion } from 'motion/react';
import { Trophy, Share2 } from 'lucide-react';
import { LEVEL_THEMES } from '../../../constants';

interface LevelUnlockedProps {
  level: number;
  handleNextLevel: () => void;
  setView: (view: any) => void;
  setStatus: (status: any) => void;
  setLevel: (l: number) => void;
  shareScore: () => void;
  copied: boolean;
  theme: 'light' | 'silver' | 'dark';
}

/**
 * LevelUnlocked component shown when a user completes a level.
 */
export const LevelUnlocked: React.FC<LevelUnlockedProps> = ({
  level,
  handleNextLevel,
  setView,
  setStatus,
  setLevel,
  shareScore,
  copied,
  theme,
}) => {
  const isDark = theme === 'dark';
  const isSilver = theme === 'silver';

  return (
    <motion.div 
      key="unlocked"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`fixed inset-0 z-50 flex items-center justify-center p-6 backdrop-blur-md ${
        isDark ? 'bg-black/90' : isSilver ? 'bg-slate-900/40' : 'bg-[#FDFCF8]/95'
      }`}
    >
      <div className={`max-w-md w-full text-center space-y-8 p-12 rounded-[3rem] shadow-2xl border transition-colors ${
         isDark ? 'bg-gray-900 border-gray-800' : isSilver ? 'bg-slate-50 border-slate-300' : 'bg-white border-[#EAE1D3]'
      }`}>
        <motion.div
          animate={{ rotate: [0, -10, 10, -10, 0], scale: [1, 1.1, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className={`inline-block p-6 rounded-full text-white ${isDark ? 'bg-amber-600' : isSilver ? 'bg-slate-600' : 'bg-[#8B7E66]'}`}
        >
          <Trophy className="w-16 h-16" />
        </motion.div>
        <div className="space-y-2">
          <h2 className={`text-4xl font-serif ${isDark ? 'text-white' : isSilver ? 'text-slate-800' : 'text-[#4A443D]'}`}>Level {level} Mastered</h2>
          <p className={`text-xl font-serif ${isDark ? 'text-amber-500' : isSilver ? 'text-slate-600' : 'text-[#8B7E66]'}`}>Achievement Unlocked</p>
        </div>

        <div className={`p-6 rounded-3xl space-y-3 ${isDark ? 'bg-gray-950/50' : isSilver ? 'bg-slate-200' : 'bg-[#F5F1E6]'}`}>
          <p className={`italic ${isDark ? 'text-gray-400' : isSilver ? 'text-slate-700' : 'text-[#6B6158]'}`}>"{LEVEL_THEMES[level - 1].verse}"</p>
          <p className={`text-xs font-bold uppercase ${isDark ? 'text-amber-500/60' : isSilver ? 'text-slate-500' : 'text-[#8B7E66]'}`}>{LEVEL_THEMES[level - 1].ref}</p>
        </div>

        <div className="flex flex-col gap-3">
          <button
            onClick={handleNextLevel}
            className={`w-full py-5 text-white rounded-2xl font-bold text-lg transition-colors shadow-lg ${
               isDark ? 'bg-amber-700 hover:bg-amber-600 shadow-amber-900/20' : 
               isSilver ? 'bg-slate-700 hover:bg-slate-600 shadow-slate-900/20' :
               'bg-[#8B7E66] hover:bg-[#706552] shadow-[#8B7E66]/20'
            }`}
          >
            {level < 5 ? `Ascend to Level ${level + 1}` : 'Complete Journey'}
          </button>
          <button 
            onClick={() => {
              setView('hub');
              setStatus('start');
              setLevel(1);
            }}
            className={`w-full py-3 border rounded-2xl font-bold text-sm transition-colors ${
               isDark ? 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700' : 
               isSilver ? 'bg-white border-slate-300 text-slate-600 hover:bg-slate-100' :
               'bg-white border-[#DCD3C1] text-[#8B7E66] hover:bg-[#F5F1E6]'
            }`}
          >
            Return to Hub
          </button>
          <button 
            onClick={shareScore}
            className={`flex items-center justify-center gap-2 text-sm font-bold hover:underline ${isDark ? 'text-amber-500/60' : isSilver ? 'text-slate-500' : 'text-[#8B7E66]'}`}
          >
            <Share2 className="w-4 h-4" />
            {copied ? 'Copied to Clipboard!' : 'Share my Achievement'}
          </button>
        </div>
      </div>
    </motion.div>
  );
};

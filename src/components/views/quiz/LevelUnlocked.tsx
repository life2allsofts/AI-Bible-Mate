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
}) => {
  return (
    <motion.div 
      key="unlocked"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-[#FDFCF8]/95 backdrop-blur-md"
    >
      <div className="max-w-md w-full text-center space-y-8 bg-white p-12 rounded-[3rem] shadow-2xl border border-[#EAE1D3]">
        <motion.div
          animate={{ rotate: [0, -10, 10, -10, 0], scale: [1, 1.1, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="inline-block p-6 bg-[#8B7E66] rounded-full text-white"
        >
          <Trophy className="w-16 h-16" />
        </motion.div>

        <div className="space-y-2">
          <h2 className="text-4xl font-serif text-[#4A443D]">Level {level} Mastered</h2>
          <p className="text-xl font-serif text-[#8B7E66]">Achievement Unlocked</p>
        </div>

        <div className="p-6 bg-[#F5F1E6] rounded-3xl space-y-3">
          <p className="italic text-[#6B6158]">"{LEVEL_THEMES[level - 1].verse}"</p>
          <p className="text-xs font-bold text-[#8B7E66] uppercase">{LEVEL_THEMES[level - 1].ref}</p>
        </div>

        <div className="flex flex-col gap-3">
          <button
            onClick={handleNextLevel}
            className="w-full py-5 bg-[#8B7E66] text-white rounded-2xl font-bold text-lg hover:bg-[#706552] transition-colors shadow-lg shadow-[#8B7E66]/20"
          >
            {level < 5 ? `Ascend to Level ${level + 1}` : 'Complete Journey'}
          </button>
          <button 
            onClick={() => {
              setView('hub');
              setStatus('start');
              setLevel(1);
            }}
            className="w-full py-3 bg-white border border-[#DCD3C1] text-[#8B7E66] rounded-2xl font-bold text-sm hover:bg-[#F5F1E6] transition-colors"
          >
            Return to Hub
          </button>
          <button 
            onClick={shareScore}
            className="flex items-center justify-center gap-2 text-sm font-bold text-[#8B7E66] hover:underline"
          >
            <Share2 className="w-4 h-4" />
            {copied ? 'Copied to Clipboard!' : 'Share my Achievement'}
          </button>
        </div>
      </div>
    </motion.div>
  );
};

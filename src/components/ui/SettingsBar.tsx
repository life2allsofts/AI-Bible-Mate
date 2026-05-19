import React from 'react';
import { Menu, RefreshCw, Music, Volume2, VolumeX } from 'lucide-react';

interface SettingsBarProps {
  setIsMenuOpen: (open: boolean) => void;
  theme: 'light' | 'sepia' | 'dark';
  setTheme: (theme: 'light' | 'sepia' | 'dark') => void;
  isTimedMode: boolean;
  setIsTimedMode: (timed: boolean) => void;
  isMusicMuted: boolean;
  setIsMusicMuted: (muted: boolean) => void;
  volume: number;
  setVolume: (volume: number) => void;
  isMuted: boolean;
  setIsMuted: (muted: boolean) => void;
}

/**
 * SettingsBar component for persistent quiz controls.
 * Provides access to menu, theme switching, timed mode, and audio settings.
 */
export const SettingsBar: React.FC<SettingsBarProps> = ({
  setIsMenuOpen,
  theme,
  setTheme,
  isTimedMode,
  setIsTimedMode,
  isMusicMuted,
  setIsMusicMuted,
  volume,
  setVolume,
  isMuted,
  setIsMuted,
}) => {
  return (
    <div className="fixed top-4 right-4 z-50 flex items-center gap-2">
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-[#DCD3C1] shadow-sm px-3 py-2 flex items-center gap-2 md:gap-3">
        <button 
          onClick={() => setIsMenuOpen(true)}
          className="p-1 hover:bg-[#F5F1E6] rounded-full transition-colors flex items-center gap-1.5"
          title="More Options"
        >
          <Menu className="w-4 h-4 text-[#8B7E66]" />
          <span className="text-[10px] uppercase tracking-wider font-bold text-[#8B7E66] hidden sm:inline">More</span>
        </button>
        <div className="w-[1px] h-4 bg-[#DCD3C1]" />
        <button 
          onClick={() => {
            const next = theme === 'light' ? 'sepia' : theme === 'sepia' ? 'dark' : 'light';
            setTheme(next);
            localStorage.setItem('bible-quiz-theme', next);
          }}
          className="p-1 hover:bg-[#F5F1E6] rounded-full transition-colors flex items-center gap-1"
          title="Switch Theme"
        >
          <div className={`w-3 h-3 rounded-full ${theme === 'light' ? 'bg-white border border-gray-300' : theme === 'sepia' ? 'bg-[#F4ECD8]' : 'bg-[#1a1a1a]'}`} />
        </button>
        <button 
          onClick={() => {
            const next = !isTimedMode;
            setIsTimedMode(next);
            localStorage.setItem('bible-quiz-timed', JSON.stringify(next));
          }}
          className={`p-1 rounded-full transition-colors flex items-center gap-1 ${isTimedMode ? 'text-amber-600' : 'text-gray-400'}`}
          title="Toggle Timed Mode"
        >
          <RefreshCw className={`w-4 h-4 ${isTimedMode ? 'animate-spin-slow' : ''}`} />
        </button>
        <div className="w-[1px] h-4 bg-[#DCD3C1]" />
        <button 
          onClick={() => setIsMusicMuted(!isMusicMuted)}
          className="p-1 hover:bg-[#F5F1E6] rounded-full transition-colors"
        >
          {isMusicMuted ? <Music className="w-4 h-4 text-gray-400" /> : <Music className="w-4 h-4 text-[#8B7E66]" />}
        </button>
        <input 
          type="range" 
          min="0" max="100" 
          value={volume} 
          onChange={(e) => setVolume(parseInt(e.target.value))}
          className="w-16 h-1 accent-[#8B7E66] cursor-pointer"
        />
        <div className="w-[1px] h-4 bg-[#DCD3C1]" />
        <button 
          onClick={() => setIsMuted(!isMuted)}
          className="p-1 hover:bg-[#F5F1E6] rounded-full transition-colors"
        >
          {isMuted ? <VolumeX className="w-4 h-4 text-gray-400" /> : <Volume2 className="w-4 h-4 text-[#8B7E66]" />}
        </button>
      </div>
    </div>
  );
};

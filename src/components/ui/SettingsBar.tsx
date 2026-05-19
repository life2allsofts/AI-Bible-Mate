import React, { useState } from 'react';
import { Menu, RefreshCw, Music, Volume2, VolumeX, Layout, ChevronLeft, ChevronRight } from 'lucide-react';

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
 * SettingsBar component for persistent controls.
 * Collapsible UI that provides access to audio, theme, and game settings.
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
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="fixed top-4 right-4 z-50 flex items-center">
      <div 
        className={`bg-white/80 backdrop-blur-md rounded-full border border-[#DCD3C1] shadow-lg flex items-center transition-all duration-500 ease-in-out overflow-hidden ${
          isExpanded ? 'px-4 py-2 gap-3 md:gap-4 max-w-[500px]' : 'px-2 py-2 w-10 h-10 md:w-12 md:h-12 justify-center max-w-[48px]'
        }`}
      >
        <button 
          onClick={() => setIsExpanded(!isExpanded)}
          className={`p-1.5 hover:bg-[#F5F1E6] rounded-full transition-colors flex items-center gap-2 shrink-0 ${isExpanded ? 'text-[#8B7E66]' : 'text-[#8B7E66]'}`}
          title={isExpanded ? "Collapse Settings" : "Open Settings"}
        >
          <Menu className={`w-5 h-5 transition-transform duration-300 ${isExpanded ? 'rotate-90 scale-90' : ''}`} />
          {isExpanded && <span className="text-[10px] uppercase tracking-widest font-black hidden sm:inline">Settings</span>}
        </button>

        {isExpanded && (
          <>
            <div className="w-[1px] h-4 bg-[#DCD3C1] shrink-0" />
            
            <button 
              onClick={() => setIsMenuOpen(true)}
              className="p-1.5 hover:bg-[#F5F1E6] rounded-full transition-colors flex items-center gap-1.5 group"
              title="Open Journey Console"
            >
              <Layout className="w-4 h-4 text-[#8B7E66]" />
              <span className="text-[10px] uppercase tracking-widest font-black text-[#8B7E66] hidden md:inline">Console</span>
            </button>

            <div className="w-[1px] h-4 bg-[#DCD3C1] shrink-0" />

            <button 
              onClick={() => {
                const next = theme === 'light' ? 'sepia' : theme === 'sepia' ? 'dark' : 'light';
                setTheme(next);
                localStorage.setItem('bible-quiz-theme', next);
              }}
              className="p-1.5 hover:bg-[#F5F1E6] rounded-full transition-colors flex items-center justify-center shrink-0"
              title="Switch Theme"
            >
              <div className={`w-4 h-4 rounded-full border border-[#DCD3C1] shadow-inner ${
                theme === 'light' ? 'bg-white' : theme === 'sepia' ? 'bg-[#F4ECD8]' : 'bg-[#1a1a1a]'
              }`} />
            </button>

            <button 
              onClick={() => {
                const next = !isTimedMode;
                setIsTimedMode(next);
                localStorage.setItem('bible-quiz-timed', JSON.stringify(next));
              }}
              className={`p-1.5 rounded-full transition-colors shrink-0 ${isTimedMode ? 'bg-[#F5F1E6] text-amber-600' : 'text-gray-400 hover:bg-[#F5F1E6]'}`}
              title="Toggle Timed Mode"
            >
              <RefreshCw className={`w-4 h-4 ${isTimedMode ? 'animate-spin-slow' : ''}`} />
            </button>

            <div className="w-[1px] h-4 bg-[#DCD3C1] shrink-0" />

            <div className="flex items-center gap-2">
              <button 
                onClick={() => setIsMusicMuted(!isMusicMuted)}
                className={`p-1.5 hover:bg-[#F5F1E6] rounded-full transition-colors shrink-0 ${isMusicMuted ? 'text-gray-300' : 'text-[#8B7E66]'}`}
                title="Toggle Music"
              >
                <Music className="w-4 h-4" />
              </button>
              
              <div className="hidden xs:flex items-center group">
                <input 
                  type="range" 
                  min="0" max="100" 
                  value={volume} 
                  onChange={(e) => setVolume(parseInt(e.target.value))}
                  className="w-12 md:w-16 h-1 accent-[#8B7E66] cursor-pointer opacity-40 group-hover:opacity-100 transition-opacity"
                  title="Volume"
                />
              </div>

              <button 
                onClick={() => setIsMuted(!isMuted)}
                className={`p-1.5 hover:bg-[#F5F1E6] rounded-full transition-colors shrink-0 ${isMuted ? 'text-gray-300' : 'text-[#8B7E66]'}`}
                title="Toggle SFX"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

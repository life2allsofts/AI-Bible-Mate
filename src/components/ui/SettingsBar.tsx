import React, { useState } from 'react';
import { Menu, RefreshCw, Music, Volume2, VolumeX, Layout, ChevronLeft, ChevronRight } from 'lucide-react';

interface SettingsBarProps {
  setIsMenuOpen: (open: boolean) => void;
  theme: 'light' | 'silver' | 'dark';
  setTheme: (theme: 'light' | 'silver' | 'dark') => void;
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
        className={`backdrop-blur-md rounded-full border shadow-lg flex items-center transition-all duration-500 ease-in-out overflow-hidden ${
          theme === 'dark' ? 'bg-gray-900/90 border-gray-700 text-white' : 
          theme === 'silver' ? 'bg-slate-200/90 border-slate-300 text-slate-700' : 
          'bg-white/80 border-[#DCD3C1] text-[#8B7E66]'
        } ${
          isExpanded ? 'px-4 py-2 gap-3 md:gap-4 max-w-[500px]' : 'px-2 py-2 w-10 h-10 md:w-12 md:h-12 justify-center max-w-[48px]'
        }`}
      >
        <button 
          onClick={() => setIsExpanded(!isExpanded)}
          className={`p-1.5 rounded-full transition-colors flex items-center gap-2 shrink-0 ${
            theme === 'dark' ? 'hover:bg-gray-800 text-white' : 
            theme === 'silver' ? 'hover:bg-slate-300 text-slate-800' : 
            'hover:bg-[#F5F1E6] text-[#8B7E66]'
          }`}
          title={isExpanded ? "Collapse Settings" : "Open Settings"}
        >
          <Menu className={`w-5 h-5 transition-transform duration-300 ${isExpanded ? 'rotate-90 scale-90' : ''}`} />
          {isExpanded && <span className="text-[10px] uppercase tracking-widest font-black hidden sm:inline">Settings</span>}
        </button>

        {isExpanded && (
          <>
            <div className={`w-[1px] h-4 shrink-0 ${theme === 'dark' ? 'bg-gray-700' : 'bg-[#DCD3C1]'}`} />
            
            <button 
              onClick={() => setIsMenuOpen(true)}
              className={`p-1.5 rounded-full transition-colors flex items-center gap-1.5 group ${
                theme === 'dark' ? 'hover:bg-gray-800 text-white' : 
                theme === 'silver' ? 'hover:bg-slate-300 text-slate-800' : 
                'hover:bg-[#F5F1E6] text-[#8B7E66]'
              }`}
              title="Open Journey Console"
            >
              <Layout className="w-4 h-4" />
              <span className="text-[10px] uppercase tracking-widest font-black hidden md:inline">Console</span>
            </button>

            <div className={`w-[1px] h-4 shrink-0 ${theme === 'dark' ? 'bg-gray-700' : 'bg-[#DCD3C1]'}`} />

            <button 
              onClick={() => {
                const next = theme === 'light' ? 'silver' : theme === 'silver' ? 'dark' : 'light';
                setTheme(next);
                localStorage.setItem('bible-quiz-theme', next);
              }}
              className={`p-1.5 rounded-full transition-colors flex items-center justify-center shrink-0 ${
                theme === 'dark' ? 'hover:bg-gray-800' : 
                theme === 'silver' ? 'hover:bg-slate-300' : 
                'hover:bg-[#F5F1E6]'
              }`}
              title="Switch Theme"
            >
              <div className={`w-4 h-4 rounded-full border shadow-inner ${
                theme === 'light' ? 'bg-white border-gray-300' : 
                theme === 'silver' ? 'bg-slate-200 border-slate-400' : 
                'bg-[#1a1a1a] border-gray-600'
              }`} />
            </button>

            <button 
              onClick={() => {
                const next = !isTimedMode;
                setIsTimedMode(next);
                localStorage.setItem('bible-quiz-timed', JSON.stringify(next));
              }}
              className={`p-1.5 rounded-full transition-colors shrink-0 ${
                isTimedMode ? (theme === 'dark' ? 'bg-amber-900/50 text-amber-400' : 'bg-[#F5F1E6] text-amber-600') : 
                `text-gray-400 ${theme === 'dark' ? 'hover:bg-gray-800' : theme === 'silver' ? 'hover:bg-slate-300' : 'hover:bg-[#F5F1E6]'}`
              }`}
              title="Toggle Timed Mode"
            >
              <RefreshCw className={`w-4 h-4 ${isTimedMode ? 'animate-spin-slow' : ''}`} />
            </button>

            <div className={`w-[1px] h-4 shrink-0 ${theme === 'dark' ? 'bg-gray-700' : 'bg-[#DCD3C1]'}`} />

            <div className="flex items-center gap-2">
              <button 
                onClick={() => setIsMusicMuted(!isMusicMuted)}
                className={`p-1.5 rounded-full transition-colors shrink-0 ${
                  isMusicMuted ? 'text-gray-500' : 
                  (theme === 'dark' ? 'hover:bg-gray-800 text-white' : theme === 'silver' ? 'hover:bg-slate-300 text-slate-800' : 'hover:bg-[#F5F1E6] text-[#8B7E66]')
                }`}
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
                  className={`w-12 md:w-16 h-1 cursor-pointer opacity-40 group-hover:opacity-100 transition-opacity accent-[#8B7E66]`}
                  title="Volume"
                />
              </div>

              <button 
                onClick={() => setIsMuted(!isMuted)}
                className={`p-1.5 rounded-full transition-colors shrink-0 ${
                  isMuted ? 'text-gray-500' : 
                  (theme === 'dark' ? 'hover:bg-gray-800 text-white' : theme === 'silver' ? 'hover:bg-slate-300 text-slate-800' : 'hover:bg-[#F5F1E6] text-[#8B7E66]')
                }`}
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

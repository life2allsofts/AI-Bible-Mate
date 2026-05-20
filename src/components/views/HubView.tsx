import React from 'react';
import { motion } from 'motion/react';
import { BookOpen, Lightbulb, Calendar, Trophy, Scale, WifiOff, X, Menu } from 'lucide-react';

interface HubViewProps {
  setView: (view: 'hub' | 'quiz' | 'reader' | 'study') => void;
  setStatus: (status: any) => void;
  setIsMenuOpen: (open: boolean) => void;
  handleDaily: () => void;
  fetchPopularQuestions: () => void;
  error: string | null;
  setError: (err: string | null) => void;
  isLocalMode: boolean;
  setIsLocalMode: (mode: boolean) => void;
  quotaExceeded: boolean;
  setQuotaExceeded: (exceeded: boolean) => void;
  hasFlashcards: boolean;
  fetchFlashcards: (topic: string) => void;
  theme: 'light' | 'silver' | 'dark';
  setShowBibleModal: (show: boolean) => void;
  selectedBible: 'kjv' | 'web' | 'ewe';
}

/**
 * HubView component representing the main menu of the application.
 */
export const HubView: React.FC<HubViewProps> = ({
  setView,
  setStatus,
  setIsMenuOpen,
  handleDaily,
  fetchPopularQuestions,
  error,
  setError,
  isLocalMode,
  setIsLocalMode,
  quotaExceeded,
  setQuotaExceeded,
  hasFlashcards,
  fetchFlashcards,
  theme,
  setShowBibleModal,
  selectedBible,
}) => {
  const isDark = theme === 'dark';
  const isSilver = theme === 'silver';

  return (
    <motion.div 
      key="hub"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      className="space-y-12 py-8"
    >
      <div className="text-center space-y-4 relative">
        <button 
          onClick={() => setIsMenuOpen(true)}
          className={`absolute -top-12 left-0 p-3 rounded-full transition-all group ${
            isDark ? 'hover:bg-gray-800 text-gray-500 hover:text-white' : 'hover:bg-[#F5F1E6] text-[#8B7E66]'
          }`}
          title="Open Journey Console"
        >
          <Menu className="w-6 h-6" />
        </button>

        <div className={`inline-block p-4 rounded-3xl shadow-xl ${
          isDark ? 'bg-gray-800 shadow-black/40' : 
          isSilver ? 'bg-slate-600 shadow-slate-900/20' : 
          'bg-[#8B7E66] shadow-[#8B7E66]/20'
        }`}>
          <BookOpen className="w-12 h-12 text-white" />
        </div>
        <h1 className={`text-5xl md:text-6xl font-serif tracking-tight ${
          isDark ? 'text-white' : 'text-[#4A443D]'
        }`}>AI-Bible-Mate</h1>
        <p className={`text-sm uppercase tracking-[0.2em] font-bold ${
          isDark ? 'text-gray-400' : 'text-[#8B7E66]'
        }`}>Your Companion in the Word</p>
      </div>

      {error && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`max-w-md mx-auto p-4 border rounded-2xl text-xs flex flex-col gap-3 ${
            isDark ? 'bg-red-900/20 border-red-900/50 text-red-200' : 'bg-red-50 border-red-100 text-red-700'
          }`}
        >
          <div className="flex items-center gap-3">
            <X className="w-5 h-5 shrink-0" />
            <p className="flex-1 text-left">{error}</p>
            <button onClick={() => { setError(null); setQuotaExceeded(false); }} className={`p-1 rounded-full transition-colors ${
              isDark ? 'hover:bg-red-900/40' : 'hover:bg-red-100'
            }`}>
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          {quotaExceeded && (
            <button 
              onClick={() => {
                setIsLocalMode(true);
                setError(null);
                setQuotaExceeded(false);
              }}
              className="w-full py-2 bg-[#8B7E66] text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-[#706552] transition-colors"
            >
              <WifiOff className="w-4 h-4" />
              Switch to Local Mode
            </button>
          )}
        </motion.div>
      )}

      {isLocalMode && (
        <div className={`max-w-md mx-auto p-3 border rounded-2xl text-[10px] font-bold uppercase tracking-widest flex items-center justify-between ${
          isDark ? 'bg-amber-900/20 border-amber-900/50 text-amber-200' : 'bg-amber-50 border-amber-100 text-amber-700'
        }`}>
          <div className="flex items-center gap-2">
            <WifiOff className="w-3.5 h-3.5" />
            Local Mode Active (Static Content)
          </div>
          <button 
            onClick={() => setIsLocalMode(false)}
            className="underline hover:text-amber-900"
          >
            Restore AI
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
         <button 
          onClick={() => setShowBibleModal(true)}
          className={`group p-8 border rounded-[2.5rem] text-left transition-all hover:shadow-xl hover:-translate-y-1 ${
            isDark ? 'bg-gray-900 border-gray-800 hover:border-gray-600' : 
            isSilver ? 'bg-slate-100 border-slate-300 hover:border-slate-500' :
            'bg-white border-[#EAE1D3] hover:border-[#8B7E66]'
          }`}
        >
          <div className={`p-3 rounded-2xl w-fit mb-6 transition-colors ${
            isDark ? 'bg-gray-800 group-hover:bg-gray-700' : 
            isSilver ? 'bg-slate-200 group-hover:bg-slate-600' :
            'bg-[#F5F1E6] group-hover:bg-[#8B7E66]'
          }`}>
            <BookOpen className={`w-6 h-6 transition-colors ${
               isDark ? 'text-gray-400 group-hover:text-white' : 
               isSilver ? 'text-slate-600 group-hover:text-white' :
               'text-[#8B7E66] group-hover:text-white'
            }`} />
          </div>
          <h3 className={`text-2xl font-serif mb-2 ${isSilver ? 'text-slate-800' : ''}`}>Read Bible</h3>
          <p className={`text-sm leading-relaxed ${isDark ? 'text-gray-500' : isSilver ? 'text-slate-600' : 'text-gray-500'}`}>
            Explore standard scriptures chapter by chapter. Active: <span className="font-bold">{selectedBible === 'ewe' ? 'Ewe' : selectedBible.toUpperCase()}</span>
          </p>
        </button>

        <button 
          onClick={() => {
            if (!hasFlashcards) {
              fetchFlashcards('Faith and Wisdom');
            } else {
              setView('study');
              setStatus('study');
            }
          }}
          className={`group p-8 border rounded-[2.5rem] text-left transition-all hover:shadow-xl hover:-translate-y-1 ${
            isDark ? 'bg-gray-900 border-gray-800 hover:border-gray-600' : 
            isSilver ? 'bg-slate-100 border-slate-300 hover:border-slate-500' :
            'bg-white border-[#EAE1D3] hover:border-[#8B7E66]'
          }`}
        >
          <div className={`p-3 rounded-2xl w-fit mb-6 transition-colors ${
            isDark ? 'bg-gray-800 group-hover:bg-gray-700' : 
            isSilver ? 'bg-slate-200 group-hover:bg-slate-600' :
            'bg-[#F5F1E6] group-hover:bg-[#8B7E66]'
          }`}>
            <Lightbulb className={`w-6 h-6 transition-colors ${
               isDark ? 'text-gray-400 group-hover:text-white' : 
               isSilver ? 'text-slate-600 group-hover:text-white' :
               'text-[#8B7E66] group-hover:text-white'
            }`} />
          </div>
          <h3 className={`text-2xl font-serif mb-2 ${isSilver ? 'text-slate-800' : ''}`}>Study Mode</h3>
          <p className={`text-sm leading-relaxed ${isDark ? 'text-gray-500' : isSilver ? 'text-slate-600' : 'text-gray-500'}`}>AI-generated flashcards to help you memorize key verses.</p>
        </button>

        <button 
          onClick={handleDaily}
          className={`group p-8 border rounded-[2.5rem] text-left transition-all hover:shadow-xl hover:-translate-y-1 ${
            isDark ? 'bg-amber-900/10 border-amber-900/30 hover:border-amber-700' : 'bg-amber-50 border-amber-100 hover:border-amber-400'
          }`}
        >
          <div className={`p-3 rounded-2xl w-fit mb-6 transition-colors ${
            isDark ? 'bg-amber-900/30 group-hover:bg-amber-600/50' : 'bg-amber-200 group-hover:bg-amber-500'
          }`}>
            <Calendar className={`w-6 h-6 transition-colors ${
              isDark ? 'text-amber-500 group-hover:text-amber-200' : 'text-amber-700 group-hover:text-white'
            }`} />
          </div>
          <h3 className={`text-2xl font-serif mb-2 ${isDark ? 'text-amber-200' : 'text-amber-900'}`}>Daily Challenge</h3>
          <p className={`text-sm leading-relaxed ${isDark ? 'text-amber-400/60' : 'text-amber-700/70'}`}>Join the global community for a unique daily scripture question.</p>
        </button>

        <button 
          onClick={() => {
            setView('quiz');
            setStatus('start');
          }}
          className={`group p-8 border rounded-[2.5rem] text-left transition-all hover:shadow-xl hover:-translate-y-1 ${
            isDark ? 'bg-gray-900 border-gray-800 hover:border-gray-600' : 
            isSilver ? 'bg-slate-100 border-slate-300 hover:border-slate-500' :
            'bg-white border-[#EAE1D3] hover:border-[#8B7E66]'
          }`}
        >
          <div className={`p-3 rounded-2xl w-fit mb-6 transition-colors ${
            isDark ? 'bg-gray-800 group-hover:bg-gray-700' : 
            isSilver ? 'bg-slate-200 group-hover:bg-slate-600' :
            'bg-[#F5F1E6] group-hover:bg-[#8B7E66]'
          }`}>
            <Trophy className={`w-6 h-6 transition-colors ${
               isDark ? 'text-gray-400 group-hover:text-white' : 
               isSilver ? 'text-slate-600 group-hover:text-white' :
               'text-[#8B7E66] group-hover:text-white'
            }`} />
          </div>
          <h3 className={`text-2xl font-serif mb-2 ${isSilver ? 'text-slate-800' : ''}`}>Quiz Quest</h3>
          <p className={`text-sm leading-relaxed ${isDark ? 'text-gray-500' : isSilver ? 'text-slate-600' : 'text-gray-500'}`}>Test your knowledge with 5 levels of progressive challenges.</p>
        </button>

        <button 
          onClick={() => {
            setView('quiz');
            fetchPopularQuestions();
          }}
          className={`group p-8 border rounded-[2.5rem] text-left transition-all hover:shadow-xl hover:-translate-y-1 md:col-span-2 ${
            isDark ? 'bg-indigo-900/10 border-indigo-900/30 hover:border-indigo-700' : 'bg-indigo-50 border-indigo-100 hover:border-indigo-400'
          }`}
        >
          <div className="flex items-center gap-6">
            <div className={`p-3 rounded-2xl w-fit group-hover:bg-indigo-500 transition-colors ${
               isDark ? 'bg-indigo-900/30' : 'bg-indigo-200'
            }`}>
              <Scale className={`w-6 h-6 transition-colors ${
                isDark ? 'text-indigo-400 group-hover:text-white' : 'text-indigo-700 group-hover:text-white'
              }`} />
            </div>
            <div>
              <h3 className={`text-2xl font-serif mb-1 ${isDark ? 'text-indigo-200' : 'text-indigo-900'}`}>Wisdom Generator</h3>
              <p className={`text-sm leading-relaxed ${isDark ? 'text-indigo-400/60' : 'text-indigo-700/70'}`}>Generate 10 questions across 3 formats (facts, refs, T/F).</p>
            </div>
          </div>
        </button>
      </div>

      <div className="flex justify-center pt-8">
        <div className={`flex rounded-full p-1 border shadow-inner ${
           isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-[#EAE1D3]'
        }`}>
          <button onClick={() => setView('hub')} className={`px-6 py-2 rounded-full text-xs font-bold uppercase tracking-widest flex items-center gap-2 shadow-sm ${
             isDark ? 'bg-gray-700 text-white' : 'bg-[#8B7E66] text-white'
          }`}>
            Home
          </button>
          <button onClick={() => setView('reader')} className={`px-6 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-colors ${
            isDark ? 'text-gray-400 hover:text-white' : 'text-[#8B7E66] hover:bg-[#F5F1E6]'
          }`}>
            Bible
          </button>
          <button 
            onClick={() => {
              if (!hasFlashcards) {
                fetchFlashcards('Faith');
              } else {
                setView('study');
                setStatus('study');
              }
            }} 
            className={`px-6 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-colors ${
              isDark ? 'text-gray-400 hover:text-white' : 'text-[#8B7E66] hover:bg-[#F5F1E6]'
            }`}
          >
            Study
          </button>
        </div>
      </div>
    </motion.div>
  );
};

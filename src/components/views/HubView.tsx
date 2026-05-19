import React from 'react';
import { motion } from 'motion/react';
import { BookOpen, Lightbulb, Calendar, Trophy, Scale, WifiOff, X } from 'lucide-react';

interface HubViewProps {
  setView: (view: 'hub' | 'quiz' | 'reader' | 'study') => void;
  setStatus: (status: any) => void;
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
}

/**
 * HubView component representing the main menu of the application.
 */
export const HubView: React.FC<HubViewProps> = ({
  setView,
  setStatus,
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
}) => {
  return (
    <motion.div 
      key="hub"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      className="space-y-12 py-8"
    >
      <div className="text-center space-y-4">
        <div className="inline-block p-4 bg-[#8B7E66] rounded-3xl shadow-xl shadow-[#8B7E66]/20">
          <BookOpen className="w-12 h-12 text-white" />
        </div>
        <h1 className="text-5xl md:text-6xl font-serif text-[#4A443D] tracking-tight">AI-Bible-Mate</h1>
        <p className="text-[#8B7E66] text-sm uppercase tracking-[0.2em] font-bold">Your Companion in the Word</p>
      </div>

      {error && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md mx-auto p-4 bg-red-50 border border-red-100 rounded-2xl text-red-700 text-xs flex flex-col gap-3"
        >
          <div className="flex items-center gap-3">
            <X className="w-5 h-5 shrink-0" />
            <p className="flex-1 text-left">{error}</p>
            <button onClick={() => { setError(null); setQuotaExceeded(false); }} className="p-1 hover:bg-red-100 rounded-full transition-colors">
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
        <div className="max-w-md mx-auto p-3 bg-amber-50 border border-amber-100 rounded-2xl text-amber-700 text-[10px] font-bold uppercase tracking-widest flex items-center justify-between">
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
          onClick={() => setView('reader')}
          className="group p-8 bg-white border border-[#EAE1D3] rounded-[2.5rem] text-left hover:border-[#8B7E66] transition-all hover:shadow-xl hover:-translate-y-1"
        >
          <div className="p-3 bg-[#F5F1E6] rounded-2xl w-fit mb-6 group-hover:bg-[#8B7E66] transition-colors">
            <BookOpen className="w-6 h-6 text-[#8B7E66] group-hover:text-white transition-colors" />
          </div>
          <h3 className="text-2xl font-serif mb-2">Read Bible</h3>
          <p className="text-sm text-gray-500 leading-relaxed">Explore the World English Bible chapter by chapter.</p>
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
          className="group p-8 bg-white border border-[#EAE1D3] rounded-[2.5rem] text-left hover:border-[#8B7E66] transition-all hover:shadow-xl hover:-translate-y-1"
        >
          <div className="p-3 bg-[#F5F1E6] rounded-2xl w-fit mb-6 group-hover:bg-[#8B7E66] transition-colors">
            <Lightbulb className="w-6 h-6 text-[#8B7E66] group-hover:text-white transition-colors" />
          </div>
          <h3 className="text-2xl font-serif mb-2">Study Mode</h3>
          <p className="text-sm text-gray-500 leading-relaxed">AI-generated flashcards to help you memorize key verses.</p>
        </button>

        <button 
          onClick={handleDaily}
          className="group p-8 bg-amber-50 border border-amber-100 rounded-[2.5rem] text-left hover:border-amber-400 transition-all hover:shadow-xl hover:-translate-y-1"
        >
          <div className="p-3 bg-amber-200 rounded-2xl w-fit mb-6 group-hover:bg-amber-500 transition-colors">
            <Calendar className="w-6 h-6 text-amber-700 group-hover:text-white transition-colors" />
          </div>
          <h3 className="text-2xl font-serif mb-2 text-amber-900">Daily Challenge</h3>
          <p className="text-sm text-amber-700/70 leading-relaxed">Join the global community for a unique daily scripture question.</p>
        </button>

        <button 
          onClick={() => {
            setView('quiz');
            setStatus('start');
          }}
          className="group p-8 bg-white border border-[#EAE1D3] rounded-[2.5rem] text-left hover:border-[#8B7E66] transition-all hover:shadow-xl hover:-translate-y-1"
        >
          <div className="p-3 bg-[#F5F1E6] rounded-2xl w-fit mb-6 group-hover:bg-[#8B7E66] transition-colors">
            <Trophy className="w-6 h-6 text-[#8B7E66] group-hover:text-white transition-colors" />
          </div>
          <h3 className="text-2xl font-serif mb-2">Quiz Quest</h3>
          <p className="text-sm text-gray-500 leading-relaxed">Test your knowledge with 5 levels of progressive challenges.</p>
        </button>

        <button 
          onClick={() => {
            setView('quiz');
            fetchPopularQuestions();
          }}
          className="group p-8 bg-indigo-50 border border-indigo-100 rounded-[2.5rem] text-left hover:border-indigo-400 transition-all hover:shadow-xl hover:-translate-y-1 md:col-span-2"
        >
          <div className="flex items-center gap-6">
            <div className="p-3 bg-indigo-200 rounded-2xl w-fit group-hover:bg-indigo-500 transition-colors">
              <Scale className="w-6 h-6 text-indigo-700 group-hover:text-white transition-colors" />
            </div>
            <div>
              <h3 className="text-2xl font-serif mb-1 text-indigo-900">Wisdom Generator</h3>
              <p className="text-sm text-indigo-700/70 leading-relaxed">Generate 10 questions based on "questions Christians ask online" across 3 formats (facts, refs, T/F).</p>
            </div>
          </div>
        </button>
      </div>

      <div className="flex justify-center pt-8">
        <div className="flex bg-white rounded-full p-1 border border-[#EAE1D3] shadow-inner">
          <button onClick={() => setView('hub')} className="px-6 py-2 rounded-full bg-[#8B7E66] text-white text-xs font-bold uppercase tracking-widest flex items-center gap-2 shadow-sm">
            Home
          </button>
          <button onClick={() => setView('reader')} className="px-6 py-2 rounded-full text-[#8B7E66] text-xs font-bold uppercase tracking-widest hover:bg-[#F5F1E6] transition-colors">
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
            className="px-6 py-2 rounded-full text-[#8B7E66] text-xs font-bold uppercase tracking-widest hover:bg-[#F5F1E6] transition-colors"
          >
            Study
          </button>
        </div>
      </div>
    </motion.div>
  );
};

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, X, Send } from 'lucide-react';
import { ScholarMessage } from '../../types';

interface ScholarChatProps {
  isScholarOpen: boolean;
  setIsScholarOpen: (open: boolean) => void;
  scholarMessages: ScholarMessage[];
  scholarInput: string;
  setScholarInput: (input: string) => void;
  isScholarLoading: boolean;
  handleScholarChat: (e?: React.FormEvent) => void;
  theme: 'light' | 'silver' | 'dark';
}

/**
 * ScholarChat component providing an AI-powered theological discussion drawer.
 */
export const ScholarChat: React.FC<ScholarChatProps> = ({
  isScholarOpen,
  setIsScholarOpen,
  scholarMessages,
  scholarInput,
  setScholarInput,
  isScholarLoading,
  handleScholarChat,
  theme
}) => {
  const isDark = theme === 'dark';
  const isSilver = theme === 'silver';

  return (
    <AnimatePresence>
      {isScholarOpen && (
        <motion.div key="scholar-root" className="fixed inset-0 z-[80]">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            key="scholar-overlay"
            onClick={() => setIsScholarOpen(false)}
            className={`fixed inset-0 backdrop-blur-[2px] ${isDark ? 'bg-black/60' : 'bg-[#2D2926]/20'}`}
          />
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            key="scholar-drawer"
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className={`fixed top-0 right-0 h-full w-full max-w-md shadow-2xl flex flex-col ${
               isDark ? 'bg-gray-900' : 'bg-white'
            }`}
          >
            <div className={`p-6 border-b flex justify-between items-center transition-colors ${
               isDark ? 'bg-gray-950 border-gray-800' : 
               isSilver ? 'bg-slate-200 border-slate-300' :
               'bg-[#FDFCF8] border-[#EAE1D3]'
            }`}>
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-xl ${isDark ? 'bg-gray-800' : isSilver ? 'bg-slate-300' : 'bg-[#F5F1E6]'}`}>
                  <User className={`w-5 h-5 ${isDark ? 'text-amber-500' : isSilver ? 'text-slate-700' : 'text-[#8B7E66]'}`} />
                </div>
                <div>
                  <h3 className={`font-serif leading-tight ${isDark ? 'text-white' : 'text-[#4A443D]'}`}>Biblical Scholar</h3>
                  <p className={`text-[10px] uppercase tracking-widest font-bold ${isDark ? 'text-amber-500/60' : isSilver ? 'text-slate-500' : 'text-[#8B7E66]'}`}>Theological Discussion</p>
                </div>
              </div>
              <button 
                onClick={() => setIsScholarOpen(false)} 
                className={`p-2 rounded-full transition-colors ${isDark ? 'hover:bg-gray-800' : 'hover:bg-[#F5F1E6]'}`}
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className={`flex-1 overflow-y-auto p-6 space-y-4 ${
               isDark ? 'bg-gray-900/50' : isSilver ? 'bg-slate-100/50' : 'bg-[#FAF8F4]/50'
            }`}>
              {scholarMessages.map((msg, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[85%] p-4 rounded-2xl text-sm ${
                    msg.role === 'user' 
                      ? (isDark ? 'bg-amber-700 text-white rounded-tr-none' : isSilver ? 'bg-slate-600 text-white rounded-tr-none' : 'bg-[#8B7E66] text-white rounded-tr-none') 
                      : (isDark 
                          ? 'bg-gray-800 border border-gray-700 text-white rounded-tl-none shadow-sm' 
                          : isSilver 
                            ? 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm'
                            : 'bg-white border border-[#EAE1D3] text-[#4A443D] rounded-tl-none shadow-sm shadow-[#8B7E66]/5')
                  }`}>
                    <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </motion.div>
              ))}
              {isScholarLoading && (
                <div className="flex justify-start">
                  <div className={`border p-4 rounded-2xl rounded-tl-none flex gap-2 ${
                     isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-[#EAE1D3]'
                  }`}>
                    <div className={`w-1.5 h-1.5 rounded-full animate-bounce ${isDark ? 'bg-amber-500' : 'bg-[#8B7E66]'}`} />
                    <div className={`w-1.5 h-1.5 rounded-full animate-bounce [animation-delay:0.2s] ${isDark ? 'bg-amber-500' : 'bg-[#8B7E66]'}`} />
                    <div className={`w-1.5 h-1.5 rounded-full animate-bounce [animation-delay:0.4s] ${isDark ? 'bg-amber-500' : 'bg-[#8B7E66]'}`} />
                  </div>
                </div>
              )}
              <div id="scholar-bottom" />
            </div>

            <form onSubmit={handleScholarChat} className={`p-6 border-t ${isDark ? 'bg-gray-950 border-gray-800' : isSilver ? 'bg-slate-200 border-slate-300' : 'bg-white border-[#EAE1D3]'}`}>
              <div className="relative">
                <input 
                  type="text"
                  value={scholarInput}
                  onChange={(e) => setScholarInput(e.target.value)}
                  placeholder="Ask a question..."
                  className={`w-full pl-4 pr-12 py-4 border-none rounded-2xl text-sm outline-none focus:ring-2 transition-all ${
                     isDark ? 'bg-gray-800 text-white focus:ring-amber-500/50' : 
                     isSilver ? 'bg-slate-100 focus:ring-slate-400' :
                     'bg-[#F5F1E6] focus:ring-[#8B7E66]'
                  }`}
                />
                <button 
                  type="submit"
                  disabled={!scholarInput.trim() || isScholarLoading}
                  className={`absolute right-2 top-2 p-2 rounded-xl transition-colors disabled:opacity-50 ${
                     isDark ? 'bg-amber-600 text-white hover:bg-amber-500' : 'bg-[#8B7E66] text-white hover:bg-[#706552]'
                  }`}
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[10px] text-gray-400 text-center mt-3">Insights provided by AI • Please verify with Scripture</p>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

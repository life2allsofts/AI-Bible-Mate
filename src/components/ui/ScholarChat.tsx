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
}) => {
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
            className="fixed inset-0 bg-[#2D2926]/20 backdrop-blur-[2px]"
          />
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            key="scholar-drawer"
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl flex flex-col"
          >
            <div className="p-6 border-b border-[#EAE1D3] flex justify-between items-center bg-[#FDFCF8]">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#F5F1E6] rounded-xl">
                  <User className="w-5 h-5 text-[#8B7E66]" />
                </div>
                <div>
                  <h3 className="font-serif text-[#4A443D] leading-tight">Biblical Scholar</h3>
                  <p className="text-[10px] uppercase tracking-widest text-[#8B7E66] font-bold">Theological Discussion</p>
                </div>
              </div>
              <button onClick={() => setIsScholarOpen(false)} className="p-2 hover:bg-[#F5F1E6] rounded-full transition-colors">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#FAF8F4]/50">
              {scholarMessages.map((msg, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[85%] p-4 rounded-2xl text-sm ${
                    msg.role === 'user' 
                      ? 'bg-[#8B7E66] text-white rounded-tr-none' 
                      : 'bg-white border border-[#EAE1D3] text-[#4A443D] rounded-tl-none shadow-sm shadow-[#8B7E66]/5'
                  }`}>
                    <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </motion.div>
              ))}
              {isScholarLoading && (
                <div className="flex justify-start">
                  <div className="bg-white border border-[#EAE1D3] p-4 rounded-2xl rounded-tl-none flex gap-2">
                    <div className="w-1.5 h-1.5 bg-[#8B7E66] rounded-full animate-bounce" />
                    <div className="w-1.5 h-1.5 bg-[#8B7E66] rounded-full animate-bounce [animation-delay:0.2s]" />
                    <div className="w-1.5 h-1.5 bg-[#8B7E66] rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              )}
              <div id="scholar-bottom" />
            </div>

            <form onSubmit={handleScholarChat} className="p-6 border-t border-[#EAE1D3] bg-white">
              <div className="relative">
                <input 
                  type="text"
                  value={scholarInput}
                  onChange={(e) => setScholarInput(e.target.value)}
                  placeholder="Ask a question..."
                  className="w-full pl-4 pr-12 py-4 bg-[#F5F1E6] border-none rounded-2xl text-sm focus:ring-2 focus:ring-[#8B7E66] outline-none"
                />
                <button 
                  type="submit"
                  disabled={!scholarInput.trim() || isScholarLoading}
                  className="absolute right-2 top-2 p-2 bg-[#8B7E66] text-white rounded-xl hover:bg-[#706552] transition-colors disabled:opacity-50"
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

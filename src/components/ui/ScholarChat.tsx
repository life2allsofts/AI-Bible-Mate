import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, X, Send, Loader2, History, Plus } from 'lucide-react';
import { ScholarMessage, ChatConversation } from '../../types';

interface ScholarChatProps {
  isScholarOpen: boolean;
  setIsScholarOpen: (open: boolean) => void;
  scholarMessages: ScholarMessage[];
  scholarInput: string;
  setScholarInput: (input: string) => void;
  isScholarLoading: boolean;
  handleScholarChat: (e?: React.FormEvent) => void;
  history?: ChatConversation[];
  onSelectSession?: (session: ChatConversation) => void;
  onNewChat?: () => void;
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
  history = [],
  onSelectSession,
  onNewChat,
  theme
}) => {
  const isDark = theme === 'dark';
  const isSilver = theme === 'silver';
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [showHistory, setShowHistory] = React.useState(false);

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [scholarMessages, isScholarLoading]);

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
              <div className="flex gap-2">
                <button 
                  onClick={() => setShowHistory(!showHistory)} 
                  className={`p-2 rounded-full transition-colors ${showHistory ? (isDark ? 'bg-amber-600/20 text-amber-500' : 'bg-[#8B7E66]/10 text-[#8B7E66]') : 'text-gray-400 hover:bg-gray-800'}`}
                  title="Chat History"
                >
                  <History className="w-5 h-5" />
                </button>
                {onNewChat && (
                   <button 
                   onClick={() => {
                     onNewChat();
                     setShowHistory(false);
                   }} 
                   className={`p-2 rounded-full transition-colors text-gray-400 hover:bg-gray-800`}
                   title="New Chat"
                 >
                   <Plus className="w-5 h-5" />
                 </button>
                )}
                <button 
                  onClick={() => setIsScholarOpen(false)} 
                  className={`p-2 rounded-full transition-colors ${isDark ? 'hover:bg-gray-800' : 'hover:bg-[#F5F1E6]'}`}
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>
            </div>

            <div className={`flex-1 overflow-y-auto p-6 transition-colors relative ${
               isDark ? 'bg-gray-900/50' : isSilver ? 'bg-slate-100/50' : 'bg-[#FAF8F4]/50'
            }`}>
              <AnimatePresence mode="wait">
                {showHistory ? (
                  <motion.div 
                    key="history-panel"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-4"
                  >
                    <h4 className={`text-xs font-bold uppercase tracking-widest ${isDark ? 'text-amber-500/60' : 'text-[#8B7E66]/60'}`}>Past Conversations</h4>
                    {history.length === 0 ? (
                      <div className="text-center py-10 opacity-50">
                        <History className="w-10 h-10 mx-auto mb-2 opacity-20" />
                        <p className="text-sm">No scrolls found in the archives</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {history.map((session) => (
                          <button
                            key={session.id}
                            onClick={() => {
                              onSelectSession?.(session);
                              setShowHistory(false);
                            }}
                            className={`w-full text-left p-4 rounded-xl border transition-all hover:scale-[1.02] active:scale-[0.98] ${
                              isDark 
                                ? 'bg-gray-800/50 border-gray-700 hover:bg-gray-800 hover:border-amber-500/50' 
                                : 'bg-white border-[#EAE1D3] hover:border-[#8B7E66]/50'
                            }`}
                          >
                            <div className="flex justify-between items-start mb-1">
                              <span className={`text-sm font-medium line-clamp-1 ${isDark ? 'text-white' : 'text-[#4A443D]'}`}>{session.title}</span>
                            </div>
                            <div className="flex justify-between items-center text-[10px] opacity-60">
                              <span>{session.messages.length} messages</span>
                              <span>{new Date(session.timestamp).toLocaleDateString()}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </motion.div>
                ) : (
                  <motion.div 
                    key="chat-panel"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="space-y-4"
                  >
                    {scholarMessages.length === 0 && (
                      <div className="flex flex-col items-center justify-center h-full min-h-[300px] text-center opacity-40">
                         <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${isDark ? 'bg-gray-800' : 'bg-[#F5F1E6]'}`}>
                           <User className="w-8 h-8" />
                         </div>
                         <h4 className="font-serif text-lg">The Scholar awaits</h4>
                         <p className="text-sm max-w-[200px]">Ask about the mysteries of the word or clarify a question.</p>
                      </div>
                    )}
                    {scholarMessages.map((msg, i) => (
                      <motion.div 
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`max-w-[85%] p-4 rounded-2xl text-sm ${
                          msg.role === 'user' 
                            ? (isDark ? 'bg-amber-700 text-white rounded-tr-none shadow-md' : isSilver ? 'bg-slate-600 text-white rounded-tr-none shadow-md' : 'bg-[#8B7E66] text-white rounded-tr-none shadow-md') 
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
                    <AnimatePresence mode="popLayout">
                      {isScholarLoading && (
                        <motion.div 
                          key="scholar-loading"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="flex justify-start"
                        >
                          <div className={`p-4 rounded-2xl rounded-tl-none text-sm italic flex items-center gap-3 border shadow-sm ${
                            isDark ? 'bg-gray-800 border-gray-700 text-gray-400' : 
                            isSilver ? 'bg-slate-200 border-slate-300 text-slate-700' : 
                            'bg-white border-[#EAE1D3] text-[#8B7E66]'
                          }`}>
                            <div className="flex gap-1 shrink-0">
                              <div className={`w-1 h-1 rounded-full animate-bounce ${isDark ? 'bg-amber-500' : 'bg-[#8B7E66]'}`} />
                              <div className={`w-1 h-1 rounded-full animate-bounce [animation-delay:0.2s] ${isDark ? 'bg-amber-500' : 'bg-[#8B7E66]'}`} />
                              <div className={`w-1 h-1 rounded-full animate-bounce [animation-delay:0.4s] ${isDark ? 'bg-amber-500' : 'bg-[#8B7E66]'}`} />
                            </div>
                            <span className="flex items-center gap-2">
                              Searching the scrolls...
                            </span>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                )}
              </AnimatePresence>
              <div ref={scrollRef} id="scholar-bottom" />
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

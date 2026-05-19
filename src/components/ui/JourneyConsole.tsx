import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HelpCircle, BarChart3, BookOpen, Trophy, Mail, X } from 'lucide-react';
import { UserStats, Bookmark, Achievement, Prayer } from '../../types';

interface JourneyConsoleProps {
  isMenuOpen: boolean;
  setIsMenuOpen: (open: boolean) => void;
  activeTab: 'help' | 'stats' | 'bookmarks' | 'achievements' | 'prayers';
  setActiveTab: (tab: 'help' | 'stats' | 'bookmarks' | 'achievements' | 'prayers') => void;
  stats: UserStats;
  bookmarks: Bookmark[];
  achievements: Achievement[];
  prayers: Prayer[];
  setPrayers: (prayers: Prayer[]) => void;
  toggleBookmark: (ref: string, text: string) => void;
  onBookmarkClick: (bookmark: Bookmark) => void;
  theme: 'light' | 'silver' | 'dark';
}

/**
 * JourneyConsole modal component providing access to help, stats, bookmarks, achievements, and prayers.
 */
export const JourneyConsole: React.FC<JourneyConsoleProps> = ({
  isMenuOpen,
  setIsMenuOpen,
  activeTab,
  setActiveTab,
  stats,
  bookmarks,
  achievements,
  prayers,
  setPrayers,
  toggleBookmark,
  onBookmarkClick,
  theme
}) => {
  const isDark = theme === 'dark';
  const isSilver = theme === 'silver';

  return (
    <AnimatePresence>
      {isMenuOpen && (
        <motion.div 
          key="journey-console-root"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className={`fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6 backdrop-blur-sm ${
             isDark ? 'bg-black/60' : 'bg-[#2D2926]/40'
          }`}
        >
          <motion.div 
            key="journey-console-content"
            initial={{ scale: 0.95, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 20 }}
            className={`w-full max-w-2xl rounded-3xl sm:rounded-[2.5rem] shadow-2xl p-5 sm:p-10 max-h-[90vh] overflow-y-auto transition-colors relative ${
               isDark ? 'bg-gray-900 border border-gray-800' : isSilver ? 'bg-slate-50 border border-slate-200' : 'bg-white'
            }`}
          >
            <button 
              onClick={() => setIsMenuOpen(false)} 
              className={`absolute top-4 right-4 p-2 rounded-full transition-colors z-10 ${isDark ? 'hover:bg-gray-800' : 'hover:bg-[#F5F1E6]'}`}
              aria-label="Close Journey Console"
            >
              <X className="w-6 h-6 text-gray-400" />
            </button>

            <div className="flex flex-col mb-8 pr-8">
              <h2 className={`text-2xl sm:text-3xl font-serif ${isDark ? 'text-white' : 'text-[#4A443D]'}`}>Journey Console</h2>
              <div className="flex gap-2 sm:gap-4 mt-4 overflow-x-auto pb-2 scrollbar-hide -mx-1 px-1">
                  {[
                    { id: 'help', label: 'Help', icon: <HelpCircle className="w-4 h-4" /> },
                    { id: 'stats', label: 'Stats', icon: <BarChart3 className="w-4 h-4" /> },
                    { id: 'bookmarks', label: 'Verses', icon: <BookOpen className="w-4 h-4" /> },
                    { id: 'achievements', label: 'Awards', icon: <Trophy className="w-4 h-4" /> },
                    { id: 'prayers', label: 'Prayers', icon: <Mail className="w-4 h-4" /> }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                        activeTab === tab.id 
                          ? (isDark ? 'bg-amber-600 text-white shadow-md' : isSilver ? 'bg-slate-600 text-white shadow-md' : 'bg-[#8B7E66] text-white shadow-md') 
                          : (isDark ? 'bg-gray-800 text-gray-500 hover:bg-gray-700' : isSilver ? 'bg-slate-200 text-slate-600 hover:bg-slate-300' : 'bg-[#F5F1E6] text-[#8B7E66] hover:bg-[#EAE1D3]')
                      }`}
                    >
                      {tab.icon}
                      {tab.label}
                    </button>
                  ))}
                </div>
            </div>

            <div className="space-y-10">
              {activeTab === 'help' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-10">
                  <section>
                    <h3 className={`flex items-center gap-2 text-xs font-bold uppercase tracking-widest mb-4 ${isDark ? 'text-amber-500/60' : 'text-[#8B7E66]'}`}>
                      Quick Start Tutorial
                    </h3>
                    <div className="grid gap-3">
                      {[
                        { title: "Select Category", body: "Focus your study on specific parts of the Bible like the Gospels or Paul's Letters." },
                        { title: "Adjust Difficulty", body: "From Easy (foundational knowledge) to Expert (deep theology and obscure references)." },
                        { title: "Use Hints", body: "Stuck? Click the lightbulb for a nudge. It won't cost you anything but your pride!" },
                        { title: "Daily Challenge", body: "Complete the unique daily question to build your streak and stay consistent." }
                      ].map((step, i) => (
                        <div key={i} className={`p-4 rounded-2xl border ${
                           isDark ? 'bg-gray-800 border-gray-700' : isSilver ? 'bg-slate-100 border-slate-200' : 'bg-[#F5F1E6] border-[#EAE1D3]'
                        }`}>
                          <p className={`font-bold text-sm mb-1 ${isDark ? 'text-white' : 'text-[#4A443D]'}`}>{step.title}</p>
                          <p className={`text-xs leading-relaxed ${isDark ? 'text-gray-500' : 'text-[#6B6158]'}`}>{step.body}</p>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section>
                    <h3 className={`flex items-center gap-2 text-xs font-bold uppercase tracking-widest mb-4 ${isDark ? 'text-amber-500/60' : 'text-[#8B7E66]'}`}>
                      Frequently Asked Questions
                    </h3>
                    <div className="space-y-6">
                      {[
                        { q: "How do I level up?", a: "Score 70% or higher correctly on any level set to unlock the next one. Achievement verses are unlocked upon completion!" },
                        { q: "What are categories?", a: "Categories allow you to filter the AI-generated questions to specific Biblical sections. 'All' will take from the entire Bible." },
                        { q: "Does difficulty affect the level progression?", a: "No, difficulty only changes the complexity and depth of the 10 questions in your current session." },
                        { q: "What is the streak counter?", a: "The streak counter shown next to the Daily Challenge tracks how many consecutive days you've completed the daily question." }
                      ].map((faq, i) => (
                        <div key={i}>
                          <p className={`font-bold text-sm mb-1 ${isDark ? 'text-white' : 'text-[#4A443D]'}`}>Q: {faq.q}</p>
                          <p className={`text-sm leading-relaxed ${isDark ? 'text-gray-500' : 'text-[#6B6158]'}`}>{faq.a}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                </motion.div>
              )}

              {activeTab === 'stats' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className={`p-6 border rounded-[2rem] text-center ${
                       isDark ? 'bg-gray-800 border-gray-700' : isSilver ? 'bg-slate-100 border-slate-300' : 'bg-[#FDFCF8] border-[#EAE1D3]'
                    }`}>
                      <p className={`text-3xl font-serif ${isDark ? 'text-white' : 'text-[#4A443D]'}`}>{stats.totalQuestions}</p>
                      <p className={`text-[10px] font-bold uppercase tracking-widest ${isDark ? 'text-amber-500/60' : isSilver ? 'text-slate-500' : 'text-[#8B7E66]'}`}>Questions</p>
                    </div>
                    <div className={`p-6 border rounded-[2rem] text-center ${
                       isDark ? 'bg-gray-800 border-gray-700' : isSilver ? 'bg-slate-100 border-slate-300' : 'bg-[#FDFCF8] border-[#EAE1D3]'
                    }`}>
                      <p className={`text-3xl font-serif ${isDark ? 'text-amber-500' : isSilver ? 'text-slate-700' : 'text-[#8B7E66]'}`}>{stats.totalQuestions > 0 ? Math.round((stats.totalCorrect / stats.totalQuestions) * 100) : 0}%</p>
                      <p className={`text-[10px] font-bold uppercase tracking-widest ${isDark ? 'text-amber-500/60' : isSilver ? 'text-slate-500' : 'text-[#8B7E66]'}`}>Accuracy</p>
                    </div>
                  </div>
                  <div>
                    <h4 className={`text-xs font-bold uppercase tracking-widest mb-4 ${isDark ? 'text-amber-500/60' : 'text-[#8B7E66]'}`}>Category Breakdown</h4>
                    <div className="space-y-3">
                      {Object.entries(stats.categoryStats).map(([cat, val]) => {
                        const stat = val as { total: number; correct: number };
                        return (
                          <div key={cat} className="space-y-1">
                            <div className={`flex justify-between text-xs font-bold ${isDark ? 'text-gray-300' : 'text-[#4A443D]'}`}>
                              <span>{cat}</span>
                              <span>{stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0}%</span>
                            </div>
                            <div className={`h-1.5 w-full rounded-full overflow-hidden ${isDark ? 'bg-gray-800' : isSilver ? 'bg-slate-200' : 'bg-[#F5F1E6]'}`}>
                              <div className={`h-full ${isDark ? 'bg-amber-600' : isSilver ? 'bg-slate-500' : 'bg-[#8B7E66]'}`} style={{ width: `${stat.total > 0 ? (stat.correct / stat.total) * 100 : 0}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'bookmarks' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                  {bookmarks.length === 0 ? (
                    <div className="text-center py-12 text-gray-400">
                      <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-20" />
                      <p>No verses bookmarked yet. Select "Read Full Passage" during a quiz and tap the bookmark icon to save one!</p>
                    </div>
                  ) : (
                    bookmarks.map((b) => (
                      <div 
                        key={b.ref} 
                        className={`p-6 border rounded-[2rem] relative group cursor-pointer transition-all ${
                           isDark ? 'bg-gray-800 border-gray-700 hover:border-amber-600' : 
                           isSilver ? 'bg-slate-100 border-slate-300 hover:border-slate-500' :
                           'bg-[#FDFCF8] border-[#EAE1D3] hover:border-[#8B7E66]'
                        }`}
                        onClick={() => onBookmarkClick(b)}
                      >
                        <p className={`text-xs font-bold mb-2 uppercase tracking-widest ${isDark ? 'text-amber-500/60' : 'text-[#8B7E66]'}`}>{b.ref}</p>
                        <p className={`text-sm font-serif leading-relaxed italic ${isDark ? 'text-gray-300' : 'text-[#4A443D]'}`}>"{b.text}"</p>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleBookmark(b.ref, b.text);
                          }}
                          className={`absolute top-4 right-4 transition-colors ${isDark ? 'text-red-900/60 hover:text-red-500' : 'text-red-300 hover:text-red-500'}`}
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </motion.div>
              )}

              {activeTab === 'achievements' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {achievements.map((ach) => (
                    <div 
                      key={ach.id} 
                      className={`p-6 rounded-[2rem] border transition-all ${
                        ach.unlocked 
                          ? (isDark ? 'bg-gray-800 border-amber-600 shadow-sm' : 'bg-white border-[#8B7E66] shadow-sm') 
                          : (isDark ? 'bg-gray-950 border-gray-800 grayscale opacity-30' : 'bg-gray-50 border-gray-200 grayscale opacity-50')
                      }`}
                    >
                      <div className="text-3xl mb-2">{ach.icon}</div>
                      <p className={`font-bold text-xs mb-1 uppercase tracking-wider ${isDark ? 'text-white' : 'text-[#4A443D]'}`}>{ach.title}</p>
                      <p className={`text-[10px] leading-tight ${isDark ? 'text-gray-600' : 'text-[#6B6158]'}`}>{ach.description}</p>
                    </div>
                  ))}
                </motion.div>
              )}

              {activeTab === 'prayers' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                  <div className={`p-6 rounded-[2rem] border ${
                     isDark ? 'bg-gray-800 border-gray-700' : 'bg-[#F5F1E6] border-[#EAE1D3]'
                  }`}>
                    <h4 className={`text-xs font-bold uppercase tracking-widest mb-4 ${isDark ? 'text-amber-500/60' : 'text-[#8B7E66]'}`}>Add a Prayer Note</h4>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        id="new-prayer"
                        placeholder="What is on your heart today?"
                        className={`flex-1 px-4 py-2 rounded-xl text-sm border outline-none focus:ring-1 transition-all ${
                           isDark ? 'bg-gray-900 text-white border-gray-800 focus:ring-amber-500' : 'bg-white border-[#EAE1D3] focus:ring-[#8B7E66]'
                        }`}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            const input = e.currentTarget;
                            if (!input.value.trim()) return;
                            const newPrayer = { id: Date.now().toString(), text: input.value, date: new Date().toLocaleDateString() };
                            const updated = [newPrayer, ...prayers];
                            setPrayers(updated);
                            localStorage.setItem('bible-quiz-prayers', JSON.stringify(updated));
                            input.value = '';
                          }
                        }}
                      />
                    </div>
                    <p className={`text-[10px] mt-2 ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>Press Enter to save your note.</p>
                  </div>
                  <div className="space-y-3">
                    {prayers.map(p => (
                      <div key={p.id} className={`p-4 border rounded-2xl flex justify-between items-start group transition-colors ${
                         isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-[#EAE1D3]'
                      }`}>
                        <div>
                          <p className={`text-xs font-bold mb-1 ${isDark ? 'text-amber-500/60' : 'text-[#8B7E66]'}`}>{p.date}</p>
                          <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-[#4A443D]'}`}>{p.text}</p>
                        </div>
                        <button 
                          onClick={() => {
                            const updated = prayers.filter(pr => pr.id !== p.id);
                            setPrayers(updated);
                            localStorage.setItem('bible-quiz-prayers', JSON.stringify(updated));
                          }}
                          className="text-gray-300 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              <section className="pt-6 border-t border-[#EAE1D3] flex flex-col sm:flex-row justify-between gap-6">
                <div className="space-y-4">
                  <h3 className={`text-xs font-bold uppercase tracking-widest ${isDark ? 'text-amber-500/60' : 'text-[#8B7E66]'}`}>About This App</h3>
                  <p className={`text-xs max-w-xs leading-relaxed ${isDark ? 'text-gray-600' : 'text-[#6B6158]'}`}>
                    Built as a capstone project for the Google AI Professional Certificate, demonstrating the integration of generative AI with interactive educational experiences.
                  </p>
                </div>
                <div className="space-y-4">
                  <h3 className={`text-xs font-bold uppercase tracking-widest ${isDark ? 'text-amber-500/60' : 'text-[#8B7E66]'}`}>Contact</h3>
                  <a href="mailto:itasofts@gmail.com" className={`flex items-center gap-2 text-sm font-bold hover:underline ${isDark ? 'text-amber-500/60' : 'text-[#8B7E66]'}`}>
                    <Mail className="w-4 h-4" /> itasofts@gmail.com
                  </a>
                </div>
              </section>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default JourneyConsole;
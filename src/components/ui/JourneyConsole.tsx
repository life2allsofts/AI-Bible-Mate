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
}) => {
  return (
    <AnimatePresence>
      {isMenuOpen && (
        <motion.div 
          key="journey-console-root"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6 bg-[#2D2926]/40 backdrop-blur-sm"
        >
          <motion.div 
            key="journey-console-content"
            initial={{ scale: 0.95, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 20 }}
            className="w-full max-w-2xl bg-white rounded-[2.5rem] shadow-2xl p-6 sm:p-10 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-start mb-8">
              <div className="flex-1">
                <h2 className="text-3xl font-serif text-[#4A443D]">Journey Console</h2>
                <div className="flex gap-4 mt-4 overflow-x-auto pb-2 scrollbar-hide">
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
                          ? 'bg-[#8B7E66] text-white shadow-md' 
                          : 'bg-[#F5F1E6] text-[#8B7E66] hover:bg-[#EAE1D3]'
                      }`}
                    >
                      {tab.icon}
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
              <button onClick={() => setIsMenuOpen(false)} className="p-2 hover:bg-[#F5F1E6] rounded-full transition-colors ml-4">
                <X className="w-6 h-6 text-gray-400" />
              </button>
            </div>

            <div className="space-y-10">
              {activeTab === 'help' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-10">
                  <section>
                    <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#8B7E66] mb-4">
                      Quick Start Tutorial
                    </h3>
                    <div className="grid gap-3">
                      {[
                        { title: "Select Category", body: "Focus your study on specific parts of the Bible like the Gospels or Paul's Letters." },
                        { title: "Adjust Difficulty", body: "From Easy (foundational knowledge) to Expert (deep theology and obscure references)." },
                        { title: "Use Hints", body: "Stuck? Click the lightbulb for a nudge. It won't cost you anything but your pride!" },
                        { title: "Daily Challenge", body: "Complete the unique daily question to build your streak and stay consistent." }
                      ].map((step, i) => (
                        <div key={i} className="p-4 bg-[#F5F1E6] rounded-2xl border border-[#EAE1D3]">
                          <p className="font-bold text-[#4A443D] text-sm mb-1">{step.title}</p>
                          <p className="text-xs text-[#6B6158] leading-relaxed">{step.body}</p>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section>
                    <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#8B7E66] mb-4">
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
                          <p className="font-bold text-[#4A443D] text-sm mb-1">Q: {faq.q}</p>
                          <p className="text-sm text-[#6B6158] leading-relaxed">{faq.a}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                </motion.div>
              )}

              {activeTab === 'stats' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-6 bg-[#FDFCF8] border border-[#EAE1D3] rounded-[2rem] text-center">
                      <p className="text-3xl font-serif text-[#4A443D]">{stats.totalQuestions}</p>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-[#8B7E66]">Questions</p>
                    </div>
                    <div className="p-6 bg-[#FDFCF8] border border-[#EAE1D3] rounded-[2rem] text-center">
                      <p className="text-3xl font-serif text-[#8B7E66]">{stats.totalQuestions > 0 ? Math.round((stats.totalCorrect / stats.totalQuestions) * 100) : 0}%</p>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-[#8B7E66]">Accuracy</p>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-widest text-[#8B7E66] mb-4">Category Breakdown</h4>
                    <div className="space-y-3">
                      {Object.entries(stats.categoryStats).map(([cat, val]) => {
                        const stat = val as { total: number; correct: number };
                        return (
                          <div key={cat} className="space-y-1">
                            <div className="flex justify-between text-xs font-bold text-[#4A443D]">
                              <span>{cat}</span>
                              <span>{stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0}%</span>
                            </div>
                            <div className="h-1.5 w-full bg-[#F5F1E6] rounded-full overflow-hidden">
                              <div className="h-full bg-[#8B7E66]" style={{ width: `${stat.total > 0 ? (stat.correct / stat.total) * 100 : 0}%` }} />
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
                        className="p-6 bg-[#FDFCF8] border border-[#EAE1D3] rounded-[2rem] relative group cursor-pointer hover:border-[#8B7E66] transition-all"
                        onClick={() => onBookmarkClick(b)}
                      >
                        <p className="text-xs font-bold text-[#8B7E66] mb-2 uppercase tracking-widest">{b.ref}</p>
                        <p className="text-sm font-serif leading-relaxed text-[#4A443D] italic">"{b.text}"</p>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleBookmark(b.ref, b.text);
                          }}
                          className="absolute top-4 right-4 text-red-300 hover:text-red-500 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </motion.div>
              )}

              {activeTab === 'achievements' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 gap-4">
                  {achievements.map((ach) => (
                    <div 
                      key={ach.id} 
                      className={`p-6 rounded-[2rem] border transition-all ${
                        ach.unlocked ? 'bg-white border-[#8B7E66] shadow-sm' : 'bg-gray-50 border-gray-200 grayscale opacity-50'
                      }`}
                    >
                      <div className="text-3xl mb-2">{ach.icon}</div>
                      <p className="font-bold text-[#4A443D] text-xs mb-1 uppercase tracking-wider">{ach.title}</p>
                      <p className="text-[10px] text-[#6B6158] leading-tight">{ach.description}</p>
                    </div>
                  ))}
                </motion.div>
              )}

              {activeTab === 'prayers' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                  <div className="p-6 bg-[#F5F1E6] rounded-[2rem] border border-[#EAE1D3]">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-[#8B7E66] mb-4">Add a Prayer Note</h4>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        id="new-prayer"
                        placeholder="What is on your heart today?"
                        className="flex-1 bg-white px-4 py-2 rounded-xl text-sm border border-[#EAE1D3] focus:outline-none focus:ring-1 focus:ring-[#8B7E66]"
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
                    <p className="text-[10px] text-gray-400 mt-2">Press Enter to save your note.</p>
                  </div>
                  <div className="space-y-3">
                    {prayers.map(p => (
                      <div key={p.id} className="p-4 bg-white border border-[#EAE1D3] rounded-2xl flex justify-between items-start group">
                        <div>
                          <p className="text-xs text-[#8B7E66] font-bold mb-1">{p.date}</p>
                          <p className="text-sm text-[#4A443D]">{p.text}</p>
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
                  <h3 className="text-xs font-bold uppercase tracking-widest text-[#8B7E66]">About This App</h3>
                  <p className="text-xs text-[#6B6158] max-w-xs leading-relaxed">
                    Built as a capstone project for the Google AI Professional Certificate, demonstrating the integration of generative AI with interactive educational experiences.
                  </p>
                </div>
                <div className="space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-[#8B7E66]">Contact</h3>
                  <a href="mailto:itasofts@gmail.com" className="flex items-center gap-2 text-sm font-bold text-[#8B7E66] hover:underline">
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

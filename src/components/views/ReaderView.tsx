import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Search, ChevronRight, Loader2, Trophy, Speaker, BookOpen, History, Clock, Type, Minus, Plus, Columns } from 'lucide-react';
import { ALL_BOOKS } from '../../bibleData';
import { Verse, Bookmark, SearchHistoryItem, ReadingHistoryItem } from '../../types/index';

interface ReaderViewProps {
  readerBook: string | null;
  readerChapter: number | null;
  readerVerses: Verse[];
  highlightedVerse: number | null;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  searchResults: {reference: string, text: string}[];
  isSearching: boolean;
  passageLoading: boolean;
  error: string | null;
  setError: (err: string | null) => void;
  isSelectingVerse: boolean;
  setIsSelectingVerse: (v: boolean) => void;
  isSelectingBook: boolean;
  setIsSelectingBook: (b: boolean) => void;
  handleBibleSearch: (e: React.FormEvent) => void;
  fetchChapter: (book: string, chapter: number) => void;
  fetchChapterQuestions: (book: string, chapter: number) => void;
  toggleBookmark: (ref: string, text: string) => void;
  bookmarks: Bookmark[];
  setHighlightedVerse: (v: number | null) => void;
  setView: (v: 'hub' | 'quiz' | 'reader' | 'study') => void;
  setReaderBook: (v: string | null) => void;
  setReaderChapter: (v: number | null) => void;
  setSearchResults: (v: {reference: string, text: string}[]) => void;
  searchHistory: SearchHistoryItem[];
  readingHistory: ReadingHistoryItem[];
  theme: 'light' | 'silver' | 'dark';
  selectedBible: 'kjv' | 'web' | 'ewe';
  onBibleSelectionClick?: () => void;
  onOpenSideBySide?: () => void;
}

export const ReaderView: React.FC<ReaderViewProps> = ({
  readerBook, readerChapter, readerVerses, highlightedVerse, searchQuery, setSearchQuery,
  searchResults, isSearching, passageLoading, error, setError, isSelectingVerse, setIsSelectingVerse,
  isSelectingBook, setIsSelectingBook, handleBibleSearch, fetchChapter, 
  fetchChapterQuestions, toggleBookmark, bookmarks, setHighlightedVerse,
  setView, setReaderBook, setReaderChapter, setSearchResults,
  searchHistory, readingHistory,
  theme,
  selectedBible,
  onBibleSelectionClick,
  onOpenSideBySide
}) => {
  const isDark = theme === 'dark';
  const isSilver = theme === 'silver';
  
  const [fontSize, setFontSize] = useState(18); // Default 18px

  const speak = (text: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <>
      {/* FIXED HEADER SYSTEM */}
      <div className={`fixed top-0 left-0 right-0 z-50 transition-colors backdrop-blur-md border-b ${
        isDark ? 'bg-gray-950/95 border-gray-800' : 
        isSilver ? 'bg-slate-50/95 border-slate-200' : 
        'bg-[#FAF8F4]/95 border-[#EAE1D3]'
      }`}>
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          {/* Row 1: Primary Navigation */}
          <div className="flex justify-between items-center py-3 sm:py-4">
            <button onClick={() => setView('hub')} className={`flex items-center gap-2 text-[10px] sm:text-xs font-bold uppercase tracking-widest hover:underline ${
              isDark ? 'text-gray-400' : 'text-[#8B7E66]'
            }`}>
              <X className="w-4 h-4" /> <span className="hidden xs:inline">Exit Reader</span>
            </button>
            <div className="flex items-center gap-2 sm:gap-4">
              {/* Side by Side Button */}
              {onOpenSideBySide && (
                <button
                  onClick={onOpenSideBySide}
                  className={`p-2 rounded-full transition-colors ${
                    isDark ? 'hover:bg-gray-800 text-gray-400' : 'hover:bg-[#F5F1E6] text-[#8B7E66]'
                  }`}
                  title="Side by Side Reading"
                >
                  <Columns className="w-5 h-5" />
                </button>
              )}
              
              {/* Zoom Controls */}
              <div className={`flex items-center border rounded-full px-2 py-1 ${isDark ? 'border-gray-800 bg-gray-900' : 'border-[#EAE1D3] bg-white'}`}>
                <button 
                  onClick={() => setFontSize(f => Math.max(12, f - 2))}
                  className={`p-1 hover:bg-gray-200/20 rounded-full ${isDark ? 'text-gray-400' : 'text-[#8B7E66]'}`}
                >
                  <Minus className="w-3 h-3" />
                </button>
                <div className={`px-2 flex items-center gap-1 ${isDark ? 'text-gray-400' : 'text-[#8B7E66]'}`}>
                  <Type className="w-3 h-3" />
                  <span className="text-[10px] font-bold">{fontSize}</span>
                </div>
                <button 
                  onClick={() => setFontSize(f => Math.min(36, f + 2))}
                  className={`p-1 hover:bg-gray-200/20 rounded-full ${isDark ? 'text-gray-400' : 'text-[#8B7E66]'}`}
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>

              <form onSubmit={handleBibleSearch} className="relative">
                <input 
                  type="text" 
                  placeholder="Search..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`pl-8 pr-4 py-1.5 border rounded-full text-xs focus:outline-none focus:ring-1 transition-all w-24 sm:w-48 sm:focus:w-64 ${
                    isDark ? 'bg-gray-900 border-gray-800 text-white focus:ring-gray-700' : 
                    isSilver ? 'bg-slate-100 border-slate-300 focus:ring-slate-500' :
                    'bg-white border-[#EAE1D3] focus:ring-[#8B7E66]'
                  }`}
                />
                <Search className="w-3 h-3 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              </form>
            </div>
          </div>

          {/* Row 2: Secondary Chapter Controls (Appears when reading a chapter) */}
          {readerBook && readerChapter && !isSelectingVerse && !isSelectingBook && !passageLoading && (
            <div className="pb-4 pt-2 flex items-center justify-between gap-4 overflow-x-auto no-scrollbar">
              <div className="flex items-center gap-3 shrink-0">
                <button onClick={() => { setReaderChapter(null); setIsSelectingVerse(false); }} className={`p-1 rounded-full ${isDark ? 'hover:bg-gray-800' : 'hover:bg-[#F5F1E6]'}`}>
                  <ChevronRight className={`w-4 h-4 rotate-180 ${isDark ? 'text-white' : ''}`} />
                </button>
                <div className="flex items-center gap-2">
                  <div className="flex items-center">
                    <button 
                      onClick={() => setIsSelectingBook(true)}
                      className={`font-serif text-lg transition-colors flex items-center gap-1 ${isDark ? 'text-white hover:text-amber-400' : 'hover:text-amber-600'}`}
                      title="Change Book"
                    >
                      {readerBook}
                    </button>
                    <span className={`font-serif text-lg ml-1 ${isDark ? 'text-white' : ''}`}>{readerChapter}</span>
                  </div>
                  <button 
                    onClick={onBibleSelectionClick}
                    className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md hover:scale-105 active:scale-95 transition-all flex items-center gap-1 ${
                      isDark ? 'bg-amber-950/40 text-amber-400 border border-amber-900/30' : 'bg-[#FAF8F4] text-[#8B7E66] border border-[#EAE1D3]'
                    }`}
                    title="Change Bible Translation"
                  >
                    {selectedBible === 'ewe' ? 'Ewe' : selectedBible.toUpperCase()}
                  </button>
                </div>
              </div>
              
              <div className="flex items-center gap-2 shrink-0">
                <button 
                  onClick={() => setIsSelectingVerse(true)}
                  className={`text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full border transition-colors ${
                     isDark ? 'text-amber-400 bg-amber-900/20 border-amber-900/50 hover:bg-amber-900/40' : 'text-amber-600 bg-amber-50 border-amber-100 hover:bg-amber-100'
                  }`}
                >
                  Verse Select
                </button>
                <button 
                  onClick={() => fetchChapterQuestions(readerBook, readerChapter)}
                  className={`text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full border transition-colors flex items-center gap-1 ${
                     isDark ? 'text-indigo-400 bg-indigo-900/20 border-indigo-900/50 hover:bg-indigo-900/40' : 'text-indigo-600 bg-indigo-50 border-indigo-100 hover:bg-indigo-100'
                  }`}
                  title="Quiz on this Chapter"
                >
                  <Trophy className="w-3 h-3" />
                  <span className="hidden sm:inline">Test Knowledge</span>
                  <span className="sm:hidden">Test</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        className="space-y-8"
      >
        {/* Dynamic Spacer for fixed header */}
        <div className={readerBook && readerChapter && !isSelectingVerse && !isSelectingBook ? "h-32" : "h-16"} />


      {/* Search History Overlay (Contextual) */}
      {!searchResults.length && searchQuery.length > 0 && searchHistory.length > 0 && (
        <div className={`mt-2 p-4 rounded-2xl border shadow-lg ${
          isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-[#EAE1D3]'
        }`}>
          <div className="flex items-center gap-2 mb-3 opacity-60">
            <History className="w-3.5 h-3.5" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Recent Searches</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {searchHistory.map((item, i) => (
              <button 
                key={`${item.query}-${i}`}
                onClick={() => {
                  setSearchQuery(item.query);
                  handleBibleSearch({ preventDefault: () => {} } as any);
                }}
                className={`px-3 py-1.5 rounded-full text-[11px] border transition-all ${
                  isDark ? 'bg-gray-800 border-gray-700 hover:border-amber-500' : 'bg-[#FDFCF8] border-[#EAE1D3] hover:border-[#8B7E66]'
                }`}
              >
                {item.query}
              </button>
            ))}
          </div>
        </div>
      )}

      {error && (
        <div className={`p-4 border rounded-2xl text-xs flex justify-between items-center ${
          isDark ? 'bg-red-900/20 border-red-900/50 text-red-200' : 'bg-red-50 border-red-100 text-red-700'
        }`}>
          <p>{error}</p>
          <button onClick={() => setError(null)}><X className="w-4 h-4" /></button>
        </div>
      )}

      {searchResults.length > 0 && searchQuery && (
        <div className={`rounded-3xl border p-8 space-y-6 ${
          isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-[#EAE1D3]'
        }`}>
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-serif">Search Results</h3>
            <button onClick={() => setSearchResults([])} className="text-xs font-bold uppercase">Clear</button>
          </div>
          <div className="space-y-6 max-h-[50vh] overflow-y-auto pr-4 scrollbar-hide">
            {searchResults.map((res, i) => (
              <div 
                key={`${res.reference}-${i}`} 
                className={`space-y-2 border-b border-dashed pb-4 last:border-0 cursor-pointer p-2 rounded-xl transition-colors ${
                  isDark ? 'border-gray-800 hover:bg-gray-800' : 'border-[#EAE1D3] hover:bg-[#F5F1E6]/30'
                }`}
                onClick={() => {
                  const match = res.reference.match(/^(.+)\s+(\d+):(\d+)$/);
                  if (match) {
                    const [_, book, chapter, verse] = match;
                    const chNum = parseInt(chapter);
                    const vNum = parseInt(verse);
                    setReaderBook(book);
                    setReaderChapter(chNum);
                    setIsSelectingVerse(false);
                    setHighlightedVerse(vNum);
                    fetchChapter(book, chNum);
                    setSearchResults([]);
                    setTimeout(() => {
                      document.getElementById(`v-${vNum}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }, 500);
                  }
                }}
              >
                <p className={`text-xs font-bold uppercase tracking-widest ${isDark ? 'text-gray-400' : 'text-[#8B7E66]'}`}>{res.reference}</p>
                <p className="text-sm font-serif leading-relaxed italic">"{res.text}"</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {passageLoading && (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className={`w-8 h-8 animate-spin ${isDark ? 'text-gray-600' : 'text-[#8B7E66]'}`} />
          <p className={`text-xs font-bold uppercase tracking-widest ${isDark ? 'text-gray-600' : 'text-[#8B7E66]'}`}>Opening the scrolls...</p>
        </div>
      )}

      {!passageLoading && !readerBook && (
        <div className="space-y-8">
          {readingHistory.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 opacity-60">
                <Clock className="w-4 h-4" />
                <h3 className="text-xs font-bold uppercase tracking-[0.2em]">Recently Scanned</h3>
              </div>
              <div className="flex gap-4 overflow-x-auto no-scrollbar py-2 -mx-2 px-2">
                {readingHistory.map((item, i) => (
                  <button
                    key={`${item.book}-${item.chapter}-${i}`}
                    onClick={() => fetchChapter(item.book, item.chapter)}
                    className={`flex-shrink-0 p-4 rounded-2xl border text-left min-w-[140px] transition-all hover:scale-[1.02] active:scale-[0.98] ${
                      isDark ? 'bg-gray-800/50 border-gray-700 hover:border-amber-500/50' : 'bg-white border-[#EAE1D3] hover:border-[#8B7E66]/50 shadow-sm'
                    }`}
                  >
                    <p className={`text-sm font-serif mb-1 ${isDark ? 'text-white' : 'text-[#4A443D]'}`}>{item.book} {item.chapter}</p>
                    <p className="text-[10px] opacity-60 uppercase tracking-tighter">
                      {new Date(item.timestamp).toLocaleDateString()}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-4">
             <div className="flex items-center gap-2 opacity-60">
                <BookOpen className="w-4 h-4" />
                <h3 className="text-xs font-bold uppercase tracking-[0.2em]">The library</h3>
              </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {ALL_BOOKS.map((book) => (
                <button 
                  key={book.name}
                  onClick={() => {
                    setReaderBook(book.name);
                    setReaderChapter(null);
                  }}
                  className={`p-4 border rounded-2xl text-center transition-all group ${
                    isDark ? 'bg-gray-900 border-gray-800 hover:border-gray-600 hover:bg-gray-800' : 
                    isSilver ? 'bg-slate-100 border-slate-300 hover:border-slate-500' :
                    'bg-white border-[#EAE1D3] hover:border-[#8B7E66] hover:bg-[#FDFCF8]'
                  }`}
                >
                  <p className={`text-sm font-bold group-hover:text-[#8B7E66] transition-colors ${isDark ? 'text-white' : isSilver ? 'text-slate-800' : 'text-[#4A443D]'}`}>{book.name}</p>
                  <p className="text-[10px] text-gray-400 uppercase tracking-tighter">{book.chapters} Chapters</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {readerBook && !readerChapter && !isSelectingBook && (
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <button onClick={() => setReaderBook(null)} className={isDark ? 'text-gray-400' : 'text-[#8B7E66]'}>
              <ChevronRight className="w-5 h-5 rotate-180" />
            </button>
            <button 
              onClick={() => setIsSelectingBook(true)}
              className={`text-3xl font-serif transition-colors ${isDark ? 'text-white hover:text-amber-400' : 'hover:text-amber-600'}`}
            >
              {readerBook}
            </button>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
            {Array.from({ length: ALL_BOOKS.find(b => b.name === readerBook)?.chapters || 0 }).map((_, i) => (
              <button 
                key={i}
                onClick={() => {
                  fetchChapter(readerBook, i + 1);
                  setIsSelectingVerse(true);
                }}
                className={`aspect-square flex items-center justify-center border rounded-xl text-sm font-medium transition-all ${
                  isDark ? 'bg-gray-900 border-gray-800 hover:border-gray-600 hover:bg-gray-800 text-white' : 
                  isSilver ? 'bg-slate-100 border-slate-300 hover:border-slate-500 hover:bg-slate-200 text-slate-800' :
                  'bg-white border-[#EAE1D3] hover:border-[#8B7E66] hover:bg-[#FDFCF8]'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      )}

      {readerBook && readerChapter && isSelectingVerse && !passageLoading && (
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSelectingVerse(false)} className={isDark ? 'text-gray-400' : 'text-[#8B7E66]'}>
              <ChevronRight className="w-5 h-5 rotate-180" />
            </button>
            <button 
              onClick={() => setIsSelectingBook(true)}
              className={`text-3xl font-serif transition-colors ${isDark ? 'text-white hover:text-amber-400' : 'hover:text-amber-600'}`}
            >
              {readerBook}
            </button>
            <span className={`text-3xl font-serif ${isDark ? 'text-white' : ''}`}>{readerChapter}</span>
          </div>
          <p className={`text-xs font-bold uppercase tracking-widest ${isDark ? 'text-gray-500' : 'text-[#8B7E66]'}`}>Select a Verse</p>
          <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2">
            {readerVerses.map((v, i) => (
              <button 
                key={`verse-select-${v.number}-${i}`}
                onClick={() => {
                  setIsSelectingVerse(false);
                  setHighlightedVerse(v.number);
                  setTimeout(() => {
                    document.getElementById(`v-${v.number}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }, 100);
                }}
                className={`aspect-square flex items-center justify-center border rounded-lg text-xs font-bold transition-all shadow-sm ${
                   isDark ? 'bg-gray-900 border-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white' : 
                   'bg-white border-[#EAE1D3] text-[#8B7E66] hover:bg-[#8B7E66] hover:text-white'
                }`}
              >
                {v.number}
              </button>
            ))}
          </div>
        </div>
      )}

      {readerBook && isSelectingBook && !passageLoading && (
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSelectingBook(false)} className={isDark ? 'text-gray-400' : 'text-[#8B7E66]'}>
              <ChevronRight className="w-5 h-5 rotate-180" />
            </button>
            <h2 className={`text-3xl font-serif ${isDark ? 'text-white' : ''}`}>Select Book</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 max-h-[60vh] overflow-y-auto pr-2 scrollbar-hide">
            {ALL_BOOKS.map((book) => (
              <button 
                key={book.name}
                onClick={() => {
                  setReaderBook(book.name);
                  setReaderChapter(null);
                  setIsSelectingBook(false);
                  setIsSelectingVerse(false);
                }}
                className={`p-4 border rounded-2xl text-center transition-all group ${
                  isDark ? (readerBook === book.name ? 'bg-gray-800 border-amber-500 ring-1 ring-amber-500' : 'bg-gray-900 border-gray-800 hover:bg-gray-800') : 
                  (readerBook === book.name ? 'bg-white border-[#8B7E66] ring-1 ring-[#8B7E66]' : 'bg-white border-[#EAE1D3] hover:bg-[#FDFCF8]')
                }`}
              >
                <p className={`text-sm font-bold group-hover:text-[#8B7E66] ${isDark ? 'text-white' : 'text-[#4A443D]'}`}>{book.name}</p>
                <p className="text-[10px] text-gray-400 uppercase tracking-tighter">{book.chapters} Chapters</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {readerBook && readerChapter && !isSelectingVerse && !isSelectingBook && (
        <div className="space-y-8 pb-20">
          <div className="space-y-1 max-w-xl mx-auto">
            {readerVerses.map((v, i) => (
              <motion.div 
                key={`verse-content-${v.number}-${i}`}
                id={`v-${v.number}`}
                initial={{ opacity: 0, backgroundColor: 'rgba(251, 191, 36, 0)' }}
                animate={{ 
                  opacity: 1,
                  backgroundColor: highlightedVerse === v.number ? (isDark ? 'rgba(251, 191, 36, 0.05)' : 'rgba(251, 191, 36, 0.1)') : 'rgba(251, 191, 36, 0)',
                }}
                className={`group relative pl-10 py-1.5 transition-all cursor-pointer rounded-lg ${
                  highlightedVerse === v.number ? (isDark ? 'ring-1 ring-amber-900' : 'ring-1 ring-amber-200') : (isDark ? 'hover:bg-gray-800/40' : 'hover:bg-[#F5F1E6]/20')
                }`}
                onClick={() => setHighlightedVerse(v.number === highlightedVerse ? null : v.number)}
              >
                <span className={`absolute left-2 top-2 text-[11px] font-black w-6 text-center transition-colors ${
                   highlightedVerse === v.number ? 'text-amber-500' : (isDark ? 'text-gray-600' : 'text-amber-700')
                }`}>
                  {v.number}
                </span>
                <p 
                  className={`font-serif leading-relaxed ${isDark ? 'text-gray-300' : 'text-[#4A443D]'}`}
                  style={{ fontSize: `${fontSize}px` }}
                >
                  {v.text}
                </p>
                <div className="flex gap-4 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={(e) => { e.stopPropagation(); speak(v.text); }}
                    className={`text-[9px] uppercase font-bold flex items-center gap-1 ${isDark ? 'text-gray-500 hover:text-white' : 'text-[#8B7E66]'}`}
                  >
                    <Speaker className="w-2.5 h-2.5" /> Read
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); toggleBookmark(`${readerBook} ${readerChapter}:${v.number}`, v.text); }}
                    className={`text-[9px] uppercase font-bold flex items-center gap-1 ${isDark ? 'text-gray-500 hover:text-white' : 'text-[#8B7E66]'}`}
                  >
                    <BookOpen className="w-2.5 h-2.5" /> Bookmark
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
      </motion.div>
    </>
  );
};
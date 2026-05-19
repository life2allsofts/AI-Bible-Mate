import React from 'react';
import { motion } from 'motion/react';
import { 
  X, Search, ChevronRight, Loader2, Trophy, Speaker, BookOpen 
} from 'lucide-react';
import { ALL_BOOKS } from '../../bibleData';
import { Verse, Bookmark } from '../../types';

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
}

export const ReaderView: React.FC<ReaderViewProps> = ({
  readerBook, readerChapter, readerVerses, highlightedVerse, searchQuery, setSearchQuery,
  searchResults, isSearching, passageLoading, error, setError, isSelectingVerse, setIsSelectingVerse,
  isSelectingBook, setIsSelectingBook, handleBibleSearch, fetchChapter, 
  fetchChapterQuestions, toggleBookmark, bookmarks, setHighlightedVerse,
  setView, setReaderBook, setReaderChapter, setSearchResults
}) => {
  
  const speak = (text: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-8"
    >
      <div className="flex justify-between items-center">
        <button onClick={() => setView('hub')} className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#8B7E66] hover:underline">
          <X className="w-4 h-4" /> Exit Reader
        </button>
        <div className="flex items-center gap-2">
          <form onSubmit={handleBibleSearch} className="relative">
            <input 
              type="text" 
              placeholder="Search Bible..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-4 py-2 bg-white border border-[#EAE1D3] rounded-full text-xs focus:outline-none focus:ring-1 focus:ring-[#8B7E66] w-48 transition-all focus:w-64"
            />
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          </form>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-100 rounded-2xl text-red-700 text-xs flex justify-between items-center">
          <p>{error}</p>
          <button onClick={() => setError(null)}><X className="w-4 h-4" /></button>
        </div>
      )}

      {searchResults.length > 0 && searchQuery && (
        <div className="bg-white rounded-3xl border border-[#EAE1D3] p-8 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-serif">Search Results</h3>
            <button onClick={() => setSearchResults([])} className="text-xs text-[#8B7E66] font-bold uppercase">Clear</button>
          </div>
          <div className="space-y-6 max-h-[50vh] overflow-y-auto pr-4 scrollbar-hide">
            {searchResults.map((res, i) => (
              <div 
                key={`${res.reference}-${i}`} 
                className="space-y-2 border-b border-dashed border-[#EAE1D3] pb-4 last:border-0 cursor-pointer hover:bg-[#F5F1E6]/30 p-2 rounded-xl transition-colors"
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
                <p className="text-xs font-bold text-[#8B7E66] uppercase tracking-widest">{res.reference}</p>
                <p className="text-sm font-serif leading-relaxed italic">"{res.text}"</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {passageLoading && (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="w-8 h-8 text-[#8B7E66] animate-spin" />
          <p className="text-xs font-bold uppercase tracking-widest text-[#8B7E66]">Opening the scrolls...</p>
        </div>
      )}

      {!passageLoading && !readerBook && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {ALL_BOOKS.map((book) => (
            <button 
              key={book.name}
              onClick={() => {
                setReaderBook(book.name);
                setReaderChapter(null);
              }}
              className="p-4 bg-white border border-[#EAE1D3] rounded-2xl text-center hover:border-[#8B7E66] hover:bg-[#FDFCF8] transition-all group"
            >
              <p className="text-sm font-bold text-[#4A443D] group-hover:text-[#8B7E66]">{book.name}</p>
              <p className="text-[10px] text-gray-400 uppercase tracking-tighter">{book.chapters} Chapters</p>
            </button>
          ))}
        </div>
      )}

      {readerBook && !readerChapter && !isSelectingBook && (
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <button onClick={() => setReaderBook(null)} className="text-[#8B7E66]">
              <ChevronRight className="w-5 h-5 rotate-180" />
            </button>
            <button 
              onClick={() => setIsSelectingBook(true)}
              className="text-3xl font-serif hover:text-amber-600 transition-colors"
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
                className="aspect-square flex items-center justify-center bg-white border border-[#EAE1D3] rounded-xl text-sm font-medium hover:border-[#8B7E66] hover:bg-[#FDFCF8] transition-all"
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
            <button onClick={() => setIsSelectingVerse(false)} className="text-[#8B7E66]">
              <ChevronRight className="w-5 h-5 rotate-180" />
            </button>
            <button 
              onClick={() => setIsSelectingBook(true)}
              className="text-3xl font-serif hover:text-amber-600 transition-colors"
            >
              {readerBook}
            </button>
            <span className="text-3xl font-serif">{readerChapter}</span>
          </div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#8B7E66]">Select a Verse</p>
          <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2">
            {readerVerses.map((v) => (
              <button 
                key={v.number}
                onClick={() => {
                  setIsSelectingVerse(false);
                  setHighlightedVerse(v.number);
                  setTimeout(() => {
                    document.getElementById(`v-${v.number}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }, 100);
                }}
                className="aspect-square flex items-center justify-center bg-white border border-[#EAE1D3] rounded-lg text-xs font-bold text-[#8B7E66] hover:bg-[#8B7E66] hover:text-white transition-all shadow-sm"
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
            <button onClick={() => setIsSelectingBook(false)} className="text-[#8B7E66]">
              <ChevronRight className="w-5 h-5 rotate-180" />
            </button>
            <h2 className="text-3xl font-serif">Select Book</h2>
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
                className={`p-4 bg-white border rounded-2xl text-center hover:border-[#8B7E66] hover:bg-[#FDFCF8] transition-all group ${readerBook === book.name ? 'border-[#8B7E66] ring-1 ring-[#8B7E66]' : 'border-[#EAE1D3]'}`}
              >
                <p className="text-sm font-bold text-[#4A443D] group-hover:text-[#8B7E66]">{book.name}</p>
                <p className="text-[10px] text-gray-400 uppercase tracking-tighter">{book.chapters} Chapters</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {readerBook && readerChapter && !isSelectingVerse && !isSelectingBook && (
        <div className="space-y-8 pb-20">
          <div className="flex justify-between items-center bg-white p-4 rounded-full border border-[#EAE1D3] sticky top-20 z-40">
            <div className="flex items-center gap-3">
              <button onClick={() => { setReaderChapter(null); setIsSelectingVerse(false); }} className="p-1 hover:bg-[#F5F1E6] rounded-full">
                <ChevronRight className="w-4 h-4 rotate-180" />
              </button>
              <div className="flex items-center">
                <button 
                  onClick={() => setIsSelectingBook(true)}
                  className="font-serif text-lg hover:text-amber-600 transition-colors flex items-center gap-1"
                  title="Change Book"
                >
                  {readerBook}
                </button>
                <span className="font-serif text-lg ml-1">{readerChapter}</span>
              </div>
              <button 
                onClick={() => setIsSelectingVerse(true)}
                className="text-[10px] font-bold uppercase tracking-widest text-amber-600 hover:bg-amber-50 px-3 py-1 rounded-full border border-amber-100 transition-colors"
              >
                Verse Select
              </button>
              <button 
                onClick={() => fetchChapterQuestions(readerBook, readerChapter)}
                className="text-[10px] font-bold uppercase tracking-widest text-indigo-600 hover:bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100 transition-colors flex items-center gap-1"
                title="Quiz on this Chapter"
              >
                <Trophy className="w-3 h-3" />
                Test Knowledge
              </button>
            </div>
          </div>

          <div className="space-y-1 max-w-xl mx-auto">
            {readerVerses.map((v) => (
              <motion.div 
                key={v.number}
                id={`v-${v.number}`}
                initial={{ opacity: 0, backgroundColor: 'rgba(251, 191, 36, 0)' }}
                animate={{ 
                  opacity: 1,
                  backgroundColor: highlightedVerse === v.number ? 'rgba(251, 191, 36, 0.1)' : 'rgba(251, 191, 36, 0)',
                }}
                className={`group relative pl-10 py-1.5 transition-all cursor-pointer rounded-lg ${highlightedVerse === v.number ? 'ring-1 ring-amber-200' : 'hover:bg-[#F5F1E6]/20'}`}
                onClick={() => setHighlightedVerse(v.number === highlightedVerse ? null : v.number)}
              >
                <span className={`absolute left-2 top-2 text-[11px] font-black w-6 text-center transition-colors ${highlightedVerse === v.number ? 'text-amber-600' : 'text-amber-700'}`}>
                  {v.number}
                </span>
                <p className="text-lg font-serif leading-relaxed text-[#4A443D]">
                  {v.text}
                </p>
                <div className="flex gap-4 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={(e) => { e.stopPropagation(); speak(v.text); }}
                    className="text-[9px] uppercase font-bold text-[#8B7E66] flex items-center gap-1"
                  >
                    <Speaker className="w-2.5 h-2.5" /> Read
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); toggleBookmark(`${readerBook} ${readerChapter}:${v.number}`, v.text); }}
                    className="text-[9px] uppercase font-bold text-[#8B7E66] flex items-center gap-1"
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
  );
};

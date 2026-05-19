import { useState } from 'react';
import { Question, Flashcard, Verse } from '../types';
import localQuestions from '../data/local_questions.json';
import localFlashcards from '../data/local_flashcards.json';
import localScriptures from '../data/local_scriptures.json';
import { ALL_BOOKS } from '../bibleData';

export const useBibleData = (isLocalMode: boolean) => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [readerVerses, setReaderVerses] = useState<Verse[]>([]);
  const [readerBook, setReaderBook] = useState<string | null>(null);
  const [readerChapter, setReaderChapter] = useState<number | null>(null);
  const [searchResults, setSearchResults] = useState<{reference: string, text: string}[]>([]);
  const [passageText, setPassageText] = useState<string | null>(null);
  const [passageLoading, setPassageLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  const fetchPassage = async (ref: string) => {
    setPassageLoading(true);
    setPassageText(null);

    const cleanRef = ref.trim();
    const match = cleanRef.match(/^(.+?)\s+(\d+):(\d+)(?:-(\d+))?$/);
    
    if (match) {
      const [_, book, ch, vStart] = match;
      const fileName = book.toLowerCase().replace(/\s+/g, '');
      try {
        const localRes = await fetch(`/bible-json/${fileName}.json`);
        if (localRes.ok && localRes.headers.get('content-type')?.includes('application/json')) {
          try {
            const data = await localRes.json();
            const targetCh = parseInt(ch);
            const targetV = parseInt(vStart);
            const verseItems = data.filter((item: any) => 
              (item.type === 'paragraph text' || item.type === 'line text') && 
              item.chapterNumber === targetCh && 
              item.verseNumber === targetV
            );
            if (verseItems.length > 0) {
              setPassageText(verseItems.map((v: any) => v.value).join(' '));
              setPassageLoading(false);
              return;
            }
          } catch (jsonErr) {
            console.warn("Local JSON parse failed in fetchPassage", jsonErr);
          }
        }
      } catch (err) {
        console.warn("Local passage fetch failed", err);
      }
    }

    if ((localScriptures as any)[cleanRef]) {
      setPassageText((localScriptures as any)[cleanRef]);
      setPassageLoading(false);
      return;
    }

    if (isLocalMode) {
      setPassageText("Complete passage not pre-recorded for this verse in Local Mode.");
      setPassageLoading(false);
      return;
    }

    try {
      const res = await fetch(`https://bible-api.com/${encodeURIComponent(ref)}`);
      const data = await res.json();
      setPassageText(data.text);
    } catch (e) {
      setPassageText("Could not fetch passage text.");
    } finally {
      setPassageLoading(false);
    }
  };

  const fetchQuestions = async (level: number, category: string, difficulty: string) => {
    if (isLocalMode) {
      const filtered = (localQuestions as any[]).filter(q => q.level === level);
      const shuffled = [...(filtered.length > 0 ? filtered : localQuestions)].sort(() => 0.5 - Math.random());
      setQuestions(shuffled.slice(0, 10)); // Changed to 10 to match working version
      return;
    }

    setError(null);
    setQuotaExceeded(false);
    try {
      const res = await fetch('/api/quiz/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ level, category, difficulty }),
      });
      const data = await res.json();
      if (res.status === 429) {
        setError(data.error);
        setQuotaExceeded(true);
        return;
      }
      if (data.questions) setQuestions(data.questions);
    } catch (err) {
      setError('Had trouble reaching the Heavens...');
    }
  };

  const fetchDailyChallenge = async () => {
    if (isLocalMode) {
      const shuffled = [...(localQuestions as any[])].sort(() => 0.5 - Math.random());
      setQuestions([shuffled[0]]);
      return;
    }

    setError(null);
    setQuotaExceeded(false);
    try {
      const res = await fetch('/api/quiz/daily', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: new Date().toDateString() }),
      });
      const data = await res.json();
      if (res.status === 429) {
        setError(data.error);
        setQuotaExceeded(true);
        return;
      }
      if (data.question) setQuestions([data.question]);
    } catch (err) {
      setError('Daily challenge scrolls are missing.');
    }
  };

  const fetchPopularQuestions = async (topic: string = 'General Wisdom') => {
    if (isLocalMode) {
      const shuffled = [...(localQuestions as any[])].sort(() => 0.5 - Math.random()).slice(0, 10);
      setQuestions(shuffled);
      return;
    }

    setError(null);
    setQuotaExceeded(false);
    try {
      const res = await fetch('/api/quiz/generate-popular', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic }),
      });
      const data = await res.json();
      if (res.status === 429) {
        setError(data.error);
        setQuotaExceeded(true);
        return;
      }
      if (data.questions) setQuestions(data.questions);
    } catch (err) {
      setError('The Wisdom Generator is currently offline.');
    }
  };

  const handleBibleSearch = async (query: string) => {
    const q = query.trim().toLowerCase();
    if (!q) return;

    setError(null);
    setSearchResults([]);

    if (isLocalMode) {
      setError("Search is only available with an active AI connection.");
      return;
    }

    try {
      const res = await fetch('/api/bible/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q }),
      });
      const data = await res.json();
      if (res.status === 429) {
        setError(data.error);
        setQuotaExceeded(true);
        return;
      }
      setSearchResults(data.results || []);
      if (!data.results || data.results.length === 0) setError("No scriptures found matching your search.");
    } catch (err) {
      setError("The scrolls were difficult to read.");
    }
  };

  const fetchChapter = async (targetBook: string, targetChapter: number) => {
    setPassageLoading(true);
    setReaderVerses([]);
    setError(null);
    try {
      const fileName = targetBook.toLowerCase().replace(/\s+/g, '');
      const localRes = await fetch(`/bible-json/${fileName}.json`);
      if (localRes.ok && localRes.headers.get('content-type')?.includes('application/json')) {
        try {
          const localData = await localRes.json();
          const chapterVerses = localData
            .filter((item: any) => 
              (item.type === 'paragraph text' || item.type === 'line text') && 
              item.chapterNumber === targetChapter
            )
            .reduce((acc: any[], item: any) => {
              const existing = acc.find(v => v.number === item.verseNumber);
              if (existing) existing.text += ' ' + item.value;
              else acc.push({ number: item.verseNumber, text: item.value });
              return acc;
            }, []);

          if (chapterVerses.length > 0) {
            setReaderVerses(chapterVerses);
            setReaderBook(targetBook);
            setReaderChapter(targetChapter);
            setPassageLoading(false);
            return;
          }
        } catch (jsonErr) {
          console.warn("Local JSON parse failed, falling back to API:", jsonErr);
        }
      }

      if (isLocalMode) throw new Error("This scroll is not available in local mode.");

      const res = await fetch(`https://bible-api.com/${encodeURIComponent(`${targetBook} ${targetChapter}`)}`);
      const data = await res.json();
      const mapped = (data.verses || []).map((v: any) => ({
        number: v.verse,
        text: v.text.trim()
      }));
      setReaderVerses(mapped);
      setReaderBook(targetBook);
      setReaderChapter(targetChapter);
    } catch (e: any) {
      setError(e.message || "Could not retrieve the scriptures.");
    } finally {
      setPassageLoading(false);
    }
  };

  const fetchFlashcards = async (topic: string) => {
    if (isLocalMode) {
      const filtered = (localFlashcards as any[]).filter(c => c.topic?.toLowerCase().includes(topic.toLowerCase()));
      setFlashcards(filtered.length > 0 ? filtered : localFlashcards.slice(0, 6));
      return;
    }
    setError(null);
    try {
      const res = await fetch('/api/study/flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic }),
      });
      const data = await res.json();
      if (data.cards) setFlashcards(data.cards);
    } catch (err) {
      setError("Flashcard scrolls missing...");
    }
  };

  return {
    questions, setQuestions, flashcards, setFlashcards, readerVerses, setReaderVerses,
    readerBook, setReaderBook, readerChapter, setReaderChapter,
    searchResults, setSearchResults, passageText, setPassageText, passageLoading, 
    error, setError, quotaExceeded, setQuotaExceeded, fetchPassage, fetchQuestions, 
    fetchChapter, fetchFlashcards, fetchDailyChallenge, fetchPopularQuestions, handleBibleSearch
  };
};

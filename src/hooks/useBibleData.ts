import { useState } from 'react';
import { Question, Flashcard, Verse } from '../types';
import localQuestions from '../data/local_questions.json';
import localFlashcards from '../data/local_flashcards.json';
import localScriptures from '../data/local_scriptures.json';

export const useBibleData = (isLocalMode: boolean, selectedBible: 'kjv' | 'web' | 'ewe' = 'web') => {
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
      const pathsToTry = [
        `/bibles/${selectedBible}/${fileName}.json`,
        `/bible-json/${selectedBible}/${fileName}.json`,
        `/bible-json/${fileName}.json`
      ];

      for (const url of pathsToTry) {
        try {
          const localRes = await fetch(url);
          if (localRes.ok) {
            const data = await localRes.json();
            const targetCh = parseInt(ch);
            const targetV = parseInt(vStart);
            
            let verseText = null;
            
            // Handle KJV format: { book, chapters: [{ chapter, verses: [{ verse, text }] }] }
            if (data.chapters && Array.isArray(data.chapters)) {
              const chapter = data.chapters.find((ch: any) => Number(ch.chapter) === targetCh);
              if (chapter && chapter.verses) {
                const verse = chapter.verses.find((v: any) => Number(v.verse) === targetV);
                if (verse) {
                  verseText = verse.text;
                }
              }
            }
            // Handle WEB format: array of verse objects
            else if (Array.isArray(data)) {
              const verseItem = data.find((item: any) => {
                const itemCh = item.chapterNumber ?? item.chapter ?? item.c;
                const itemV = item.verseNumber ?? item.verse ?? item.v;
                return Number(itemCh) === targetCh && Number(itemV) === targetV;
              });
              if (verseItem) {
                verseText = verseItem.value ?? verseItem.text;
              }
            }
            
            if (verseText) {
              setPassageText(String(verseText));
              setPassageLoading(false);
              return;
            }
          }
        } catch (err) {
          // Continue to next path
        }
      }
    }

    if ((localScriptures as any)[cleanRef]) {
      setPassageText((localScriptures as any)[cleanRef]);
      setPassageLoading(false);
      return;
    }

    if (isLocalMode || !navigator.onLine) {
      setPassageText("Complete passage not available offline.");
      setPassageLoading(false);
      return;
    }

    try {
      const res = await fetch(`https://bible-api.com/${encodeURIComponent(ref)}`);
      const data = await res.json();
      setPassageText(data.text || "Could not fetch passage text.");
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
      setQuestions(shuffled.slice(0, 10));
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

    if (isLocalMode || !navigator.onLine) {
      setError("Search requires an internet connection.");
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
      if (!data.results || data.results.length === 0) setError("No scriptures found.");
    } catch (err) {
      setError("The scrolls were difficult to read.");
    }
  };

  const fetchChapter = async (targetBook: string, targetChapter: number, translationOverride?: 'kjv' | 'web' | 'ewe') => {
    setPassageLoading(true);
    setReaderVerses([]);
    setError(null);
    
    try {
      const activeTranslation = translationOverride || selectedBible;
      const fileName = targetBook.toLowerCase().replace(/\s+/g, '');
      
      const pathsToTry = [
        `/bibles/${activeTranslation}/${fileName}.json`,
        `/bible-json/${activeTranslation}/${fileName}.json`,
        `/bible-json/${fileName}.json`
      ];
      
      let localData = null;
      let foundPath = null;
      
      for (const path of pathsToTry) {
        try {
          const res = await fetch(path);
          if (res.ok) {
            localData = await res.json();
            foundPath = path;
            console.log(`📖 Found Bible file: ${foundPath}`);
            break;
          }
        } catch (err) {
          // Continue
        }
      }
      
      if (localData && foundPath) {
        let chapterVerses: Verse[] = [];
        
        // Handle KJV format: { book, chapters: [{ chapter, verses: [{ verse, text }] }] }
        if (localData.chapters && Array.isArray(localData.chapters)) {
          const chapter = localData.chapters.find((ch: any) => Number(ch.chapter) === targetChapter);
          if (chapter && chapter.verses && Array.isArray(chapter.verses)) {
            chapterVerses = chapter.verses.map((v: any) => ({
              number: Number(v.verse),
              text: String(v.text || '')
            }));
            console.log(`✅ Loaded ${chapterVerses.length} verses from KJV format`);
          }
        }
        // Handle WEB format: array of verse objects
        else if (Array.isArray(localData)) {
          chapterVerses = localData
            .filter((item: any) => {
              const itemCh = item.chapterNumber ?? item.chapter ?? item.c;
              return Number(itemCh) === targetChapter;
            })
            .map((item: any) => ({
              number: Number(item.verseNumber ?? item.verse ?? item.v),
              text: String(item.value ?? item.text ?? '')
            }))
            .filter(v => v.number && v.text)
            .sort((a, b) => a.number - b.number);
          console.log(`✅ Loaded ${chapterVerses.length} verses from WEB format`);
        }
        // Handle object format with chapters as keys
        else if (typeof localData === 'object') {
          const chapterData = localData[targetChapter] || localData.chapters?.[targetChapter];
          if (chapterData) {
            if (Array.isArray(chapterData)) {
              chapterVerses = chapterData.map((text: any, idx: number) => ({
                number: idx + 1,
                text: String(typeof text === 'object' ? (text.text || text.value || '') : text)
              }));
            } else if (typeof chapterData === 'object') {
              chapterVerses = Object.keys(chapterData).map(key => ({
                number: Number(key),
                text: String(chapterData[key])
              })).sort((a, b) => a.number - b.number);
            }
          }
        }
        
        if (chapterVerses.length > 0) {
          setReaderVerses(chapterVerses);
          setReaderBook(targetBook);
          setReaderChapter(targetChapter);
          setPassageLoading(false);
          return;
        }
      }
      
      // Fallback to external API if online
      if (!isLocalMode && navigator.onLine) {
        console.log(`🌐 Fetching from Bible API: ${targetBook} ${targetChapter}`);
        const apiTranslation = activeTranslation === 'web' ? 'web' : 'kjv';
        const res = await fetch(`https://bible-api.com/${encodeURIComponent(`${targetBook} ${targetChapter}`)}?translation=${apiTranslation}`);
        
        if (res.ok) {
          const data = await res.json();
          const mapped = (data.verses || []).map((v: any) => ({
            number: Number(v.verse),
            text: v.text.trim()
          }));
          setReaderVerses(mapped);
          setReaderBook(targetBook);
          setReaderChapter(targetChapter);
          setPassageLoading(false);
          return;
        }
      }
      
      throw new Error(`Could not find ${activeTranslation} Bible chapter ${targetBook} ${targetChapter}`);
      
    } catch (e: any) {
      console.error('Fetch chapter error:', e);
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
import { useState, useEffect, useRef, useCallback } from 'react';
import { BG_MUSIC } from '../constants';

/**
 * Custom hook to manage background music and sound effects.
 */
export const useAudio = () => {
  const [isMuted, setIsMuted] = useState(false);
  const [isMusicMuted, setIsMusicMuted] = useState(true);
  const [volume, setVolume] = useState(50);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const savedVolume = localStorage.getItem('bible-quiz-volume');
    if (savedVolume) setVolume(parseInt(savedVolume));

    const savedMusicMuted = localStorage.getItem('bible-quiz-music-muted');
    if (savedMusicMuted) setIsMusicMuted(JSON.parse(savedMusicMuted));
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume / 100;
    }
    localStorage.setItem('bible-quiz-volume', volume.toString());
  }, [volume]);

  useEffect(() => {
    localStorage.setItem('bible-quiz-music-muted', JSON.stringify(isMusicMuted));
    if (audioRef.current) {
      if (isMusicMuted) audioRef.current.pause();
      else audioRef.current.play().catch(() => {});
    }
  }, [isMusicMuted]);

  const playSound = useCallback((url: string) => {
    if (isMuted) return;
    const audio = new Audio(url);
    audio.play().catch(e => console.log('Sound play error:', e));
  }, [isMuted]);

  return {
    isMuted,
    setIsMuted,
    isMusicMuted,
    setIsMusicMuted,
    volume,
    setVolume,
    audioRef,
    playSound,
    bgMusicUrl: BG_MUSIC
  };
};

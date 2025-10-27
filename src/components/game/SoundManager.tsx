"use client";

import React, {
  createContext,
  useContext,
  useRef,
  useEffect,
  useState,
} from "react";

interface SoundManagerContextType {
  playExplosion: () => void;
  playChainReaction: () => void;
  playWin: () => void;
  playClick: () => void;
  setVolume: (volume: number) => void;
  isMuted: boolean;
  toggleMute: () => void;
}

const SoundManagerContext = createContext<SoundManagerContextType | null>(null);

export const useSoundManager = () => {
  const context = useContext(SoundManagerContext);
  if (!context) {
    throw new Error(
      "useSoundManager must be used within a SoundManagerProvider"
    );
  }
  return context;
};

interface SoundManagerProviderProps {
  children: React.ReactNode;
}

export const SoundManagerProvider: React.FC<SoundManagerProviderProps> = ({
  children,
}) => {
  const explosionAudioRef = useRef<HTMLAudioElement | null>(null);
  const chainReactionAudioRef = useRef<HTMLAudioElement | null>(null);
  const winAudioRef = useRef<HTMLAudioElement | null>(null);
  const clickAudioRef = useRef<HTMLAudioElement | null>(null);
  const volumeRef = useRef<number>(0.5);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Create audio elements with data URIs for simple sound effects
  useEffect(() => {
    // Explosion sound - a short burst
    explosionAudioRef.current = new Audio();
    explosionAudioRef.current.volume = volumeRef.current;

    // Chain reaction sound - a longer, more dramatic sound
    chainReactionAudioRef.current = new Audio();
    chainReactionAudioRef.current.volume = volumeRef.current;

    // Win sound - a celebratory sound
    winAudioRef.current = new Audio();
    winAudioRef.current.volume = volumeRef.current;

    // Click sound - a short, soft click
    clickAudioRef.current = new Audio();
    clickAudioRef.current.volume = volumeRef.current * 0.3; // Quieter than other sounds

    // Generate simple sound effects using Web Audio API
    const generateExplosionSound = () => {
      const audioContext = new (window.AudioContext ||
        (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(
        50,
        audioContext.currentTime + 0.1
      );

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(
        0.01,
        audioContext.currentTime + 0.1
      );

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);
    };

    const generateChainReactionSound = () => {
      const audioContext = new (window.AudioContext ||
        (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.setValueAtTime(150, audioContext.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(
        80,
        audioContext.currentTime + 0.3
      );

      gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(
        0.01,
        audioContext.currentTime + 0.3
      );

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.3);
    };

    const generateWinSound = () => {
      const audioContext = new (window.AudioContext ||
        (window as any).webkitAudioContext)();

      // Create a chord progression for win sound
      const frequencies = [523.25, 659.25, 783.99]; // C, E, G

      frequencies.forEach((freq, index) => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.setValueAtTime(
          freq,
          audioContext.currentTime + index * 0.1
        );
        oscillator.frequency.exponentialRampToValueAtTime(
          freq * 2,
          audioContext.currentTime + index * 0.1 + 0.2
        );

        gainNode.gain.setValueAtTime(0, audioContext.currentTime + index * 0.1);
        gainNode.gain.linearRampToValueAtTime(
          0.1,
          audioContext.currentTime + index * 0.1 + 0.05
        );
        gainNode.gain.exponentialRampToValueAtTime(
          0.01,
          audioContext.currentTime + index * 0.1 + 0.5
        );

        oscillator.start(audioContext.currentTime + index * 0.1);
        oscillator.stop(audioContext.currentTime + index * 0.1 + 0.5);
      });
    };

    // Generate click sound
    const generateClickSound = () => {
      const audioContext = new (window.AudioContext ||
        (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      oscillator.type = "sine";

      gainNode.gain.setValueAtTime(0, audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(
        0.1,
        audioContext.currentTime + 0.01
      );
      gainNode.gain.exponentialRampToValueAtTime(
        0.01,
        audioContext.currentTime + 0.1
      );

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);
    };

    // Store the sound generation functions
    (explosionAudioRef.current as any).playSound = generateExplosionSound;
    (chainReactionAudioRef.current as any).playSound =
      generateChainReactionSound;
    (winAudioRef.current as any).playSound = generateWinSound;
    (clickAudioRef.current as any).playSound = generateClickSound;
  }, []);

  const playExplosion = () => {
    if (!isMuted && explosionAudioRef.current) {
      try {
        (explosionAudioRef.current as any).playSound();
      } catch (error) {
        console.log("Could not play explosion sound:", error);
      }
    }
  };

  const playChainReaction = () => {
    if (!isMuted && chainReactionAudioRef.current) {
      try {
        (chainReactionAudioRef.current as any).playSound();
      } catch (error) {
        console.log("Could not play chain reaction sound:", error);
      }
    }
  };

  const playWin = () => {
    if (!isMuted && winAudioRef.current) {
      try {
        (winAudioRef.current as any).playSound();
      } catch (error) {
        console.log("Could not play win sound:", error);
      }
    }
  };

  const playClick = () => {
    if (!isMuted && clickAudioRef.current) {
      try {
        (clickAudioRef.current as any).playSound();
      } catch (error) {
        console.log("Could not play click sound:", error);
      }
    }
  };

  const setVolume = (volume: number) => {
    volumeRef.current = Math.max(0, Math.min(1, volume));
    if (explosionAudioRef.current)
      explosionAudioRef.current.volume = volumeRef.current;
    if (chainReactionAudioRef.current)
      chainReactionAudioRef.current.volume = volumeRef.current;
    if (winAudioRef.current) winAudioRef.current.volume = volumeRef.current;
    if (clickAudioRef.current)
      clickAudioRef.current.volume = volumeRef.current * 0.3;
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const value: SoundManagerContextType = {
    playExplosion,
    playChainReaction,
    playWin,
    playClick,
    setVolume,
    isMuted,
    toggleMute,
  };

  return (
    <SoundManagerContext.Provider value={value}>
      {children}
    </SoundManagerContext.Provider>
  );
};

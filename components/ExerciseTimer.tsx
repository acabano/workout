import React, { useState, useEffect, useCallback, useRef } from 'react';

interface ExerciseTimerProps {
  exerciseId: string; // To ensure unique timer instances if component is reused
  duration: number; // in seconds
  pause: number;    // in seconds
  totalRounds: number; // Number of work/pause cycles
  onTimerComplete?: () => void; // Optional callback for when all rounds are done
}

// Global AudioContext to avoid creating/closing too many, improving performance and reliability
let audioContextInstance: AudioContext | null = null;
const getAudioContext = (): AudioContext | null => {
  if (typeof window === 'undefined') return null; // SSR safety
  if (!audioContextInstance || audioContextInstance.state === 'closed') {
    try {
        audioContextInstance = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (e) {
        console.error("AudioContext is not supported or failed to initialize.", e);
        return null;
    }
  }
  return audioContextInstance;
};

const playSound = (frequency = 440, soundDuration = 150, type: OscillatorType = 'sine') => {
  const context = getAudioContext();
  if (!context || context.state === 'suspended') { 
    context?.resume().then(() => {
        // console.log("AudioContext resumed, attempting to play sound again.");
    }).catch(e => console.error("Error resuming AudioContext:", e));
    if (context?.state !== 'running') {
        // console.warn("AudioContext not running. Sound will not play yet.");
        return;
    }
  }
  if (!context) return;

  try {
    const oscillator = context.createOscillator();
    const gainNode = context.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, context.currentTime);
    
    gainNode.gain.setValueAtTime(0.00001, context.currentTime); 
    gainNode.gain.exponentialRampToValueAtTime(0.3, context.currentTime + 0.02); 
    gainNode.gain.exponentialRampToValueAtTime(0.00001, context.currentTime + soundDuration / 1000); 

    oscillator.connect(gainNode);
    gainNode.connect(context.destination);

    oscillator.start(context.currentTime);
    oscillator.stop(context.currentTime + soundDuration / 1000);

    oscillator.onended = () => {
      try {
        oscillator.disconnect();
        gainNode.disconnect();
      } catch (e) {
        // console.warn("Error disconnecting nodes during onended:", e);
      }
    };
  } catch (error) {
    console.error("Error playing sound:", error);
  }
};

const formatTime = (totalSeconds: number): string => {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes > 0) {
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
  return `${seconds}s`;
};


export const ExerciseTimer: React.FC<ExerciseTimerProps> = ({ exerciseId, duration, pause, totalRounds = 1, onTimerComplete }) => {
  const [timerState, setTimerState] = useState<'idle' | 'working' | 'resting' | 'finished'>('idle');
  const [countdown, setCountdown] = useState<number>(duration);
  const [currentRound, setCurrentRound] = useState<number>(1);
  const intervalRef = useRef<number | null>(null);

  // Effect to reset timer state and countdown when core props change
  useEffect(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setCountdown(duration);
    setCurrentRound(1);
    setTimerState('idle');
  }, [exerciseId, duration, pause, totalRounds]);

  // Effect to manage the interval (start/stop ticking) based on timerState
  useEffect(() => {
    if (timerState === 'working' || timerState === 'resting') {
      if (countdown > 0) { 
        intervalRef.current = window.setInterval(() => {
          setCountdown(prev => prev - 1);
        }, 1000);
      }
    }
    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [timerState, countdown]); 

  // Effect to handle state transitions when countdown reaches 0
  useEffect(() => {
    if (countdown === 0) {
      if (timerState === 'working') {
        playSound(660, 200, 'square'); // Sound for end of work
        if (pause > 0) {
          setTimerState('resting');
          setCountdown(pause);
        } else { // No pause, check if more rounds
          if (currentRound < totalRounds) {
            setCurrentRound(prev => prev + 1);
            setTimerState('working');
            setCountdown(duration);
            // Optional: short sound to indicate next round starting immediately
            // playSound(300, 100, 'sawtooth'); 
          } else {
            setTimerState('finished');
            playSound(220, 350, 'triangle'); // Final completion sound
            if (onTimerComplete) onTimerComplete();
          }
        }
      } else if (timerState === 'resting') {
        playSound(440, 200, 'sine'); // Sound for end of pause
        if (currentRound < totalRounds) {
          setCurrentRound(prev => prev + 1);
          setTimerState('working');
          setCountdown(duration);
        } else {
          setTimerState('finished');
          playSound(220, 350, 'triangle'); // Final completion sound
          if (onTimerComplete) onTimerComplete();
        }
      }
    }
  }, [countdown, timerState, pause, duration, currentRound, totalRounds, onTimerComplete]);


  const handlePrimaryAction = () => {
    const context = getAudioContext();
    if (context && context.state === 'suspended') {
        context.resume().catch(e => console.error("Error resuming AudioContext on interaction:", e));
    }

    if (timerState === 'idle' || timerState === 'finished') {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      setCurrentRound(1); // Reset to first round
      if (duration > 0) {
        setTimerState('working');
        setCountdown(duration); 
      } else if (pause > 0) { // Should not happen if duration is 0, but as a fallback
        setTimerState('resting');
        setCountdown(pause);
      } else { 
        setTimerState('finished');
      }
    } else { // Timer is 'working' or 'resting', user wants to reset
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      setTimerState('idle');
      setCountdown(duration); 
      setCurrentRound(1);
    }
  };
  
  if (!(duration > 0)) {
    return null;
  }

  let buttonText = "Avvia Timer";
  let buttonClass = "bg-green-500 hover:bg-green-600 text-white";
  let currentPhaseText = "PRONTO";
  let displayedCountdownValue = duration; 
  let roundDisplay = "";

  if (totalRounds > 1) {
    roundDisplay = `Round ${currentRound} / ${totalRounds}`;
  }

  if (timerState === 'idle') {
    let details = `Lavoro: ${formatTime(duration)}`;
    if (pause > 0) details += `, Pausa: ${formatTime(pause)}`;
    if (totalRounds > 1) details += `, ${totalRounds} Rounds`;
    currentPhaseText = `PRONTO (${details})`;
    displayedCountdownValue = duration;
  } else if (timerState === 'working') {
    buttonText = "Reset Timer";
    buttonClass = "bg-yellow-500 hover:bg-yellow-600 text-black";
    currentPhaseText = "LAVORO";
    displayedCountdownValue = countdown;
  } else if (timerState === 'resting') {
    buttonText = "Reset Timer";
    buttonClass = "bg-yellow-500 hover:bg-yellow-600 text-black";
    currentPhaseText = "PAUSA";
    displayedCountdownValue = countdown;
  } else if (timerState === 'finished') {
    buttonText = "Ricomincia Timer";
    currentPhaseText = "COMPLETATO!";
    displayedCountdownValue = 0; 
    if (totalRounds > 1) roundDisplay = `Completati ${totalRounds} Rounds`;
  }

  const formattedCountdown = formatTime(displayedCountdownValue);

  return (
    <div className="mt-4 p-4 bg-gray-500 rounded-lg shadow-inner text-center">
      {roundDisplay && <p className="text-sm font-semibold text-gray-200 mb-1">{roundDisplay}</p>}
      <p className="text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1" aria-live="polite">
        {currentPhaseText}
      </p>
      <p className="text-5xl font-mono font-bold text-gray-100 tabular-nums mb-3" aria-live="off">
        {formattedCountdown}
      </p>
      <button
        type="button" 
        onClick={handlePrimaryAction}
        className={`w-full px-4 py-2 text-sm font-semibold rounded-md transition-colors shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-500 ${buttonClass} ${timerState === 'working' || timerState === 'resting' ? 'focus:ring-yellow-400' : 'focus:ring-green-400'}`}
        aria-label={buttonText}
      >
        {buttonText}
      </button>
    </div>
  );
};
import React, { useCallback } from 'react';
import { Timer } from '../types';
import Button from './Button';

interface CountdownDisplayProps {
  activeTimer: Timer | null;
  currentRepetition: number;
  totalRepetitions: number;
  remainingTime: number;
  isRunning: boolean;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  isFinished: boolean;
  onOpenSettings: () => void; // New prop for opening settings modal
}

const formatTime = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
};

const CountdownDisplay: React.FC<CountdownDisplayProps> = ({
  activeTimer,
  currentRepetition,
  totalRepetitions,
  remainingTime,
  isRunning,
  onStart,
  onPause,
  onReset,
  isFinished,
  onOpenSettings,
}) => {
  const handleStart = useCallback(() => onStart(), [onStart]);
  const handlePause = useCallback(() => onPause(), [onPause]);
  const handleReset = useCallback(() => onReset(), [onReset]);
  const handleOpenSettings = useCallback(() => onOpenSettings(), [onOpenSettings]);

  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-xl mb-6 text-center">
      <h2 className="text-3xl font-bold mb-4 text-white">Current Countdown</h2>
      {activeTimer ? (
        <>
          <p className="text-blue-400 text-4xl sm:text-5xl font-extrabold mb-2" aria-live="polite">
            {activeTimer.name}
          </p>
          <p className="text-gray-300 text-xl mb-4">
            Repetition {currentRepetition} of {totalRepetitions}
          </p>
          <div
            className={`text-5xl sm:text-6xl font-mono py-6 px-8 rounded-xl inline-block ${
              remainingTime <= 5 && isRunning ? 'text-red-400 bg-red-900 animate-pulse' : 'text-green-400 bg-green-900'
            } transition-colors duration-300`}
            aria-atomic="true"
            aria-live="assertive"
          >
            {formatTime(remainingTime)}
          </div>
        </>
      ) : (
        <p className="text-gray-400 italic text-xl">No active timer. Add timers and press Start!</p>
      )}

      {isFinished && (
        <p className="text-green-500 text-3xl font-bold mt-6 animate-bounce" aria-live="polite">
          Sequence Complete!
        </p>
      )}

      <div className="mt-8 flex justify-center space-x-4">
        {!isRunning && !isFinished && activeTimer && (
          <Button onClick={handleStart} variant="success" size="lg">
            Start
          </Button>
        )}
        {isRunning && (
          <Button onClick={handlePause} variant="secondary" size="lg">
            Pause
          </Button>
        )}
        {(isRunning || (!isRunning && (activeTimer || isFinished))) && (
          <Button onClick={handleReset} variant="danger" size="lg">
            Reset
          </Button>
        )}
      </div>
      <div className="mt-6">
        <Button onClick={handleOpenSettings} variant="secondary" size="md">
          Manage Timers
        </Button>
      </div>
    </div>
  );
};

export default CountdownDisplay;
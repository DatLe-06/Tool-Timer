import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Timer } from './types';
import TimerForm from './components/TimerForm';
import TimerList from './components/TimerList';
import CountdownDisplay from './components/CountdownDisplay';
import Modal from './components/Modal';

const LOCAL_STORAGE_KEY = 'sequentialTimers'; // Define local storage key

const App: React.FC = () => {
  const [timers, setTimers] = useState<Timer[]>([]);
  const [currentTimerIndex, setCurrentTimerIndex] = useState<number>(0);
  const [currentRepetition, setCurrentRepetition] = useState<number>(1);
  const [remainingTime, setRemainingTime] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [showSettingsModal, setShowSettingsModal] = useState<boolean>(false);
  const [timerToEdit, setTimerToEdit] = useState<Timer | null>(null);

  const intervalRef = useRef<number | null>(null);

  const activeTimer = timers.length > 0 ? timers[currentTimerIndex] : null;
  const isFinished = activeTimer === null && timers.length > 0 && !isRunning && remainingTime === 0;

  // --- Local Storage: Load timers on initial mount ---
  useEffect(() => {
    try {
      const storedTimers = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (storedTimers) {
        const parsedTimers: Timer[] = JSON.parse(storedTimers);
        setTimers(parsedTimers);
        // Initialize remainingTime if timers are loaded
        if (parsedTimers.length > 0) {
          setRemainingTime(parsedTimers[0].duration);
        }
      }
    } catch (error) {
      console.error("Failed to parse timers from local storage:", error);
      // Fallback to empty timers if data is corrupted
      setTimers([]);
    }
  }, []); // Empty dependency array means this runs once on mount

  // --- Local Storage: Save timers whenever the 'timers' state changes ---
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(timers));
  }, [timers]);

  // Initialize remainingTime when timers change or app loads
  useEffect(() => {
    // Only initialize if there are timers and the countdown is not running/paused at a specific time
    // Also ensures remainingTime is updated if timers are loaded via localStorage or explicitly cleared/added
    if (!isRunning && timers.length > 0 && (remainingTime === 0 || currentRepetition === 1 && currentTimerIndex === 0)) {
      setRemainingTime(timers[0].duration);
    } else if (timers.length === 0) {
      setRemainingTime(0);
    }
  }, [timers, isRunning, currentRepetition, currentTimerIndex, remainingTime]);


  const startCountdown = useCallback(() => {
    if (!activeTimer) return; // No timer to start

    setIsRunning(true);
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
    }

    intervalRef.current = window.setInterval(() => {
      setRemainingTime((prevTime) => {
        if (prevTime > 1) {
          return prevTime - 1;
        } else {
          // Time for current repetition/timer is up
          if (activeTimer) { // Check activeTimer again for safety
            if (currentRepetition < activeTimer.repetitions) {
              // Next repetition of the same timer
              setCurrentRepetition((prevRep) => prevRep + 1);
              return activeTimer.duration;
            } else if (currentTimerIndex < timers.length - 1) {
              // Move to the next timer in the sequence
              setCurrentTimerIndex((prevIndex) => prevIndex + 1);
              setCurrentRepetition(1);
              const nextTimer = timers[currentTimerIndex + 1]; // Use currentTimerIndex + 1 here for the next timer
              return nextTimer ? nextTimer.duration : 0;
            } else {
              // All timers and repetitions complete
              if (intervalRef.current !== null) {
                clearInterval(intervalRef.current);
              }
              setIsRunning(false);
              return 0; // Explicitly set remainingTime to 0 to show completion
            }
          }
          return 0; // Fallback
        }
      });
    }, 1000);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timers, currentTimerIndex, currentRepetition, activeTimer]);


  const pauseCountdown = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
    }
    setIsRunning(false);
  }, []);

  const resetCountdown = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
    }
    setIsRunning(false);
    setCurrentTimerIndex(0);
    setCurrentRepetition(1);
    setRemainingTime(timers.length > 0 ? timers[0].duration : 0);
    setTimerToEdit(null); // Clear any active edit state
  }, [timers]);

  // Cleanup interval on component unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const handleAddTimer = useCallback((newTimer: Timer) => {
    setTimers((prevTimers) => {
      const updatedTimers = [...prevTimers, newTimer];
      // If adding the first timer, initialize remainingTime and reset
      if (prevTimers.length === 0) {
        resetCountdown(); // This will also set remainingTime to newTimer.duration
      }
      return updatedTimers;
    });
  }, [resetCountdown]);

  const handleRemoveTimer = useCallback((id: string) => {
    setTimers((prevTimers) => {
      const updatedTimers = prevTimers.filter((timer) => timer.id !== id);

      if (updatedTimers.length === 0) {
        resetCountdown();
        setRemainingTime(0);
        return updatedTimers;
      }

      // Determine if the removal affects the active timer or any prior timers
      const removedIndex = prevTimers.findIndex(timer => timer.id === id);
      if (removedIndex <= currentTimerIndex) {
        // If the active timer or a preceding one was removed, reset the sequence
        // This ensures currentTimerIndex points to a valid timer or 0 if it was the last.
        const newCurrentTimerIndex = Math.max(0, Math.min(currentTimerIndex, updatedTimers.length - 1));
        pauseCountdown();
        setCurrentTimerIndex(newCurrentTimerIndex);
        setCurrentRepetition(1);
        setRemainingTime(updatedTimers[newCurrentTimerIndex]?.duration || 0);
      }
      return updatedTimers;
    });
    setTimerToEdit(null); // Clear edit state if the edited timer is removed
  }, [currentTimerIndex, resetCountdown, pauseCountdown]);

  const handleEditTimer = useCallback((timer: Timer) => {
    setTimerToEdit(timer);
  }, []);

  const handleUpdateTimer = useCallback((updatedTimer: Timer) => {
    setTimers((prevTimers) => {
      const newTimers = prevTimers.map((t) => (t.id === updatedTimer.id ? updatedTimer : t));
      // If the currently active timer was edited, reset the countdown
      if (activeTimer?.id === updatedTimer.id) {
        pauseCountdown();
        // Recalculate remaining time for the updated active timer
        setRemainingTime(updatedTimer.duration);
        setCurrentRepetition(1); // Reset repetition if duration/reps changed
      } else if (prevTimers.some((t, idx) => t.id === updatedTimer.id && idx < currentTimerIndex)) {
        // If a timer before the active one was edited, reset the entire sequence
        resetCountdown();
      }
      return newTimers;
    });
    setTimerToEdit(null); // Clear edit state
  }, [activeTimer, currentTimerIndex, pauseCountdown, resetCountdown]);

  const handleDuplicateTimer = useCallback((id: string) => {
    setTimers((prevTimers) => {
      const targetTimer = prevTimers.find(timer => timer.id === id);
      if (!targetTimer) return prevTimers;

      const newTimer: Timer = {
        ...targetTimer,
        id: `timer-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`, // Generate new unique ID
        name: `${targetTimer.name} (Copy)`, // Optional: append "(Copy)" to the name
      };

      const updatedTimers = [...prevTimers, newTimer];
      // If the timer list was empty before duplication, reset the countdown
      if (prevTimers.length === 0) {
        resetCountdown();
      }
      return updatedTimers;
    });
  }, [resetCountdown]);


  const handleMoveTimer = useCallback((id: string, direction: 'up' | 'down') => {
    setTimers((prevTimers) => {
      const index = prevTimers.findIndex((timer) => timer.id === id);
      if (index === -1) return prevTimers;

      const newTimers = [...prevTimers];
      let newIndex = index;

      if (direction === 'up' && index > 0) {
        newIndex = index - 1;
      } else if (direction === 'down' && index < prevTimers.length - 1) {
        newIndex = index + 1;
      } else {
        return prevTimers; // No change needed
      }

      // Swap elements
      [newTimers[index], newTimers[newIndex]] = [newTimers[newIndex], newTimers[index]];

      // If the moved timer or the timer it swapped with was before or is the current active timer, reset the sequence
      if (Math.min(index, newIndex) <= currentTimerIndex) {
        resetCountdown();
      }
      return newTimers;
    });
  }, [currentTimerIndex, resetCountdown]);


  const handleClearAllTimers = useCallback(() => {
    setTimers([]);
    resetCountdown();
    setRemainingTime(0);
    setTimerToEdit(null);
  }, [resetCountdown]);

  const handleCloseSettings = useCallback(() => {
    setShowSettingsModal(false);
    setTimerToEdit(null); // Clear edit state when closing modal
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center p-4 sm:p-8 bg-gray-900 text-gray-100">
      <h1 className="text-4xl sm:text-5xl font-extrabold text-blue-400 mb-8 mt-4 text-center">
        Sequential Countdown
      </h1>

      <div className="w-full max-w-2xl">
        <CountdownDisplay
          activeTimer={activeTimer}
          currentRepetition={currentRepetition}
          totalRepetitions={activeTimer ? activeTimer.repetitions : 0}
          remainingTime={remainingTime}
          isRunning={isRunning}
          onStart={startCountdown}
          onPause={pauseCountdown}
          onReset={resetCountdown}
          isFinished={isFinished}
          onOpenSettings={() => setShowSettingsModal(true)}
        />
      </div>

      <Modal isOpen={showSettingsModal} onClose={handleCloseSettings} title="Manage Countdown Timers">
        <TimerForm
          onAddTimer={handleAddTimer}
          onUpdateTimer={handleUpdateTimer}
          timerToEdit={timerToEdit}
          onCancelEdit={() => setTimerToEdit(null)}
        />
        <TimerList
          timers={timers}
          onRemoveTimer={handleRemoveTimer}
          onEditTimer={handleEditTimer}
          onMoveTimer={handleMoveTimer}
          onDuplicateTimer={handleDuplicateTimer} // Pass new prop
          onClearAllTimers={handleClearAllTimers}
        />
      </Modal>
    </div>
  );
};

export default App;
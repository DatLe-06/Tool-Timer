import React, { useCallback } from 'react';
import { Timer } from '../types';
import Button from './Button';

interface TimerListProps {
  timers: Timer[];
  onRemoveTimer: (id: string) => void;
  onEditTimer: (timer: Timer) => void;
  onMoveTimer: (id: string, direction: 'up' | 'down') => void;
  onDuplicateTimer: (id: string) => void; // New prop
  onClearAllTimers: () => void;
}

const TimerList: React.FC<TimerListProps> = ({
  timers,
  onRemoveTimer,
  onEditTimer,
  onMoveTimer,
  onDuplicateTimer, // Destructure new prop
  onClearAllTimers,
}) => {
  const handleRemove = useCallback((id: string) => {
    if (window.confirm('Are you sure you want to remove this timer?')) {
      onRemoveTimer(id);
    }
  }, [onRemoveTimer]);

  const handleEdit = useCallback((timer: Timer) => {
    onEditTimer(timer);
  }, [onEditTimer]);

  const handleMove = useCallback((id: string, direction: 'up' | 'down') => {
    onMoveTimer(id, direction);
  }, [onMoveTimer]);

  const handleDuplicate = useCallback((id: string) => {
    onDuplicateTimer(id);
  }, [onDuplicateTimer]); // Use new prop

  const handleClearAll = useCallback(() => {
    if (window.confirm('Are you sure you want to clear all timers? This cannot be undone.')) {
      onClearAllTimers();
    }
  }, [onClearAllTimers]);

  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-xl">
      <h2 className="text-2xl font-bold mb-4 text-white">Configured Timers</h2>
      {timers.length === 0 ? (
        <p className="text-gray-400 italic">No timers configured yet. Add some above!</p>
      ) : (
        <>
          <ul className="space-y-3 mb-6" aria-label="Configured Timers List">
            {timers.map((timer, index) => (
              <li
                key={timer.id}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-gray-700 p-4 rounded-md shadow-sm border border-gray-600"
                aria-live="polite"
              >
                <div className="flex-grow mb-2 sm:mb-0">
                  <span className="text-lg font-medium text-white block">
                    {timer.name}
                  </span>
                  <span className="text-sm text-gray-300">
                    {timer.repetitions}x for {timer.duration} seconds
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2 mt-2 sm:mt-0">
                  <div className="flex space-x-2">
                    <Button
                      onClick={() => handleMove(timer.id, 'up')}
                      variant="secondary"
                      size="sm"
                      disabled={index === 0}
                      aria-label={`Move ${timer.name} up`}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 10l7-7m0 0l7 7m-7-7v18"
                        />
                      </svg>
                    </Button>
                    <Button
                      onClick={() => handleMove(timer.id, 'down')}
                      variant="secondary"
                      size="sm"
                      disabled={index === timers.length - 1}
                      aria-label={`Move ${timer.name} down`}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 14l-7 7m0 0l-7-7m7 7V3"
                        />
                      </svg>
                    </Button>
                  </div>
                  <Button
                    onClick={() => handleEdit(timer)}
                    variant="primary"
                    size="sm"
                    aria-label={`Edit ${timer.name}`}
                  >
                    Edit
                  </Button>
                  <Button
                    onClick={() => handleDuplicate(timer.id)} // New Duplicate button
                    variant="secondary"
                    size="sm"
                    aria-label={`Duplicate ${timer.name}`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m-4 7H4"
                      />
                    </svg>
                  </Button>
                  <Button
                    onClick={() => handleRemove(timer.id)}
                    variant="danger"
                    size="sm"
                    aria-label={`Remove ${timer.name}`}
                  >
                    Remove
                  </Button>
                </div>
              </li>
            ))}
          </ul>
          <Button onClick={handleClearAll} variant="secondary" size="md" className="w-full">
            Clear All Timers
          </Button>
        </>
      )}
    </div>
  );
};

export default TimerList;
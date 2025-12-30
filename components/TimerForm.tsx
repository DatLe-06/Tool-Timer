import React, { useState, useCallback, useEffect } from 'react';
import { Timer } from '../types';
import Button from './Button';

interface TimerFormProps {
  onAddTimer: (timer: Timer) => void;
  onUpdateTimer: (timer: Timer) => void;
  timerToEdit: Timer | null;
  onCancelEdit: () => void;
}

const TimerForm: React.FC<TimerFormProps> = ({ onAddTimer, onUpdateTimer, timerToEdit, onCancelEdit }) => {
  const [name, setName] = useState<string>('');
  const [repetitions, setRepetitions] = useState<number>(1);
  const [duration, setDuration] = useState<number>(60); // seconds

  useEffect(() => {
    if (timerToEdit) {
      setName(timerToEdit.name);
      setRepetitions(timerToEdit.repetitions);
      setDuration(timerToEdit.duration);
    } else {
      setName('');
      setRepetitions(1);
      setDuration(60);
    }
  }, [timerToEdit]);

  const handleSubmit = useCallback(() => {
    if (name.trim() === '') {
      alert('Timer name cannot be empty.');
      return;
    }
    if (repetitions <= 0) {
      alert('Repetitions must be a positive number.');
      return;
    }
    if (duration <= 0) {
      alert('Duration must be a positive number.');
      return;
    }

    if (timerToEdit) {
      const updatedTimer: Timer = {
        ...timerToEdit,
        name,
        repetitions,
        duration,
      };
      onUpdateTimer(updatedTimer);
    } else {
      const newTimer: Timer = {
        id: `timer-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`, // Unique ID
        name,
        repetitions,
        duration,
      };
      onAddTimer(newTimer);
    }
    // Reset form after submission
    setName('');
    setRepetitions(1);
    setDuration(60);
    onCancelEdit(); // Clear edit state in parent
  }, [name, repetitions, duration, timerToEdit, onAddTimer, onUpdateTimer, onCancelEdit]);

  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-xl mb-6">
      <h2 className="text-2xl font-bold mb-4 text-white">
        {timerToEdit ? 'Edit Timer' : 'Create New Timer'}
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div>
          <label htmlFor="timer-name" className="block text-sm font-medium text-gray-300 mb-1">
            Timer Name
          </label>
          <input
            type="text"
            id="timer-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full p-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:ring-blue-500 focus:border-blue-500"
            placeholder="e.g., Warm-up, Work Interval"
            aria-label="Timer Name"
          />
        </div>
        <div>
          <label htmlFor="repetitions" className="block text-sm font-medium text-gray-300 mb-1">
            Repetitions
          </label>
          <input
            type="number"
            id="repetitions"
            value={repetitions}
            onChange={(e) => setRepetitions(parseInt(e.target.value) || 1)}
            min="1"
            className="w-full p-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:ring-blue-500 focus:border-blue-500"
            aria-label="Number of Repetitions"
          />
        </div>
        <div>
          <label htmlFor="duration" className="block text-sm font-medium text-gray-300 mb-1">
            Duration (seconds)
          </label>
          <input
            type="number"
            id="duration"
            value={duration}
            onChange={(e) => setDuration(parseInt(e.target.value) || 1)}
            min="1"
            className="w-full p-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:ring-blue-500 focus:border-blue-500"
            aria-label="Duration in seconds"
          />
        </div>
      </div>
      <div className="flex space-x-4">
        <Button onClick={handleSubmit} variant="primary" size="md" className="w-full md:w-auto">
          {timerToEdit ? 'Update Timer' : 'Add Timer'}
        </Button>
        {timerToEdit && (
          <Button onClick={onCancelEdit} variant="secondary" size="md" className="w-full md:w-auto">
            Cancel
          </Button>
        )}
      </div>
    </div>
  );
};

export default TimerForm;
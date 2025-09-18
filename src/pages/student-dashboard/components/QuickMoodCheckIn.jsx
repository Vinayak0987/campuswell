import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const QuickMoodCheckIn = () => {
  const [selectedMood, setSelectedMood] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const moodOptions = [
    { emoji: '😊', label: 'Great', value: 5, color: 'text-green-500' },
    { emoji: '🙂', label: 'Good', value: 4, color: 'text-blue-500' },
    { emoji: '😐', label: 'Okay', value: 3, color: 'text-yellow-500' },
    { emoji: '😔', label: 'Low', value: 2, color: 'text-orange-500' },
    { emoji: '😢', label: 'Struggling', value: 1, color: 'text-red-500' }
  ];

  const handleMoodSelect = (mood) => {
    setSelectedMood(mood);
  };

  const handleSubmit = () => {
    if (selectedMood) {
      // Mock submission
      setIsSubmitted(true);
      setTimeout(() => {
        setIsSubmitted(false);
        setSelectedMood(null);
      }, 3000);
    }
  };

  if (isSubmitted) {
    return (
      <div className="bg-card rounded-xl p-6 border border-border shadow-gentle">
        <div className="text-center">
          <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Icon name="Check" size={32} color="var(--color-success)" />
          </div>
          <h3 className="font-heading font-semibold text-lg text-foreground mb-2">
            Thank you for checking in!
          </h3>
          <p className="font-body text-text-secondary mb-4">
            Your mood has been logged. Remember, it's okay to have ups and downs.
          </p>
          <div className="flex items-center justify-center space-x-2 text-success">
            <span className="text-2xl">{selectedMood?.emoji}</span>
            <span className="font-body font-medium">Feeling {selectedMood?.label}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl p-6 border border-border shadow-gentle">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-accent/10 rounded-full flex items-center justify-center">
            <Icon name="Heart" size={20} color="var(--color-accent)" />
          </div>
          <div>
            <h3 className="font-heading font-semibold text-lg text-foreground">
              Quick Mood Check-in
            </h3>
            <p className="font-caption text-sm text-text-secondary">
              How are you feeling right now?
            </p>
          </div>
        </div>
        <Link
          to="/anonymous-mood-check-in"
          className="font-caption text-sm text-primary hover:underline"
        >
          Detailed Check-in →
        </Link>
      </div>
      <div className="grid grid-cols-5 gap-3 mb-6">
        {moodOptions?.map((mood) => (
          <button
            key={mood?.value}
            onClick={() => handleMoodSelect(mood)}
            className={`flex flex-col items-center p-3 rounded-lg transition-all duration-200 ${
              selectedMood?.value === mood?.value
                ? 'bg-primary/10 border-2 border-primary scale-105' :'bg-muted/50 hover:bg-muted border-2 border-transparent hover:scale-102'
            }`}
          >
            <span className="text-2xl mb-1">{mood?.emoji}</span>
            <span className={`font-caption text-xs ${mood?.color}`}>
              {mood?.label}
            </span>
          </button>
        ))}
      </div>
      <div className="flex space-x-3">
        <Button
          variant="default"
          onClick={handleSubmit}
          disabled={!selectedMood}
          className="flex-1"
          iconName="Send"
          iconPosition="right"
        >
          Log Mood
        </Button>
        <Link to="/anonymous-mood-check-in" className="flex-1">
          <Button variant="outline" fullWidth>
            Detailed Assessment
          </Button>
        </Link>
      </div>
      <div className="mt-4 p-3 bg-muted/30 rounded-lg">
        <div className="flex items-center space-x-2">
          <Icon name="Lock" size={14} color="var(--color-text-secondary)" />
          <span className="font-caption text-xs text-text-secondary">
            Your mood data is private and helps us provide better support
          </span>
        </div>
      </div>
    </div>
  );
};

export default QuickMoodCheckIn;
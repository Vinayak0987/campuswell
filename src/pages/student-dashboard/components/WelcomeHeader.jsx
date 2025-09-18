import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';

const WelcomeHeader = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [userName] = useState('Priya'); // Mock user name

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // Update every minute

    return () => clearInterval(timer);
  }, []);

  const getGreeting = () => {
    const hour = currentTime?.getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const getMotivationalMessage = () => {
    const messages = [
      "Your mental health journey matters. Take it one step at a time.",
      "Remember, seeking help is a sign of strength, not weakness.",
      "Every small step towards wellness counts. You're doing great!",
      "Your wellbeing is important. Take care of yourself today.",
      "Progress, not perfection. You're on the right path."
    ];
    return messages?.[Math.floor(Math.random() * messages?.length)];
  };

  return (
    <div className="bg-gradient-to-r from-primary/10 via-accent/5 to-primary/5 rounded-xl p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
            <Icon name="User" size={24} color="var(--color-primary)" />
          </div>
          <div>
            <h1 className="font-heading font-semibold text-2xl text-foreground">
              {getGreeting()}, {userName}!
            </h1>
            <p className="font-caption text-sm text-text-secondary">
              {currentTime?.toLocaleDateString('en-IN', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
        </div>
        <div className="hidden sm:flex items-center space-x-2 bg-white/50 rounded-lg px-3 py-2">
          <Icon name="Clock" size={16} color="var(--color-text-secondary)" />
          <span className="font-mono text-sm text-text-secondary">
            {currentTime?.toLocaleTimeString('en-IN', { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </span>
        </div>
      </div>
      <div className="bg-white/60 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <Icon name="Heart" size={20} color="var(--color-accent)" className="mt-0.5" />
          <div>
            <p className="font-body text-foreground mb-1">
              {getMotivationalMessage()}
            </p>
            <p className="font-caption text-sm text-text-secondary">
              How are you feeling today? Let's check in with yourself.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeHeader;
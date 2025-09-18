import React from 'react';
import Icon from '../../../components/AppIcon';

const BreathingVisualizer = ({ 
  technique, 
  currentPhase, 
  isActive, 
  cycleCount, 
  instruction, 
  currentLanguage 
}) => {
  return (
    <div className="bg-card rounded-xl border border-border p-8">
      <div className="text-center">
        <div className={`w-32 h-32 mx-auto mb-6 rounded-full flex items-center justify-center transition-all duration-1000 ${
          isActive 
            ? currentPhase === 'inhale' 
              ? 'scale-110 bg-blue-500/20 border-4 border-blue-500' 
              : 'scale-90 bg-green-500/20 border-4 border-green-500'
            : 'bg-accent/10 border-4 border-accent/30'
        }`}>
          <Icon name="Wind" size={48} color="var(--color-accent)" />
        </div>
        
        <h3 className="font-heading font-medium text-xl text-foreground mb-2">
          {technique?.name}
        </h3>
        
        <p className="font-body text-lg text-accent mb-4">
          {instruction}
        </p>
        
        <div className="text-text-secondary">
          <p>
            {currentLanguage === 'hi' ? 'चक्र:' : 'Cycle:'} {cycleCount}
          </p>
        </div>
      </div>
    </div>
  );
};

export default BreathingVisualizer;
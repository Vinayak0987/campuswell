import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const CopingStrategiesPanel = () => {
  const [activeStrategy, setActiveStrategy] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const copingStrategies = [
    {
      id: 'breathing',
      title: 'Breathing Exercise',
      description: '4-7-8 breathing technique for immediate calm',
      icon: 'Wind',
      duration: '3 minutes',
      steps: [
        'Sit comfortably and close your eyes',
        'Inhale through your nose for 4 counts',
        'Hold your breath for 7 counts',
        'Exhale through your mouth for 8 counts',
        'Repeat this cycle 4 times'
      ],
      audioAvailable: true
    },
    {
      id: 'grounding',
      title: '5-4-3-2-1 Grounding',
      description: 'Use your senses to stay present',
      icon: 'Anchor',
      duration: '5 minutes',
      steps: [
        'Name 5 things you can see around you',
        'Name 4 things you can touch',
        'Name 3 things you can hear',
        'Name 2 things you can smell',
        'Name 1 thing you can taste'
      ],
      audioAvailable: false
    },
    {
      id: 'progressive',
      title: 'Progressive Muscle Relaxation',
      description: 'Tense and release muscle groups',
      icon: 'Zap',
      duration: '10 minutes',
      steps: [
        'Start with your toes, tense for 5 seconds',
        'Release and notice the relaxation',
        'Move up to your calves, repeat',
        'Continue through each muscle group',
        'End with your face and scalp'
      ],
      audioAvailable: true
    },
    {
      id: 'mindfulness',
      title: 'Mindful Observation',
      description: 'Focus on the present moment',
      icon: 'Eye',
      duration: '5 minutes',
      steps: [
        'Choose an object in your environment',
        'Observe it without judgment',
        'Notice its color, texture, shape',
        'If your mind wanders, gently return focus',
        'Continue for 5 minutes'
      ],
      audioAvailable: false
    }
  ];

  const handleStartStrategy = (strategy) => {
    setActiveStrategy(strategy);
    if (strategy?.audioAvailable) {
      setIsPlaying(true);
      // Audio playback logic would be implemented here
      setTimeout(() => setIsPlaying(false), 3000); // Mock audio duration
    }
  };

  const handleStopStrategy = () => {
    setActiveStrategy(null);
    setIsPlaying(false);
  };

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 bg-accent/20 rounded-full flex items-center justify-center">
          <Icon name="Heart" size={20} color="var(--color-accent)" />
        </div>
        <div>
          <h2 className="font-heading font-semibold text-xl text-foreground">
            Immediate Coping Strategies
          </h2>
          <p className="font-caption text-sm text-text-secondary">
            Quick techniques to help you feel better right now
          </p>
        </div>
      </div>
      {!activeStrategy ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {copingStrategies?.map((strategy) => (
            <div
              key={strategy?.id}
              className="p-4 bg-muted/30 rounded-lg border border-transparent hover:border-primary/20 hover:bg-primary/5 transition-all duration-200 cursor-pointer"
              onClick={() => handleStartStrategy(strategy)}
            >
              <div className="flex items-start space-x-3">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Icon name={strategy?.icon} size={20} color="var(--color-primary)" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-body font-medium text-foreground">
                      {strategy?.title}
                    </h3>
                    <span className="font-caption text-xs text-text-secondary">
                      {strategy?.duration}
                    </span>
                  </div>
                  <p className="font-caption text-sm text-text-secondary mb-3">
                    {strategy?.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {strategy?.audioAvailable && (
                        <div className="flex items-center space-x-1">
                          <Icon name="Volume2" size={14} color="var(--color-accent)" />
                          <span className="font-caption text-xs text-accent">Audio Guide</span>
                        </div>
                      )}
                    </div>
                    <Icon name="ChevronRight" size={16} color="var(--color-text-secondary)" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <Icon name={activeStrategy?.icon} size={24} color="var(--color-primary)" />
              </div>
              <div>
                <h3 className="font-heading font-semibold text-lg text-foreground">
                  {activeStrategy?.title}
                </h3>
                <p className="font-caption text-sm text-text-secondary">
                  {activeStrategy?.description}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              onClick={handleStopStrategy}
              iconName="X"
              size="sm"
            >
              Close
            </Button>
          </div>

          {activeStrategy?.audioAvailable && (
            <div className="bg-accent/10 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <Icon name="Volume2" size={20} color="var(--color-accent)" />
                  <span className="font-body font-medium text-foreground">Audio Guide</span>
                </div>
                <span className="font-caption text-sm text-text-secondary">
                  {activeStrategy?.duration}
                </span>
              </div>
              <div className="flex items-center space-x-4">
                <Button
                  variant={isPlaying ? "outline" : "default"}
                  onClick={() => setIsPlaying(!isPlaying)}
                  iconName={isPlaying ? "Pause" : "Play"}
                  iconPosition="left"
                >
                  {isPlaying ? 'Pause' : 'Play'}
                </Button>
                <div className="flex-1 h-2 bg-muted rounded-full">
                  <div className={`h-full bg-accent rounded-full transition-all duration-300 ${
                    isPlaying ? 'w-1/3' : 'w-0'
                  }`} />
                </div>
              </div>
            </div>
          )}

          <div className="space-y-4">
            <h4 className="font-body font-medium text-foreground">Follow these steps:</h4>
            <div className="space-y-3">
              {activeStrategy?.steps?.map((step, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="font-caption text-xs font-medium text-primary">
                      {index + 1}
                    </span>
                  </div>
                  <p className="font-body text-sm text-foreground">
                    {step}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex space-x-3">
            <Button
              variant="outline"
              onClick={handleStopStrategy}
              className="flex-1"
            >
              Try Another Strategy
            </Button>
            <Button
              variant="default"
              onClick={() => handleStartStrategy(activeStrategy)}
              className="flex-1"
              iconName="RotateCcw"
              iconPosition="left"
            >
              Restart
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CopingStrategiesPanel;
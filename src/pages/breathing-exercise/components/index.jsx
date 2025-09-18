import React from 'react';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';

export const TechniqueSelector = ({ techniques, selectedTechnique, onTechniqueChange, disabled }) => (
  <div className="bg-card rounded-xl border border-border p-4">
    <h3 className="font-heading font-medium text-foreground mb-3">Techniques</h3>
    <div className="space-y-2">
      {Object.entries(techniques).map(([key, technique]) => (
        <button
          key={key}
          onClick={() => onTechniqueChange(key)}
          disabled={disabled}
          className={`w-full p-3 text-left rounded-lg transition-all ${
            selectedTechnique === key
              ? 'bg-accent text-white'
              : 'bg-muted text-foreground hover:bg-accent/10'
          }`}
        >
          <div className="font-medium">{technique.name}</div>
          <div className="text-sm opacity-80">{technique.description}</div>
        </button>
      ))}
    </div>
  </div>
);

export const SessionControls = ({ 
  isActive, 
  isSessionComplete, 
  onStart, 
  onPause, 
  onStop, 
  sessionDuration, 
  cycleCount, 
  targetCycles 
}) => (
  <div className="bg-card rounded-xl border border-border p-4">
    <div className="flex items-center justify-between mb-4">
      <div className="text-text-secondary">
        <span>Duration: {sessionDuration}</span>
        <span className="ml-4">Progress: {cycleCount}/{targetCycles}</span>
      </div>
    </div>
    <div className="flex space-x-2">
      {!isActive ? (
        <Button onClick={onStart} disabled={isSessionComplete}>
          <Icon name="Play" size={16} className="mr-2" />
          Start
        </Button>
      ) : (
        <Button onClick={onPause}>
          <Icon name="Pause" size={16} className="mr-2" />
          Pause
        </Button>
      )}
      <Button variant="outline" onClick={onStop}>
        <Icon name="Square" size={16} className="mr-2" />
        Stop
      </Button>
    </div>
  </div>
);

export const ProgressTracker = ({ sessionDuration, cycleCount, targetCycles }) => (
  <div className="bg-card rounded-xl border border-border p-4">
    <h3 className="font-heading font-medium text-foreground mb-3">Progress</h3>
    <div className="w-full bg-muted rounded-full h-2 mb-2">
      <div 
        className="bg-accent h-2 rounded-full transition-all" 
        style={{ width: `${(cycleCount / targetCycles) * 100}%` }}
      />
    </div>
    <p className="text-sm text-text-secondary">
      {cycleCount} of {targetCycles} cycles completed
    </p>
  </div>
);

export const GroupSession = ({ groupId, sessionId, isActive, technique }) => (
  <div className="bg-card rounded-xl border border-border p-4">
    <h3 className="font-heading font-medium text-foreground mb-3">Group Session</h3>
    <p className="text-sm text-text-secondary">
      Connected to group: {groupId}
    </p>
  </div>
);
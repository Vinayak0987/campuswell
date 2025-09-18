import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const SafetyPlanAccess = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [completedSteps, setCompletedSteps] = useState([]);

  const safetyPlanSteps = [
    {
      id: 'warning-signs',
      title: 'Recognize Warning Signs',
      description: 'Identify your personal crisis warning signs',
      icon: 'AlertTriangle',
      content: [
        'Feeling overwhelmed or hopeless',
        'Difficulty sleeping or eating',
        'Withdrawing from friends and family',
        'Increased anxiety or panic attacks',
        'Thoughts of self-harm'
      ]
    },
    {
      id: 'coping-strategies',
      title: 'Use Coping Strategies',
      description: 'Apply techniques that have helped before',
      icon: 'Shield',
      content: [
        'Practice deep breathing exercises',
        'Listen to calming music',
        'Take a warm shower or bath',
        'Write in a journal',
        'Go for a walk in nature'
      ]
    },
    {
      id: 'social-contacts',
      title: 'Reach Out to Support',
      description: 'Contact people who can provide support',
      icon: 'Users',
      content: [
        'Call a trusted friend or family member',
        'Text your support buddy',
        'Visit a safe person nearby',
        'Join an online support group',
        'Contact your counselor'
      ]
    },
    {
      id: 'professional-help',
      title: 'Contact Professionals',
      description: 'Reach out to mental health professionals',
      icon: 'UserCheck',
      content: [
        'Call campus counseling center',
        'Contact your therapist',
        'Call crisis helpline',
        'Visit emergency services if needed',
        'Use crisis chat services'
      ]
    },
    {
      id: 'environment-safety',
      title: 'Make Environment Safe',
      description: 'Remove or secure potentially harmful items',
      icon: 'Home',
      content: [
        'Remove or secure sharp objects',
        'Ask someone to stay with you',
        'Go to a safe, public place',
        'Avoid alcohol and substances',
        'Stay in well-lit areas'
      ]
    }
  ];

  const handleStepComplete = (stepId) => {
    if (completedSteps?.includes(stepId)) {
      setCompletedSteps(completedSteps?.filter(id => id !== stepId));
    } else {
      setCompletedSteps([...completedSteps, stepId]);
    }
  };

  const handleEmergencyCall = () => {
    window.location.href = 'tel:112';
  };

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-success/20 rounded-full flex items-center justify-center">
            <Icon name="Shield" size={20} color="var(--color-success)" />
          </div>
          <div>
            <h2 className="font-heading font-semibold text-xl text-foreground">
              Personal Safety Plan
            </h2>
            <p className="font-caption text-sm text-text-secondary">
              Step-by-step guide to manage crisis situations
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          onClick={() => setIsExpanded(!isExpanded)}
          iconName={isExpanded ? "ChevronUp" : "ChevronDown"}
          size="sm"
        >
          {isExpanded ? 'Collapse' : 'Expand'}
        </Button>
      </div>
      {/* Emergency Alert */}
      <div className="bg-error/10 border border-error/20 rounded-lg p-4 mb-6">
        <div className="flex items-start space-x-3">
          <Icon name="AlertCircle" size={20} color="var(--color-error)" className="mt-0.5" />
          <div className="flex-1">
            <p className="font-body font-medium text-error mb-2">
              If you're in immediate danger or having thoughts of self-harm:
            </p>
            <Button
              variant="destructive"
              onClick={handleEmergencyCall}
              iconName="Phone"
              iconPosition="left"
              className="emergency-pulse"
            >
              Call Emergency Services (112)
            </Button>
          </div>
        </div>
      </div>
      {/* Progress Indicator */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="font-caption text-sm text-text-secondary">
            Safety Plan Progress
          </span>
          <span className="font-caption text-sm font-medium text-primary">
            {completedSteps?.length}/{safetyPlanSteps?.length} steps completed
          </span>
        </div>
        <div className="w-full h-2 bg-muted rounded-full">
          <div 
            className="h-full bg-success rounded-full transition-all duration-300"
            style={{ width: `${(completedSteps?.length / safetyPlanSteps?.length) * 100}%` }}
          />
        </div>
      </div>
      {/* Safety Plan Steps */}
      <div className="space-y-4">
        {safetyPlanSteps?.map((step, index) => {
          const isCompleted = completedSteps?.includes(step?.id);
          const isExpanded = isExpanded || index === 0; // Always show first step

          return (
            <div
              key={step?.id}
              className={`border rounded-lg transition-all duration-200 ${
                isCompleted 
                  ? 'border-success/30 bg-success/5' :'border-border bg-muted/20'
              }`}
            >
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      isCompleted 
                        ? 'bg-success text-white' :'bg-muted text-text-secondary'
                    }`}>
                      {isCompleted ? (
                        <Icon name="Check" size={16} color="white" />
                      ) : (
                        <span className="font-caption text-sm font-medium">
                          {index + 1}
                        </span>
                      )}
                    </div>
                    <div>
                      <h3 className="font-body font-medium text-foreground">
                        {step?.title}
                      </h3>
                      <p className="font-caption text-sm text-text-secondary">
                        {step?.description}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    onClick={() => handleStepComplete(step?.id)}
                    iconName={isCompleted ? "CheckCircle" : "Circle"}
                    size="sm"
                    className={isCompleted ? 'text-success' : 'text-text-secondary'}
                  />
                </div>

                {isExpanded && (
                  <div className="mt-4 ml-11">
                    <ul className="space-y-2">
                      {step?.content?.map((item, itemIndex) => (
                        <li key={itemIndex} className="flex items-start space-x-2">
                          <Icon 
                            name="ArrowRight" 
                            size={14} 
                            color="var(--color-text-secondary)" 
                            className="mt-0.5 flex-shrink-0" 
                          />
                          <span className="font-caption text-sm text-text-secondary">
                            {item}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {/* Action Buttons */}
      <div className="flex space-x-3 mt-6">
        <Button
          variant="outline"
          onClick={() => setCompletedSteps([])}
          iconName="RotateCcw"
          iconPosition="left"
          className="flex-1"
        >
          Reset Plan
        </Button>
        <Button
          variant="default"
          onClick={() => {
            // Save safety plan progress logic
            alert('Safety plan progress saved');
          }}
          iconName="Save"
          iconPosition="left"
          className="flex-1"
        >
          Save Progress
        </Button>
      </div>
    </div>
  );
};

export default SafetyPlanAccess;
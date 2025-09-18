import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const CommunityGuidelines = () => {
  const [isExpanded, setIsExpanded] = useState(false);

  const guidelines = [
    {
      title: "Respect & Kindness",
      description: "Treat everyone with respect and compassion. We\'re all here to support each other.",
      icon: "Heart",
      color: "text-success"
    },
    {
      title: "Anonymous Identity",
      description: "Maintain anonymity. Don't share personal details that could identify you or others.",
      icon: "Shield",
      color: "text-primary"
    },
    {
      title: "Trigger Warnings",
      description: "Use trigger warnings for sensitive content including self-harm, abuse, or trauma.",
      icon: "AlertTriangle",
      color: "text-warning"
    },
    {
      title: "No Medical Advice",
      description: "Share experiences, not medical advice. Encourage professional help when needed.",
      icon: "Stethoscope",
      color: "text-accent"
    },
    {
      title: "Report Concerns",
      description: "Report harmful content or behavior. Our peer moderators review all reports.",
      icon: "Flag",
      color: "text-error"
    },
    {
      title: "Cultural Sensitivity",
      description: "Respect diverse backgrounds, beliefs, and experiences of our community members.",
      icon: "Globe",
      color: "text-secondary"
    }
  ];

  const safetyFeatures = [
    "24/7 automated content filtering",
    "Trained peer moderator oversight",
    "Crisis escalation protocols",
    "Anonymous reporting system",
    "Professional counselor backup"
  ];

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Icon name="Shield" size={20} color="var(--color-primary)" />
          <h3 className="font-heading font-semibold text-lg text-foreground">
            Community Guidelines
          </h3>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <Icon name={isExpanded ? "ChevronUp" : "ChevronDown"} size={16} />
        </Button>
      </div>
      <div className="space-y-4">
        {guidelines?.slice(0, isExpanded ? guidelines?.length : 3)?.map((guideline, index) => (
          <div key={index} className="flex items-start space-x-3">
            <div className={`w-8 h-8 rounded-lg bg-muted/50 flex items-center justify-center flex-shrink-0`}>
              <Icon name={guideline?.icon} size={16} color={`var(--color-${guideline?.color?.replace('text-', '')})`} />
            </div>
            <div>
              <h4 className="font-body font-medium text-foreground mb-1">
                {guideline?.title}
              </h4>
              <p className="font-caption text-sm text-text-secondary">
                {guideline?.description}
              </p>
            </div>
          </div>
        ))}
      </div>
      {isExpanded && (
        <div className="mt-6 pt-6 border-t border-border">
          <h4 className="font-body font-medium text-foreground mb-3">
            Safety Features
          </h4>
          <div className="space-y-2">
            {safetyFeatures?.map((feature, index) => (
              <div key={index} className="flex items-center space-x-2">
                <Icon name="Check" size={14} color="var(--color-success)" />
                <span className="font-caption text-sm text-text-secondary">
                  {feature}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="mt-6 pt-4 border-t border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Icon name="Users" size={16} color="var(--color-text-secondary)" />
            <span className="font-caption text-sm text-text-secondary">
              2,847 community members
            </span>
          </div>
          <Button variant="outline" size="sm">
            Full Guidelines
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CommunityGuidelines;
import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const EmergencyContactCard = ({ contact, onCall, onMessage, priority = 'normal' }) => {
  const getPriorityStyles = () => {
    switch (priority) {
      case 'critical':
        return 'border-error bg-error/5 hover:bg-error/10';
      case 'urgent':
        return 'border-warning bg-warning/5 hover:bg-warning/10';
      default:
        return 'border-border bg-card hover:bg-muted/50';
    }
  };

  const getPriorityIcon = () => {
    switch (priority) {
      case 'critical':
        return { name: 'AlertTriangle', color: 'var(--color-error)' };
      case 'urgent':
        return { name: 'AlertCircle', color: 'var(--color-warning)' };
      default:
        return { name: 'Phone', color: 'var(--color-primary)' };
    }
  };

  const priorityIcon = getPriorityIcon();

  return (
    <div className={`p-6 rounded-lg border-2 transition-all duration-200 ${getPriorityStyles()}`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
            priority === 'critical' ? 'bg-error/20' : 
            priority === 'urgent' ? 'bg-warning/20' : 'bg-primary/20'
          }`}>
            <Icon 
              name={priorityIcon?.name} 
              size={24} 
              color={priorityIcon?.color} 
              strokeWidth={2.5} 
            />
          </div>
          <div>
            <h3 className="font-heading font-semibold text-lg text-foreground">
              {contact?.name}
            </h3>
            <p className="font-caption text-sm text-text-secondary">
              {contact?.description}
            </p>
          </div>
        </div>
        {contact?.available && (
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-success rounded-full animate-pulse" />
            <span className="font-caption text-xs text-success font-medium">
              Available Now
            </span>
          </div>
        )}
      </div>
      <div className="mb-4">
        <div className="flex items-center space-x-2 mb-2">
          <Icon name="Phone" size={16} color="var(--color-text-secondary)" />
          <span className="font-mono text-lg font-semibold text-foreground">
            {contact?.number}
          </span>
        </div>
        {contact?.languages && (
          <div className="flex items-center space-x-2">
            <Icon name="Globe" size={14} color="var(--color-text-secondary)" />
            <span className="font-caption text-sm text-text-secondary">
              Languages: {contact?.languages?.join(', ')}
            </span>
          </div>
        )}
      </div>
      {contact?.waitTime && (
        <div className="mb-4 p-3 bg-muted/50 rounded-lg">
          <div className="flex items-center space-x-2">
            <Icon name="Clock" size={16} color="var(--color-text-secondary)" />
            <span className="font-caption text-sm text-text-secondary">
              Expected wait time: {contact?.waitTime}
            </span>
          </div>
        </div>
      )}
      <div className="flex space-x-3">
        <Button
          variant={priority === 'critical' ? 'destructive' : 'default'}
          onClick={() => onCall(contact?.number)}
          className="flex-1"
          iconName="Phone"
          iconPosition="left"
        >
          Call Now
        </Button>
        {contact?.supportsChat && (
          <Button
            variant="outline"
            onClick={() => onMessage(contact?.id)}
            iconName="MessageCircle"
            iconPosition="left"
          >
            Chat
          </Button>
        )}
      </div>
    </div>
  );
};

export default EmergencyContactCard;
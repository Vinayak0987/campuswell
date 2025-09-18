import React from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const QuickActions = () => {
  const emergencyContacts = [
    {
      name: 'Campus Crisis Line',
      number: '1800-XXX-XXXX',
      description: '24/7 immediate support',
      type: 'primary'
    },
    {
      name: 'AASRA Helpline',
      number: '9152987821',
      description: 'National suicide prevention',
      type: 'critical'
    }
  ];

  const quickActions = [
    {
      title: 'Emergency Help',
      description: 'Immediate crisis support',
      icon: 'Phone',
      action: 'emergency',
      color: 'bg-red-500',
      textColor: 'text-white'
    },
    {
      title: 'Anonymous Chat',
      description: 'Talk to a peer supporter',
      icon: 'MessageCircle',
      action: 'chat',
      color: 'bg-blue-500',
      textColor: 'text-white'
    },
    {
      title: 'Breathing Exercise',
      description: '5-minute guided relaxation',
      icon: 'Wind',
      action: 'breathing',
      color: 'bg-green-500',
      textColor: 'text-white'
    },
    {
      title: 'Find Counselor',
      description: 'Connect with professional',
      icon: 'UserCheck',
      action: 'counselor',
      color: 'bg-purple-500',
      textColor: 'text-white'
    }
  ];

  const handleQuickAction = (action) => {
    switch (action) {
      case 'emergency':
        // Mock emergency action
        if (window.confirm('This would connect you to emergency support. Continue?')) {
          window.location.href = '/crisis-support-center';
        }
        break;
      case 'chat':
        // Mock chat action
        alert('Anonymous chat feature would open here. Redirecting to peer support.');
        window.location.href = '/peer-support-forums';
        break;
      case 'breathing':
        // Mock breathing exercise
        alert('Breathing exercise would start here. This would be a guided audio/visual experience.');
        break;
      case 'counselor':
        // Mock counselor finder
        window.location.href = '/appointment-booking';
        break;
      default:
        break;
    }
  };

  const handleEmergencyCall = (number) => {
    if (window.confirm(`Call ${number} for immediate support?`)) {
      window.location.href = `tel:${number}`;
    }
  };

  return (
    <div className="bg-card rounded-xl p-6 border border-border shadow-gentle">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-heading font-semibold text-lg text-foreground">
            Quick Actions
          </h3>
          <p className="font-caption text-sm text-text-secondary">
            Immediate support when you need it most
          </p>
        </div>
        <Link
          to="/crisis-support-center"
          className="font-caption text-sm text-primary hover:underline"
        >
          All Resources →
        </Link>
      </div>
      {/* Emergency Contacts */}
      <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
        <div className="flex items-center space-x-2 mb-3">
          <Icon name="AlertTriangle" size={18} color="var(--color-error)" />
          <span className="font-body font-medium text-error">
            Emergency Contacts
          </span>
        </div>
        <div className="space-y-2">
          {emergencyContacts?.map((contact, index) => (
            <div key={index} className="flex items-center justify-between">
              <div>
                <p className="font-body text-sm text-foreground">
                  {contact?.name}
                </p>
                <p className="font-caption text-xs text-text-secondary">
                  {contact?.description}
                </p>
              </div>
              <Button
                variant={contact?.type === 'critical' ? 'destructive' : 'outline'}
                size="sm"
                onClick={() => handleEmergencyCall(contact?.number)}
                iconName="Phone"
                iconPosition="left"
              >
                Call
              </Button>
            </div>
          ))}
        </div>
      </div>
      {/* Quick Action Buttons */}
      <div className="grid grid-cols-2 gap-3">
        {quickActions?.map((action, index) => (
          <button
            key={index}
            onClick={() => handleQuickAction(action?.action)}
            className={`${action?.color} ${action?.textColor} rounded-lg p-4 text-left hover:opacity-90 transition-opacity duration-200`}
          >
            <div className="flex items-center justify-between mb-2">
              <Icon name={action?.icon} size={20} color="white" />
              <Icon name="ArrowUpRight" size={16} color="white" />
            </div>
            <h4 className="font-body font-medium text-sm mb-1">
              {action?.title}
            </h4>
            <p className="font-caption text-xs opacity-90">
              {action?.description}
            </p>
          </button>
        ))}
      </div>
      {/* Privacy Notice */}
      <div className="mt-4 p-3 bg-muted/30 rounded-lg">
        <div className="flex items-center space-x-2">
          <Icon name="Shield" size={14} color="var(--color-success)" />
          <span className="font-caption text-xs text-text-secondary">
            All interactions are confidential and secure
          </span>
        </div>
      </div>
    </div>
  );
};

export default QuickActions;
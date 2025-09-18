import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../AppIcon';
import Button from './Button';

const EmergencyOverlay = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  const emergencyContacts = [
    {
      name: 'Campus Crisis Helpline',
      number: '1800-XXX-XXXX',
      description: '24/7 immediate crisis support',
      type: 'primary'
    },
    {
      name: 'National Suicide Prevention',
      number: '9152987821',
      description: 'AASRA - 24x7 helpline',
      type: 'critical'
    },
    {
      name: 'Campus Security',
      number: 'XXX-XXX-XXXX',
      description: 'On-campus emergency response',
      type: 'security'
    },
    {
      name: 'Local Emergency Services',
      number: '112',
      description: 'Police, Fire, Medical emergency',
      type: 'emergency'
    }
  ];

  const quickActions = [
    {
      label: 'Crisis Chat',
      icon: 'MessageCircle',
      description: 'Start anonymous crisis chat',
      action: 'chat'
    },
    {
      label: 'Find Counselor',
      icon: 'UserCheck',
      description: 'Connect with available counselor',
      action: 'counselor'
    },
    {
      label: 'Safety Plan',
      icon: 'Shield',
      description: 'Access your safety plan',
      action: 'safety'
    },
    {
      label: 'Breathing Exercise',
      icon: 'Wind',
      description: 'Guided breathing for anxiety',
      action: 'breathing'
    }
  ];

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const handleCall = (number) => {
    window.location.href = `tel:${number}`;
  };

  const handleQuickAction = (action) => {
    switch (action) {
      case 'chat':
        // Implement crisis chat logic
        break;
      case 'counselor':
        // Implement counselor connection logic
        break;
      case 'safety':
        // Implement safety plan access logic
        break;
      case 'breathing':
        // Implement breathing exercise logic
        break;
      default:
        break;
    }
  };

  if (!isVisible) return null;

  return (
    <>
      {/* Emergency Floating Action Button */}
      <div className="fixed bottom-6 right-6 z-1000">
        <Button
          variant="destructive"
          size="lg"
          onClick={() => setIsOpen(true)}
          className="w-14 h-14 rounded-full shadow-gentle-xl emergency-pulse hover:scale-105 transition-transform duration-200"
          aria-label="Emergency Crisis Support"
        >
          <Icon name="Phone" size={24} color="white" strokeWidth={2.5} />
        </Button>
      </div>
      {/* Emergency Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-1000 bg-black/50 backdrop-blur-sm">
          <div className="flex items-center justify-center min-h-screen p-4">
            <div className="bg-card rounded-lg shadow-gentle-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-border bg-error/5">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-error rounded-full flex items-center justify-center">
                    <Icon name="AlertTriangle" size={20} color="white" strokeWidth={2.5} />
                  </div>
                  <div>
                    <h2 className="font-heading font-semibold text-xl text-foreground">
                      Crisis Support Center
                    </h2>
                    <p className="font-caption text-sm text-text-secondary">
                      Immediate help is available 24/7
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsOpen(false)}
                  className="text-text-secondary hover:text-foreground"
                >
                  <Icon name="X" size={20} />
                </Button>
              </div>

              {/* Emergency Notice */}
              <div className="p-6 bg-error/10 border-b border-border">
                <div className="flex items-start space-x-3">
                  <Icon name="AlertCircle" size={20} color="var(--color-error)" className="mt-0.5" />
                  <div>
                    <p className="font-body font-medium text-error mb-1">
                      If you're in immediate danger, call emergency services (112) now.
                    </p>
                    <p className="font-caption text-sm text-text-secondary">
                      For mental health crisis support, use the resources below or visit our{' '}
                      <Link 
                        to="/crisis-support-center" 
                        onClick={() => setIsOpen(false)}
                        className="text-primary hover:underline"
                      >
                        Crisis Support Center
                      </Link>
                    </p>
                  </div>
                </div>
              </div>

              {/* Emergency Contacts */}
              <div className="p-6 border-b border-border">
                <h3 className="font-heading font-medium text-lg text-foreground mb-4">
                  Emergency Contacts
                </h3>
                <div className="space-y-3">
                  {emergencyContacts?.map((contact, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors duration-200"
                    >
                      <div className="flex-1">
                        <h4 className="font-body font-medium text-foreground">
                          {contact?.name}
                        </h4>
                        <p className="font-caption text-sm text-text-secondary">
                          {contact?.description}
                        </p>
                        <p className="font-mono text-sm text-primary font-medium mt-1">
                          {contact?.number}
                        </p>
                      </div>
                      <Button
                        variant={contact?.type === 'critical' ? 'destructive' : 'outline'}
                        size="sm"
                        onClick={() => handleCall(contact?.number)}
                        className="ml-4"
                      >
                        <Icon name="Phone" size={16} className="mr-2" />
                        Call
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="p-6">
                <h3 className="font-heading font-medium text-lg text-foreground mb-4">
                  Immediate Support Options
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {quickActions?.map((action, index) => (
                    <button
                      key={index}
                      onClick={() => handleQuickAction(action?.action)}
                      className="flex items-center space-x-3 p-4 bg-muted/50 rounded-lg hover:bg-primary/10 hover:border-primary/20 border border-transparent transition-all duration-200 text-left"
                    >
                      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                        <Icon name={action?.icon} size={20} color="var(--color-primary)" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-body font-medium text-foreground">
                          {action?.label}
                        </h4>
                        <p className="font-caption text-sm text-text-secondary">
                          {action?.description}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Footer */}
              <div className="p-6 bg-muted/30 border-t border-border">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Icon name="Lock" size={16} color="var(--color-text-secondary)" />
                    <span className="font-caption text-sm text-text-secondary">
                      All conversations are confidential
                    </span>
                  </div>
                  <Link
                    to="/crisis-support-center"
                    onClick={() => setIsOpen(false)}
                    className="font-caption text-sm text-primary hover:underline"
                  >
                    View all resources →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default EmergencyOverlay;
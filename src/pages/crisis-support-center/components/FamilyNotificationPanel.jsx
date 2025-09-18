import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import { Checkbox } from '../../../components/ui/Checkbox';

const FamilyNotificationPanel = () => {
  const [selectedContacts, setSelectedContacts] = useState([]);
  const [customMessage, setCustomMessage] = useState('');
  const [notificationSent, setNotificationSent] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const emergencyContacts = [
    {
      id: 'mother',
      name: 'Priya Sharma (Mother)',
      phone: '+91-98765-43210',
      relationship: 'Mother',
      preferred: true
    },
    {
      id: 'father',
      name: 'Rajesh Sharma (Father)',
      phone: '+91-98765-43211',
      relationship: 'Father',
      preferred: true
    },
    {
      id: 'sibling',
      name: 'Arjun Sharma (Brother)',
      phone: '+91-98765-43212',
      relationship: 'Sibling',
      preferred: false
    },
    {
      id: 'guardian',
      name: 'Dr. Meera Patel (Guardian)',
      phone: '+91-98765-43213',
      relationship: 'Guardian',
      preferred: false
    }
  ];

  const messageTemplates = [
    {
      id: 'general',
      title: 'General Support Request',
      message: `I'm reaching out because I need some support right now. I'm safe but would appreciate talking to you. Please call me when you can.`
    },
    {
      id: 'urgent',
      title: 'Urgent Support Needed',
      message: `I'm going through a difficult time and need immediate support. I'm currently safe but would really appreciate your help. Please contact me as soon as possible.`
    },
    {
      id: 'professional',
      title: 'Professional Support Involved',
      message: `I wanted to let you know that I'm seeking professional help for my mental health. I'm in a safe place and getting the support I need. I'd like to talk to you about this when you're available.`
    }
  ];

  const handleContactToggle = (contactId) => {
    if (selectedContacts?.includes(contactId)) {
      setSelectedContacts(selectedContacts?.filter(id => id !== contactId));
    } else {
      setSelectedContacts([...selectedContacts, contactId]);
    }
  };

  const handleTemplateSelect = (template) => {
    setCustomMessage(template?.message);
  };

  const handleSendNotification = () => {
    if (selectedContacts?.length === 0) {
      alert('Please select at least one contact to notify.');
      return;
    }

    // Mock notification sending
    setNotificationSent(true);
    setTimeout(() => {
      setNotificationSent(false);
      setSelectedContacts([]);
      setCustomMessage('');
    }, 3000);
  };

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-warning/20 rounded-full flex items-center justify-center">
            <Icon name="Users" size={20} color="var(--color-warning)" />
          </div>
          <div>
            <h2 className="font-heading font-semibold text-xl text-foreground">
              Family Notification
            </h2>
            <p className="font-caption text-sm text-text-secondary">
              Discreetly notify your support network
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
      {notificationSent && (
        <div className="bg-success/10 border border-success/20 rounded-lg p-4 mb-6">
          <div className="flex items-center space-x-3">
            <Icon name="CheckCircle" size={20} color="var(--color-success)" />
            <div>
              <p className="font-body font-medium text-success">
                Notification sent successfully
              </p>
              <p className="font-caption text-sm text-text-secondary">
                Your selected contacts have been notified and will reach out to you soon.
              </p>
            </div>
          </div>
        </div>
      )}
      {/* Privacy Notice */}
      <div className="bg-muted/50 rounded-lg p-4 mb-6">
        <div className="flex items-start space-x-3">
          <Icon name="Lock" size={16} color="var(--color-text-secondary)" className="mt-0.5" />
          <div>
            <p className="font-caption text-sm text-text-secondary">
              <strong>Privacy Protected:</strong> Only the contacts you select will be notified. 
              Your message will be sent discreetly without revealing specific details about your situation.
            </p>
          </div>
        </div>
      </div>
      {/* Emergency Contacts Selection */}
      <div className="mb-6">
        <h3 className="font-body font-medium text-foreground mb-4">
          Select contacts to notify:
        </h3>
        <div className="space-y-3">
          {emergencyContacts?.map((contact) => (
            <div
              key={contact?.id}
              className={`p-4 rounded-lg border transition-all duration-200 cursor-pointer ${
                selectedContacts?.includes(contact?.id)
                  ? 'border-primary bg-primary/5' :'border-border bg-muted/20 hover:bg-muted/40'
              }`}
              onClick={() => handleContactToggle(contact?.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Checkbox
                    checked={selectedContacts?.includes(contact?.id)}
                    onChange={() => handleContactToggle(contact?.id)}
                  />
                  <div>
                    <p className="font-body font-medium text-foreground">
                      {contact?.name}
                    </p>
                    <p className="font-caption text-sm text-text-secondary">
                      {contact?.phone} • {contact?.relationship}
                    </p>
                  </div>
                </div>
                {contact?.preferred && (
                  <div className="flex items-center space-x-1">
                    <Icon name="Star" size={14} color="var(--color-warning)" />
                    <span className="font-caption text-xs text-warning">Preferred</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
      {isExpanded && (
        <>
          {/* Message Templates */}
          <div className="mb-6">
            <h3 className="font-body font-medium text-foreground mb-4">
              Choose a message template:
            </h3>
            <div className="grid grid-cols-1 gap-3">
              {messageTemplates?.map((template) => (
                <button
                  key={template?.id}
                  onClick={() => handleTemplateSelect(template)}
                  className="p-4 text-left bg-muted/20 hover:bg-muted/40 rounded-lg border border-transparent hover:border-primary/20 transition-all duration-200"
                >
                  <h4 className="font-body font-medium text-foreground mb-2">
                    {template?.title}
                  </h4>
                  <p className="font-caption text-sm text-text-secondary line-clamp-2">
                    {template?.message}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Message */}
          <div className="mb-6">
            <Input
              label="Customize your message (optional)"
              type="text"
              placeholder="Add a personal message or use the template above..."
              value={customMessage}
              onChange={(e) => setCustomMessage(e?.target?.value)}
              description="This message will be sent to your selected contacts"
              className="h-24"
            />
          </div>
        </>
      )}
      {/* Action Buttons */}
      <div className="flex space-x-3">
        <Button
          variant="outline"
          onClick={() => {
            setSelectedContacts([]);
            setCustomMessage('');
          }}
          iconName="X"
          iconPosition="left"
          className="flex-1"
        >
          Clear Selection
        </Button>
        <Button
          variant="warning"
          onClick={handleSendNotification}
          disabled={selectedContacts?.length === 0}
          iconName="Send"
          iconPosition="left"
          className="flex-1"
        >
          Send Notification
        </Button>
      </div>
      {/* Quick Actions */}
      <div className="mt-6 pt-6 border-t border-border">
        <h3 className="font-body font-medium text-foreground mb-4">
          Quick Actions:
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Button
            variant="ghost"
            onClick={() => {
              setSelectedContacts(['mother', 'father']);
              setCustomMessage(messageTemplates?.[0]?.message);
            }}
            iconName="Users"
            iconPosition="left"
            className="justify-start"
          >
            Notify Parents
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setSelectedContacts(emergencyContacts?.filter(c => c?.preferred)?.map(c => c?.id));
              setCustomMessage(messageTemplates?.[1]?.message);
            }}
            iconName="Star"
            iconPosition="left"
            className="justify-start"
          >
            Notify Preferred Contacts
          </Button>
        </div>
      </div>
    </div>
  );
};

export default FamilyNotificationPanel;
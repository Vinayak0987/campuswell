import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';

const EmergencyBooking = ({ onEmergencyBooking, onCancel }) => {
  const [urgencyLevel, setUrgencyLevel] = useState('');
  const [preferredMode, setPreferredMode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const urgencyOptions = [
    { 
      value: 'immediate', 
      label: 'Immediate (Within 1 hour)',
      description: 'Crisis situation requiring immediate intervention'
    },
    { 
      value: 'urgent', 
      label: 'Urgent (Within 4 hours)',
      description: 'Serious concern that needs prompt attention'
    },
    { 
      value: 'priority', 
      label: 'Priority (Within 24 hours)',
      description: 'Important issue that should be addressed soon'
    }
  ];

  const modeOptions = [
    { value: 'phone', label: 'Phone Call', description: 'Immediate phone consultation' },
    { value: 'video', label: 'Video Call', description: 'Face-to-face video session' },
    { value: 'chat', label: 'Crisis Chat', description: 'Text-based crisis support' },
    { value: 'in-person', label: 'In-Person', description: 'Meet at counseling center' }
  ];

  const availableCounselors = [
    {
      id: 'emergency-1',
      name: 'Dr. Priya Sharma',
      specialization: 'Crisis Intervention',
      availability: 'Available now',
      languages: ['English', 'Hindi'],
      mode: ['phone', 'video', 'chat']
    },
    {
      id: 'emergency-2',
      name: 'Dr. Rajesh Kumar',
      specialization: 'Emergency Counseling',
      availability: 'Available in 30 mins',
      languages: ['English', 'Hindi', 'Tamil'],
      mode: ['phone', 'video', 'in-person']
    }
  ];

  const handleSubmit = async (e) => {
    e?.preventDefault();
    
    if (!urgencyLevel || !preferredMode) {
      return;
    }

    setIsSubmitting(true);

    try {
      const emergencyBooking = {
        type: 'emergency',
        urgencyLevel,
        preferredMode,
        requestTime: new Date()?.toISOString(),
        status: 'pending',
        bookingId: `EM${Date.now()}`
      };

      await onEmergencyBooking(emergencyBooking);
    } catch (error) {
      console.error('Emergency booking error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-card border border-error/20 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="bg-error/10 px-6 py-4 border-b border-error/20">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-error rounded-full flex items-center justify-center">
            <Icon name="AlertTriangle" size={20} color="white" strokeWidth={2.5} />
          </div>
          <div>
            <h3 className="font-heading font-semibold text-lg text-foreground">
              Emergency Booking Request
            </h3>
            <p className="font-caption text-sm text-text-secondary">
              Get immediate professional support when you need it most
            </p>
          </div>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {/* Crisis Notice */}
        <div className="bg-error/5 border border-error/20 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <Icon name="AlertCircle" size={20} color="var(--color-error)" className="mt-0.5" />
            <div>
              <h4 className="font-body font-medium text-error mb-1">
                If you're in immediate danger
              </h4>
              <p className="font-caption text-sm text-text-secondary mb-3">
                Call emergency services (112) or campus security immediately. For mental health crisis, use the options below.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button variant="destructive" size="sm" type="button">
                  <Icon name="Phone" size={14} className="mr-2" />
                  Call 112
                </Button>
                <Button variant="outline" size="sm" type="button">
                  <Icon name="MessageCircle" size={14} className="mr-2" />
                  Crisis Chat
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Urgency Level */}
        <div>
          <label className="block font-body font-medium text-foreground mb-3">
            How urgent is your situation?
          </label>
          <div className="space-y-3">
            {urgencyOptions?.map((option) => (
              <button
                key={option?.value}
                type="button"
                onClick={() => setUrgencyLevel(option?.value)}
                className={`w-full p-4 rounded-lg border text-left transition-all duration-200 ${
                  urgencyLevel === option?.value
                    ? 'border-primary bg-primary/10' :'border-border hover:border-primary/30 hover:bg-muted/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-body font-medium text-foreground">
                      {option?.label}
                    </h4>
                    <p className="font-caption text-sm text-text-secondary mt-1">
                      {option?.description}
                    </p>
                  </div>
                  {urgencyLevel === option?.value && (
                    <Icon name="CheckCircle" size={20} color="var(--color-primary)" />
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Preferred Mode */}
        <Select
          label="Preferred Communication Mode"
          description="How would you like to receive support?"
          options={modeOptions}
          value={preferredMode}
          onChange={setPreferredMode}
          required
        />

        {/* Available Counselors */}
        {urgencyLevel && preferredMode && (
          <div>
            <h4 className="font-body font-medium text-foreground mb-4">
              Available Crisis Counselors
            </h4>
            <div className="space-y-3">
              {availableCounselors?.filter(counselor => counselor?.mode?.includes(preferredMode))?.map((counselor) => (
                <div key={counselor?.id} className="bg-muted/30 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h5 className="font-body font-medium text-foreground">
                        {counselor?.name}
                      </h5>
                      <p className="font-caption text-sm text-text-secondary">
                        {counselor?.specialization}
                      </p>
                      <div className="flex items-center space-x-4 mt-2">
                        <div className="flex items-center space-x-1">
                          <Icon name="Clock" size={14} color="var(--color-success)" />
                          <span className="font-caption text-sm text-success">
                            {counselor?.availability}
                          </span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Icon name="Languages" size={14} color="var(--color-text-secondary)" />
                          <span className="font-caption text-sm text-text-secondary">
                            {counselor?.languages?.join(', ')}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="w-3 h-3 bg-success rounded-full"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Support Resources */}
        <div className="bg-accent/10 rounded-lg p-4">
          <h4 className="font-body font-medium text-foreground mb-3">
            Immediate Support Resources
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex items-center space-x-2">
              <Icon name="Phone" size={16} color="var(--color-accent)" />
              <span className="font-caption text-sm text-foreground">
                Campus Crisis: 1800-XXX-XXXX
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <Icon name="MessageCircle" size={16} color="var(--color-accent)" />
              <span className="font-caption text-sm text-foreground">
                AASRA Helpline: 9152987821
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <Icon name="Heart" size={16} color="var(--color-accent)" />
              <span className="font-caption text-sm text-foreground">
                Breathing Exercises Available
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <Icon name="Users" size={16} color="var(--color-accent)" />
              <span className="font-caption text-sm text-foreground">
                Peer Support Active
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-4 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="flex-1"
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="destructive"
            className="flex-1"
            loading={isSubmitting}
            disabled={!urgencyLevel || !preferredMode || isSubmitting}
          >
            {isSubmitting ? 'Requesting...' : 'Request Emergency Support'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default EmergencyBooking;
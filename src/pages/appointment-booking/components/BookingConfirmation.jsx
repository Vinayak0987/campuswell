import React from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const BookingConfirmation = ({ bookingData, onNewBooking }) => {
  const formatDateTime = () => {
    if (!bookingData?.timeSlot?.date || !bookingData?.timeSlot?.time) return '';
    
    const dateStr = bookingData?.timeSlot?.date?.toLocaleDateString('en-IN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    return `${dateStr} at ${bookingData?.timeSlot?.time}`;
  };

  const getSessionModeDetails = (mode) => {
    const modeDetails = {
      'video': {
        icon: 'Video',
        title: 'Video Session',
        description: 'Join via secure video call',
        instruction: 'You will receive a video call link 15 minutes before your session'
      },
      'phone': {
        icon: 'Phone',
        title: 'Phone Session',
        description: 'Counselor will call you',
        instruction: 'Ensure your phone is available at the scheduled time'
      },
      'chat': {
        icon: 'MessageCircle',
        title: 'Chat Session',
        description: 'Text-based counseling',
        instruction: 'Access the secure chat portal from your dashboard'
      },
      'in-person': {
        icon: 'Users',
        title: 'In-Person Session',
        description: 'Meet at counseling center',
        instruction: 'Visit the campus counseling center 10 minutes early'
      }
    };
    
    return modeDetails?.[mode] || modeDetails?.['video'];
  };

  const sessionMode = getSessionModeDetails(bookingData?.timeSlot?.mode);

  const nextSteps = [
    {
      icon: 'Bell',
      title: 'Reminders Set',
      description: bookingData?.formData?.whatsappReminders 
        ? 'WhatsApp and SMS reminders enabled' :'SMS reminders enabled'
    },
    {
      icon: 'Calendar',
      title: 'Add to Calendar',
      description: 'Save this appointment to your calendar app'
    },
    {
      icon: 'FileText',
      title: 'Prepare for Session',
      description: 'Think about what you\'d like to discuss'
    },
    {
      icon: 'Phone',
      title: 'Emergency Support',
      description: '24/7 crisis helpline available if needed'
    }
  ];

  return (
    <div className="max-w-2xl mx-auto">
      {/* Success Header */}
      <div className="bg-success/10 border border-success/20 rounded-lg p-6 mb-6">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-success rounded-full flex items-center justify-center">
            <Icon name="CheckCircle" size={32} color="white" strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="font-heading font-semibold text-2xl text-foreground mb-1">
              Booking Confirmed!
            </h2>
            <p className="font-body text-text-secondary">
              Your counseling session has been successfully scheduled
            </p>
          </div>
        </div>
      </div>
      {/* Booking Details */}
      <div className="bg-card border border-border rounded-lg overflow-hidden mb-6">
        <div className="bg-muted/30 px-6 py-4 border-b border-border">
          <h3 className="font-heading font-semibold text-lg text-foreground">
            Session Details
          </h3>
        </div>
        
        <div className="p-6 space-y-6">
          {/* Counselor Info */}
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-muted rounded-full overflow-hidden">
              <img 
                src={bookingData?.counselor?.avatar} 
                alt={bookingData?.counselor?.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h4 className="font-body font-semibold text-lg text-foreground">
                {bookingData?.counselor?.name}
              </h4>
              <p className="font-caption text-sm text-text-secondary">
                {bookingData?.counselor?.specializations?.[0]}
              </p>
              <div className="flex items-center space-x-2 mt-1">
                <Icon name="Languages" size={14} color="var(--color-text-secondary)" />
                <span className="font-caption text-sm text-text-secondary">
                  {bookingData?.counselor?.languages?.join(', ')}
                </span>
              </div>
            </div>
          </div>

          {/* Date & Time */}
          <div className="bg-muted/30 rounded-lg p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center space-x-3">
                <Icon name="Calendar" size={20} color="var(--color-primary)" />
                <div>
                  <div className="font-body font-medium text-foreground">
                    {formatDateTime()}
                  </div>
                  <div className="font-caption text-sm text-text-secondary">
                    Scheduled appointment
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <Icon name={sessionMode?.icon} size={20} color="var(--color-primary)" />
                <div>
                  <div className="font-body font-medium text-foreground">
                    {sessionMode?.title}
                  </div>
                  <div className="font-caption text-sm text-text-secondary">
                    {sessionMode?.description}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Session Instructions */}
          <div className="bg-accent/10 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <Icon name="Info" size={20} color="var(--color-accent)" className="mt-0.5" />
              <div>
                <h4 className="font-body font-medium text-foreground mb-1">
                  Session Instructions
                </h4>
                <p className="font-caption text-sm text-text-secondary">
                  {sessionMode?.instruction}
                </p>
              </div>
            </div>
          </div>

          {/* Booking Reference */}
          <div className="border border-border rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-body font-medium text-foreground">
                  Booking Reference
                </div>
                <div className="font-mono text-sm text-text-secondary">
                  {bookingData?.bookingId}
                </div>
              </div>
              <Button variant="ghost" size="sm">
                <Icon name="Copy" size={16} className="mr-2" />
                Copy
              </Button>
            </div>
          </div>
        </div>
      </div>
      {/* Next Steps */}
      <div className="bg-card border border-border rounded-lg overflow-hidden mb-6">
        <div className="bg-muted/30 px-6 py-4 border-b border-border">
          <h3 className="font-heading font-semibold text-lg text-foreground">
            What's Next?
          </h3>
        </div>
        
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {nextSteps?.map((step, index) => (
              <div key={index} className="flex items-start space-x-3 p-3 bg-muted/30 rounded-lg">
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <Icon name={step?.icon} size={16} color="var(--color-primary)" />
                </div>
                <div>
                  <h4 className="font-body font-medium text-foreground text-sm">
                    {step?.title}
                  </h4>
                  <p className="font-caption text-xs text-text-secondary mt-1">
                    {step?.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Emergency Support */}
      <div className="bg-error/10 border border-error/20 rounded-lg p-4 mb-6">
        <div className="flex items-start space-x-3">
          <Icon name="AlertTriangle" size={20} color="var(--color-error)" className="mt-0.5" />
          <div>
            <h4 className="font-body font-medium text-foreground mb-1">
              Need Immediate Help?
            </h4>
            <p className="font-caption text-sm text-text-secondary mb-3">
              If you're experiencing a crisis before your scheduled session, immediate support is available.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link to="/crisis-support-center">
                <Button variant="outline" size="sm">
                  <Icon name="Phone" size={14} className="mr-2" />
                  Crisis Support
                </Button>
              </Link>
              <Button variant="ghost" size="sm">
                <Icon name="MessageCircle" size={14} className="mr-2" />
                Emergency Chat
              </Button>
            </div>
          </div>
        </div>
      </div>
      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Link to="/student-dashboard" className="flex-1">
          <Button variant="outline" className="w-full">
            <Icon name="LayoutDashboard" size={16} className="mr-2" />
            Go to Dashboard
          </Button>
        </Link>
        <Button variant="default" onClick={onNewBooking} className="flex-1">
          <Icon name="Plus" size={16} className="mr-2" />
          Book Another Session
        </Button>
      </div>
    </div>
  );
};

export default BookingConfirmation;
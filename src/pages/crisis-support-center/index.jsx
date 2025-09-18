import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import EmergencyContactCard from './components/EmergencyContactCard';
import CopingStrategiesPanel from './components/CopingStrategiesPanel';
import SafetyPlanAccess from './components/SafetyPlanAccess';
import FamilyNotificationPanel from './components/FamilyNotificationPanel';
import CounselorAvailability from './components/CounselorAvailability';
import Header from '../../components/ui/Header';
import EmergencyOverlay from '../../components/ui/EmergencyOverlay';

const CrisisSupportCenter = () => {
  const [currentLanguage, setCurrentLanguage] = useState('en');
  const [isEmergencyMode, setIsEmergencyMode] = useState(false);

  useEffect(() => {
    // Check for saved language preference
    const savedLanguage = localStorage.getItem('campuswell-language') || 'en';
    setCurrentLanguage(savedLanguage);

    // Check if accessed via emergency QR or escalation
    const urlParams = new URLSearchParams(window.location.search);
    const emergency = urlParams?.get('emergency');
    if (emergency === 'true') {
      setIsEmergencyMode(true);
    }
  }, []);

  const emergencyContacts = [
    {
      id: 'campus-crisis',
      name: 'Campus Crisis Helpline',
      number: '1800-XXX-XXXX',
      description: '24/7 immediate crisis support for students',
      available: true,
      waitTime: 'Immediate',
      languages: ['Hindi', 'English'],
      supportsChat: true
    },
    {
      id: 'national-suicide',
      name: 'National Suicide Prevention',
      number: '9152987821',
      description: 'AASRA - 24x7 helpline for suicide prevention',
      available: true,
      waitTime: '1-2 minutes',
      languages: ['Hindi', 'English', 'Marathi'],
      supportsChat: false
    },
    {
      id: 'campus-security',
      name: 'Campus Security',
      number: 'XXX-XXX-XXXX',
      description: 'On-campus emergency response and safety',
      available: true,
      waitTime: 'Immediate',
      languages: ['Hindi', 'English'],
      supportsChat: false
    },
    {
      id: 'emergency-services',
      name: 'Emergency Services',
      number: '112',
      description: 'Police, Fire, Medical emergency services',
      available: true,
      waitTime: 'Immediate',
      languages: ['Hindi', 'English'],
      supportsChat: false
    }
  ];

  const quickActions = [
    {
      id: 'crisis-chat',
      title: 'Crisis Chat',
      description: 'Start anonymous crisis chat with counselor',
      icon: 'MessageCircle',
      color: 'primary',
      action: () => alert('Connecting to crisis chat...')
    },
    {
      id: 'breathing-exercise',
      title: 'Breathing Exercise',
      description: 'Immediate anxiety relief technique',
      icon: 'Wind',
      color: 'accent',
      action: () => document.getElementById('coping-strategies')?.scrollIntoView({ behavior: 'smooth' })
    },
    {
      id: 'safety-plan',
      title: 'Safety Plan',
      description: 'Access your personal safety plan',
      icon: 'Shield',
      color: 'success',
      action: () => document.getElementById('safety-plan')?.scrollIntoView({ behavior: 'smooth' })
    },
    {
      id: 'notify-family',
      title: 'Notify Support',
      description: 'Discreetly contact your support network',
      icon: 'Users',
      color: 'warning',
      action: () => document.getElementById('family-notification')?.scrollIntoView({ behavior: 'smooth' })
    }
  ];

  const handleEmergencyCall = (number) => {
    window.location.href = `tel:${number}`;
  };

  const handleEmergencyChat = (contactId) => {
    // Implement emergency chat logic
    alert(`Starting emergency chat with ${contactId}...`);
  };

  const getColorClasses = (color) => {
    const colorMap = {
      primary: 'bg-primary text-white hover:bg-primary/90',
      accent: 'bg-accent text-white hover:bg-accent/90',
      success: 'bg-success text-white hover:bg-success/90',
      warning: 'bg-warning text-white hover:bg-warning/90',
      error: 'bg-error text-white hover:bg-error/90'
    };
    return colorMap?.[color] || colorMap?.primary;
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mb-20 lg:mb-0">
        {/* Emergency Header */}
        {isEmergencyMode && (
          <div className="bg-error text-white p-4 emergency-pulse">
            <div className="max-w-7xl mx-auto flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Icon name="AlertTriangle" size={24} color="white" strokeWidth={2.5} />
                <div>
                  <h2 className="font-heading font-semibold text-lg">
                    Emergency Crisis Support Activated
                  </h2>
                  <p className="font-caption text-sm opacity-90">
                    Immediate help is available. You are not alone.
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                onClick={() => setIsEmergencyMode(false)}
                className="text-white hover:bg-white/20"
              >
                <Icon name="X" size={20} />
              </Button>
            </div>
          </div>
        )}
        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Page Header */}
          <div className="mb-8">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-error/20 rounded-full flex items-center justify-center">
                <Icon name="Heart" size={24} color="var(--color-error)" strokeWidth={2.5} />
              </div>
              <div>
                <h1 className="font-heading font-bold text-3xl text-foreground">
                  Crisis Support Center
                </h1>
                <p className="font-body text-lg text-text-secondary">
                  Immediate intervention resources and emergency support
                </p>
              </div>
            </div>

            {/* Breadcrumb */}
            <nav className="flex items-center space-x-2 text-sm">
              <Link to="/student-dashboard" className="text-primary hover:underline">
                Dashboard
              </Link>
              <Icon name="ChevronRight" size={16} color="var(--color-text-secondary)" />
              <span className="text-text-secondary">Crisis Support</span>
            </nav>
          </div>

          {/* Critical Emergency Notice */}
          <div className="bg-error/10 border-2 border-error/20 rounded-lg p-6 mb-8">
            <div className="flex items-start space-x-4">
              <Icon name="AlertCircle" size={24} color="var(--color-error)" className="mt-1" />
              <div className="flex-1">
                <h2 className="font-heading font-semibold text-xl text-error mb-2">
                  If you're in immediate danger
                </h2>
                <p className="font-body text-foreground mb-4">
                  Call emergency services immediately. For mental health crisis support, use the resources below.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Button
                    variant="destructive"
                    onClick={() => handleEmergencyCall('112')}
                    iconName="Phone"
                    iconPosition="left"
                    className="emergency-pulse"
                  >
                    Call 112 (Emergency)
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleEmergencyCall('9152987821')}
                    iconName="Heart"
                    iconPosition="left"
                    className="border-error text-error hover:bg-error hover:text-white"
                  >
                    AASRA Suicide Prevention
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {quickActions?.map((action) => (
              <button
                key={action?.id}
                onClick={action?.action}
                className={`p-6 rounded-lg transition-all duration-200 hover:scale-105 ${getColorClasses(action?.color)}`}
              >
                <div className="flex flex-col items-center text-center space-y-3">
                  <Icon name={action?.icon} size={32} color="white" strokeWidth={2} />
                  <div>
                    <h3 className="font-heading font-semibold text-lg">
                      {action?.title}
                    </h3>
                    <p className="font-caption text-sm opacity-90">
                      {action?.description}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Column */}
            <div className="space-y-8">
              {/* Emergency Contacts */}
              <div>
                <h2 className="font-heading font-semibold text-2xl text-foreground mb-6">
                  Emergency Contacts
                </h2>
                <div className="space-y-4">
                  {emergencyContacts?.map((contact, index) => (
                    <EmergencyContactCard
                      key={contact?.id}
                      contact={contact}
                      onCall={handleEmergencyCall}
                      onMessage={handleEmergencyChat}
                      priority={index === 0 ? 'critical' : index === 1 ? 'urgent' : 'normal'}
                    />
                  ))}
                </div>
              </div>

              {/* Counselor Availability */}
              <CounselorAvailability />
            </div>

            {/* Right Column */}
            <div className="space-y-8">
              {/* Coping Strategies */}
              <div id="coping-strategies">
                <CopingStrategiesPanel />
              </div>

              {/* Safety Plan */}
              <div id="safety-plan">
                <SafetyPlanAccess />
              </div>

              {/* Family Notification */}
              <div id="family-notification">
                <FamilyNotificationPanel />
              </div>
            </div>
          </div>

          {/* Additional Resources */}
          <div className="mt-12 bg-card rounded-lg border border-border p-6">
            <h2 className="font-heading font-semibold text-xl text-foreground mb-6">
              Additional Support Resources
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Link
                to="/self-help-library"
                className="p-4 bg-muted/30 rounded-lg hover:bg-primary/10 hover:border-primary/20 border border-transparent transition-all duration-200"
              >
                <div className="flex items-center space-x-3">
                  <Icon name="BookOpen" size={20} color="var(--color-primary)" />
                  <div>
                    <h3 className="font-body font-medium text-foreground">Self-Help Library</h3>
                    <p className="font-caption text-sm text-text-secondary">
                      Wellness resources and guides
                    </p>
                  </div>
                </div>
              </Link>

              <Link
                to="/peer-support-forums"
                className="p-4 bg-muted/30 rounded-lg hover:bg-primary/10 hover:border-primary/20 border border-transparent transition-all duration-200"
              >
                <div className="flex items-center space-x-3">
                  <Icon name="Users" size={20} color="var(--color-primary)" />
                  <div>
                    <h3 className="font-body font-medium text-foreground">Peer Support</h3>
                    <p className="font-caption text-sm text-text-secondary">
                      Connect with peer community
                    </p>
                  </div>
                </div>
              </Link>

              <Link
                to="/appointment-booking"
                className="p-4 bg-muted/30 rounded-lg hover:bg-primary/10 hover:border-primary/20 border border-transparent transition-all duration-200"
              >
                <div className="flex items-center space-x-3">
                  <Icon name="Calendar" size={20} color="var(--color-primary)" />
                  <div>
                    <h3 className="font-body font-medium text-foreground">Book Appointment</h3>
                    <p className="font-caption text-sm text-text-secondary">
                      Schedule counseling session
                    </p>
                  </div>
                </div>
              </Link>
            </div>
          </div>

          {/* Footer Notice */}
          <div className="mt-8 text-center">
            <div className="inline-flex items-center space-x-2 text-text-secondary">
              <Icon name="Lock" size={16} />
              <span className="font-caption text-sm">
                All crisis support interactions are confidential and secure
              </span>
            </div>
          </div>
        </div>
      </main>

      <EmergencyOverlay />
    </div>
  );
};

export default CrisisSupportCenter;
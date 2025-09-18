import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const CounselorAvailability = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedCounselor, setSelectedCounselor] = useState(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // Update every minute

    return () => clearInterval(timer);
  }, []);

  const counselors = [
    {
      id: 'dr-sharma',
      name: 'Dr. Anita Sharma',
      specialization: 'Crisis Intervention',
      languages: ['Hindi', 'English'],
      status: 'available',
      waitTime: '2-5 minutes',
      rating: 4.9,
      experience: '12 years',
      avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&h=150&fit=crop&crop=face',
      nextAvailable: null
    },
    {
      id: 'dr-patel',
      name: 'Dr. Ravi Patel',
      specialization: 'Anxiety & Depression',
      languages: ['English', 'Gujarati'],
      status: 'busy',
      waitTime: '15-20 minutes',
      rating: 4.8,
      experience: '8 years',
      avatar: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=150&h=150&fit=crop&crop=face',
      nextAvailable: new Date(Date.now() + 20 * 60000) // 20 minutes from now
    },
    {
      id: 'dr-singh',
      name: 'Dr. Priya Singh',
      specialization: 'Student Counseling',
      languages: ['Hindi', 'English', 'Punjabi'],
      status: 'available',
      waitTime: '5-8 minutes',
      rating: 4.7,
      experience: '6 years',
      avatar: 'https://images.unsplash.com/photo-1594824388853-d0c4e0e4e2e9?w=150&h=150&fit=crop&crop=face',
      nextAvailable: null
    },
    {
      id: 'dr-kumar',
      name: 'Dr. Amit Kumar',
      specialization: 'Trauma Counseling',
      languages: ['English', 'Tamil'],
      status: 'offline',
      waitTime: null,
      rating: 4.9,
      experience: '15 years',
      avatar: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=150&h=150&fit=crop&crop=face',
      nextAvailable: new Date(Date.now() + 2 * 60 * 60000) // 2 hours from now
    }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'available':
        return 'text-success';
      case 'busy':
        return 'text-warning';
      case 'offline':
        return 'text-text-secondary';
      default:
        return 'text-text-secondary';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'available':
        return 'CheckCircle';
      case 'busy':
        return 'Clock';
      case 'offline':
        return 'XCircle';
      default:
        return 'Circle';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'available':
        return 'Available Now';
      case 'busy':
        return 'Currently Busy';
      case 'offline':
        return 'Offline';
      default:
        return 'Unknown';
    }
  };

  const formatNextAvailable = (nextAvailable) => {
    if (!nextAvailable) return null;
    
    const now = new Date();
    const diff = nextAvailable?.getTime() - now?.getTime();
    const minutes = Math.ceil(diff / (1000 * 60));
    
    if (minutes < 60) {
      return `Available in ${minutes} minutes`;
    } else {
      const hours = Math.floor(minutes / 60);
      const remainingMinutes = minutes % 60;
      return `Available in ${hours}h ${remainingMinutes}m`;
    }
  };

  const handleConnectCounselor = (counselor) => {
    if (counselor?.status === 'available') {
      setSelectedCounselor(counselor);
      // Implement connection logic here
      alert(`Connecting you with ${counselor?.name}...`);
    } else if (counselor?.status === 'busy') {
      // Add to queue logic
      alert(`Added to queue for ${counselor?.name}. Estimated wait: ${counselor?.waitTime}`);
    }
  };

  const availableCounselors = counselors?.filter(c => c?.status === 'available');
  const busyCounselors = counselors?.filter(c => c?.status === 'busy');
  const offlineCounselors = counselors?.filter(c => c?.status === 'offline');

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
            <Icon name="UserCheck" size={20} color="var(--color-primary)" />
          </div>
          <div>
            <h2 className="font-heading font-semibold text-xl text-foreground">
              Crisis Counselors
            </h2>
            <p className="font-caption text-sm text-text-secondary">
              Professional support available now
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-caption text-xs text-text-secondary">Current time</p>
          <p className="font-mono text-sm font-medium text-foreground">
            {currentTime?.toLocaleTimeString('en-IN', { 
              hour: '2-digit', 
              minute: '2-digit',
              hour12: true 
            })}
          </p>
        </div>
      </div>
      {/* Available Counselors */}
      {availableCounselors?.length > 0 && (
        <div className="mb-6">
          <div className="flex items-center space-x-2 mb-4">
            <Icon name="CheckCircle" size={16} color="var(--color-success)" />
            <h3 className="font-body font-medium text-success">
              Available Now ({availableCounselors?.length})
            </h3>
          </div>
          <div className="space-y-4">
            {availableCounselors?.map((counselor) => (
              <div
                key={counselor?.id}
                className="p-4 bg-success/5 border border-success/20 rounded-lg hover:bg-success/10 transition-all duration-200"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <div className="relative">
                      <img
                        src={counselor?.avatar}
                        alt={counselor?.name}
                        className="w-12 h-12 rounded-full object-cover"
                        onError={(e) => {
                          e.target.src = '/assets/images/no_image.png';
                        }}
                      />
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-success rounded-full border-2 border-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-body font-medium text-foreground">
                          {counselor?.name}
                        </h4>
                        <div className="flex items-center space-x-1">
                          <Icon name="Star" size={14} color="var(--color-warning)" />
                          <span className="font-caption text-xs text-text-secondary">
                            {counselor?.rating}
                          </span>
                        </div>
                      </div>
                      <p className="font-caption text-sm text-text-secondary mb-2">
                        {counselor?.specialization} • {counselor?.experience} experience
                      </p>
                      <div className="flex items-center space-x-4 text-xs text-text-secondary">
                        <div className="flex items-center space-x-1">
                          <Icon name="Globe" size={12} />
                          <span>{counselor?.languages?.join(', ')}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Icon name="Clock" size={12} />
                          <span>Wait: {counselor?.waitTime}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="success"
                    size="sm"
                    onClick={() => handleConnectCounselor(counselor)}
                    iconName="MessageCircle"
                    iconPosition="left"
                  >
                    Connect Now
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {/* Busy Counselors */}
      {busyCounselors?.length > 0 && (
        <div className="mb-6">
          <div className="flex items-center space-x-2 mb-4">
            <Icon name="Clock" size={16} color="var(--color-warning)" />
            <h3 className="font-body font-medium text-warning">
              Currently Busy ({busyCounselors?.length})
            </h3>
          </div>
          <div className="space-y-4">
            {busyCounselors?.map((counselor) => (
              <div
                key={counselor?.id}
                className="p-4 bg-warning/5 border border-warning/20 rounded-lg"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <div className="relative">
                      <img
                        src={counselor?.avatar}
                        alt={counselor?.name}
                        className="w-12 h-12 rounded-full object-cover opacity-75"
                        onError={(e) => {
                          e.target.src = '/assets/images/no_image.png';
                        }}
                      />
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-warning rounded-full border-2 border-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-body font-medium text-foreground">
                          {counselor?.name}
                        </h4>
                        <div className="flex items-center space-x-1">
                          <Icon name="Star" size={14} color="var(--color-warning)" />
                          <span className="font-caption text-xs text-text-secondary">
                            {counselor?.rating}
                          </span>
                        </div>
                      </div>
                      <p className="font-caption text-sm text-text-secondary mb-2">
                        {counselor?.specialization} • {counselor?.experience} experience
                      </p>
                      <div className="flex items-center space-x-4 text-xs text-text-secondary">
                        <div className="flex items-center space-x-1">
                          <Icon name="Globe" size={12} />
                          <span>{counselor?.languages?.join(', ')}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Icon name="Clock" size={12} />
                          <span>{formatNextAvailable(counselor?.nextAvailable)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleConnectCounselor(counselor)}
                    iconName="UserPlus"
                    iconPosition="left"
                  >
                    Join Queue
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {/* Offline Counselors */}
      {offlineCounselors?.length > 0 && (
        <div>
          <div className="flex items-center space-x-2 mb-4">
            <Icon name="XCircle" size={16} color="var(--color-text-secondary)" />
            <h3 className="font-body font-medium text-text-secondary">
              Currently Offline ({offlineCounselors?.length})
            </h3>
          </div>
          <div className="space-y-4">
            {offlineCounselors?.map((counselor) => (
              <div
                key={counselor?.id}
                className="p-4 bg-muted/20 border border-border rounded-lg opacity-60"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <div className="relative">
                      <img
                        src={counselor?.avatar}
                        alt={counselor?.name}
                        className="w-12 h-12 rounded-full object-cover opacity-50"
                        onError={(e) => {
                          e.target.src = '/assets/images/no_image.png';
                        }}
                      />
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-text-secondary rounded-full border-2 border-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-body font-medium text-foreground">
                          {counselor?.name}
                        </h4>
                        <div className="flex items-center space-x-1">
                          <Icon name="Star" size={14} color="var(--color-warning)" />
                          <span className="font-caption text-xs text-text-secondary">
                            {counselor?.rating}
                          </span>
                        </div>
                      </div>
                      <p className="font-caption text-sm text-text-secondary mb-2">
                        {counselor?.specialization} • {counselor?.experience} experience
                      </p>
                      <div className="flex items-center space-x-4 text-xs text-text-secondary">
                        <div className="flex items-center space-x-1">
                          <Icon name="Globe" size={12} />
                          <span>{counselor?.languages?.join(', ')}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Icon name="Clock" size={12} />
                          <span>{formatNextAvailable(counselor?.nextAvailable)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled
                    iconName="Bell"
                    iconPosition="left"
                  >
                    Notify Me
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {/* No Counselors Available */}
      {availableCounselors?.length === 0 && busyCounselors?.length === 0 && (
        <div className="text-center py-8">
          <Icon name="UserX" size={48} color="var(--color-text-secondary)" className="mx-auto mb-4" />
          <h3 className="font-heading font-medium text-lg text-foreground mb-2">
            No Counselors Available
          </h3>
          <p className="font-caption text-sm text-text-secondary mb-4">
            All counselors are currently offline. Please try again later or use other support options.
          </p>
          <Button
            variant="outline"
            iconName="RefreshCw"
            iconPosition="left"
            onClick={() => window.location?.reload()}
          >
            Refresh Availability
          </Button>
        </div>
      )}
    </div>
  );
};

export default CounselorAvailability;
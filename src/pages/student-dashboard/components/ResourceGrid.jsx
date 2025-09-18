import React from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../../components/AppIcon';

const ResourceGrid = () => {
  const resources = [
    {
      title: 'Self-Help Library',
      description: 'Guided exercises, articles, and wellness resources',
      icon: 'BookOpen',
      path: '/self-help-library',
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600',
      stats: '50+ Resources'
    },
    {
      title: 'Peer Support',
      description: 'Connect with fellow students in safe spaces',
      icon: 'Users',
      path: '/peer-support-forums',
      color: 'bg-green-500',
      bgColor: 'bg-green-50',
      textColor: 'text-green-600',
      stats: '200+ Members'
    },
    {
      title: 'Book Appointment',
      description: 'Schedule sessions with professional counselors',
      icon: 'Calendar',
      path: '/appointment-booking',
      color: 'bg-purple-500',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-600',
      stats: 'Next: Today 3PM'
    },
    {
      title: 'Crisis Support',
      description: '24/7 immediate help and emergency resources',
      icon: 'Phone',
      path: '/crisis-support-center',
      color: 'bg-red-500',
      bgColor: 'bg-red-50',
      textColor: 'text-red-600',
      stats: 'Always Available'
    },
    {
      title: 'Mood Tracking',
      description: 'Anonymous mood check-ins and pattern analysis',
      icon: 'TrendingUp',
      path: '/anonymous-mood-check-in',
      color: 'bg-orange-500',
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-600',
      stats: '7-day Streak'
    },
    {
      title: 'QR Quick Access',
      description: 'Instant access to resources without login',
      icon: 'QrCode',
      path: '#',
      color: 'bg-indigo-500',
      bgColor: 'bg-indigo-50',
      textColor: 'text-indigo-600',
      stats: 'Scan & Go',
      isQR: true
    }
  ];

  const handleQRAccess = () => {
    // Mock QR scanner functionality
    alert('QR Scanner would open here. For demo, redirecting to mood check-in.');
    window.location.href = '/anonymous-mood-check-in?qr=true&session=demo123&module=mood-check';
  };

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-heading font-semibold text-xl text-foreground">
            Mental Health Resources
          </h2>
          <p className="font-caption text-sm text-text-secondary">
            Access support tools and connect with help when you need it
          </p>
        </div>
        <div className="hidden sm:flex items-center space-x-2 bg-muted/50 rounded-lg px-3 py-2">
          <Icon name="Shield" size={16} color="var(--color-success)" />
          <span className="font-caption text-xs text-success">
            All interactions are confidential
          </span>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {resources?.map((resource, index) => (
          <div key={index} className="group">
            {resource?.isQR ? (
              <button
                onClick={handleQRAccess}
                className="w-full bg-card rounded-xl p-6 border border-border shadow-gentle hover:shadow-gentle-lg transition-all duration-200 hover:scale-102 text-left"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-12 h-12 ${resource?.bgColor} rounded-lg flex items-center justify-center`}>
                    <Icon name={resource?.icon} size={24} color={resource?.color?.replace('bg-', '')?.replace('-500', '')} />
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className={`font-caption text-xs ${resource?.textColor}`}>
                      {resource?.stats}
                    </span>
                    <Icon name="ExternalLink" size={14} color="var(--color-text-secondary)" />
                  </div>
                </div>
                
                <h3 className="font-heading font-semibold text-lg text-foreground mb-2 group-hover:text-primary transition-colors duration-200">
                  {resource?.title}
                </h3>
                
                <p className="font-body text-sm text-text-secondary mb-4">
                  {resource?.description}
                </p>
                
                <div className="flex items-center justify-between">
                  <span className="font-caption text-xs text-text-secondary">
                    Tap to scan QR code
                  </span>
                  <Icon name="ArrowRight" size={16} color="var(--color-primary)" className="group-hover:translate-x-1 transition-transform duration-200" />
                </div>
              </button>
            ) : (
              <Link
                to={resource?.path}
                className="block bg-card rounded-xl p-6 border border-border shadow-gentle hover:shadow-gentle-lg transition-all duration-200 hover:scale-102 group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-12 h-12 ${resource?.bgColor} rounded-lg flex items-center justify-center`}>
                    <Icon name={resource?.icon} size={24} color={resource?.color?.replace('bg-', '')?.replace('-500', '')} />
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className={`font-caption text-xs ${resource?.textColor}`}>
                      {resource?.stats}
                    </span>
                    <Icon name="ExternalLink" size={14} color="var(--color-text-secondary)" />
                  </div>
                </div>
                
                <h3 className="font-heading font-semibold text-lg text-foreground mb-2 group-hover:text-primary transition-colors duration-200">
                  {resource?.title}
                </h3>
                
                <p className="font-body text-sm text-text-secondary mb-4">
                  {resource?.description}
                </p>
                
                <div className="flex items-center justify-between">
                  <span className="font-caption text-xs text-text-secondary">
                    Click to explore
                  </span>
                  <Icon name="ArrowRight" size={16} color="var(--color-primary)" className="group-hover:translate-x-1 transition-transform duration-200" />
                </div>
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ResourceGrid;
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import Icon from '../AppIcon';

const TabNavigation = () => {
  const location = useLocation();

  const navigationTabs = [
    {
      category: 'Dashboard',
      path: '/student-dashboard',
      icon: 'LayoutDashboard',
      description: 'Wellness hub and mood tracking',
      screens: ['/student-dashboard']
    },
    {
      category: 'Resources',
      path: '/self-help-library',
      icon: 'BookOpen',
      description: 'Self-help content and peer support',
      screens: ['/self-help-library', '/peer-support-forums']
    },
    {
      category: 'Support',
      path: '/appointment-booking',
      icon: 'Calendar',
      description: 'Professional intervention services',
      screens: ['/appointment-booking']
    }
  ];

  const isActiveCategory = (screens) => {
    return screens?.some(screen => location?.pathname === screen);
  };

  const getActiveScreen = () => {
    return location?.pathname;
  };

  const getSubNavigation = (category) => {
    switch (category) {
      case 'Resources':
        return [
          { label: 'Self-Help Library', path: '/self-help-library', icon: 'BookOpen' },
          { label: 'Peer Forums', path: '/peer-support-forums', icon: 'Users' }
        ];
      default:
        return [];
    }
  };

  return (
    <>
      {/* Desktop Tab Navigation */}
      <nav className="hidden lg:block sticky top-16 z-90 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-8">
            {navigationTabs?.map((tab) => (
              <div key={tab?.category} className="relative">
                <Link
                  to={tab?.path}
                  className={`flex items-center space-x-2 px-4 py-4 font-body font-medium text-sm transition-all duration-200 border-b-2 ${
                    isActiveCategory(tab?.screens)
                      ? 'border-primary text-primary' :'border-transparent text-text-secondary hover:text-primary hover:border-primary/30'
                  }`}
                >
                  <Icon 
                    name={tab?.icon} 
                    size={18} 
                    color={isActiveCategory(tab?.screens) ? 'var(--color-primary)' : 'currentColor'} 
                  />
                  <span>{tab?.category}</span>
                </Link>

                {/* Sub-navigation for Resources */}
                {tab?.category === 'Resources' && isActiveCategory(tab?.screens) && (
                  <div className="absolute top-full left-0 mt-1 bg-card border border-border rounded-lg shadow-gentle-lg z-200 min-w-48">
                    <div className="py-2">
                      {getSubNavigation(tab?.category)?.map((subItem) => (
                        <Link
                          key={subItem?.path}
                          to={subItem?.path}
                          className={`flex items-center space-x-3 px-4 py-2 font-body text-sm transition-colors duration-200 ${
                            location?.pathname === subItem?.path
                              ? 'bg-primary/10 text-primary' :'text-text-secondary hover:bg-muted hover:text-foreground'
                          }`}
                        >
                          <Icon name={subItem?.icon} size={16} />
                          <span>{subItem?.label}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* Special items */}
            <Link
              to="/anonymous-mood-check-in"
              className={`flex items-center space-x-2 px-4 py-4 font-body font-medium text-sm transition-all duration-200 border-b-2 ${
                location?.pathname === '/anonymous-mood-check-in' ?'border-accent text-accent' :'border-transparent text-text-secondary hover:text-accent hover:border-accent/30'
              }`}
            >
              <Icon 
                name="Heart" 
                size={18} 
                color={location?.pathname === '/anonymous-mood-check-in' ? 'var(--color-accent)' : 'currentColor'} 
              />
              <span>Quick Check-in</span>
            </Link>
          </div>
        </div>
      </nav>
      {/* Mobile Bottom Tab Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-100 bg-card/95 backdrop-blur-sm border-t border-border">
        <div className="flex items-center justify-around px-2 py-2">
          {/* Dashboard */}
          <Link
            to="/student-dashboard"
            className={`flex flex-col items-center space-y-1 px-3 py-2 rounded-lg transition-all duration-200 ${
              location?.pathname === '/student-dashboard' ?'bg-primary/10 text-primary' :'text-text-secondary hover:text-primary'
            }`}
          >
            <Icon 
              name="LayoutDashboard" 
              size={20} 
              color={location?.pathname === '/student-dashboard' ? 'var(--color-primary)' : 'currentColor'} 
            />
            <span className="font-caption text-xs">Dashboard</span>
          </Link>

          {/* Mood Check */}
          <Link
            to="/anonymous-mood-check-in"
            className={`flex flex-col items-center space-y-1 px-3 py-2 rounded-lg transition-all duration-200 ${
              location?.pathname === '/anonymous-mood-check-in' ?'bg-accent/10 text-accent' :'text-text-secondary hover:text-accent'
            }`}
          >
            <Icon 
              name="Heart" 
              size={20} 
              color={location?.pathname === '/anonymous-mood-check-in' ? 'var(--color-accent)' : 'currentColor'} 
            />
            <span className="font-caption text-xs">Check-in</span>
          </Link>

          {/* Resources */}
          <Link
            to="/self-help-library"
            className={`flex flex-col items-center space-y-1 px-3 py-2 rounded-lg transition-all duration-200 ${
              ['/self-help-library', '/peer-support-forums']?.includes(location?.pathname)
                ? 'bg-primary/10 text-primary' :'text-text-secondary hover:text-primary'
            }`}
          >
            <Icon 
              name="BookOpen" 
              size={20} 
              color={['/self-help-library', '/peer-support-forums']?.includes(location?.pathname) ? 'var(--color-primary)' : 'currentColor'} 
            />
            <span className="font-caption text-xs">Resources</span>
          </Link>

          {/* Support */}
          <Link
            to="/appointment-booking"
            className={`flex flex-col items-center space-y-1 px-3 py-2 rounded-lg transition-all duration-200 ${
              location?.pathname === '/appointment-booking' ?'bg-primary/10 text-primary' :'text-text-secondary hover:text-primary'
            }`}
          >
            <Icon 
              name="Calendar" 
              size={20} 
              color={location?.pathname === '/appointment-booking' ? 'var(--color-primary)' : 'currentColor'} 
            />
            <span className="font-caption text-xs">Support</span>
          </Link>
        </div>
      </nav>
      {/* Mobile spacing for bottom navigation */}
      <div className="lg:hidden h-20" />
    </>
  );
};

export default TabNavigation;
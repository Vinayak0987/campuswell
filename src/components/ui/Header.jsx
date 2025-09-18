import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Icon from '../AppIcon';
import Button from './Button';

const Header = () => {
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('en');

  const navigationItems = [
    { 
      label: 'Dashboard', 
      path: '/student-dashboard', 
      icon: 'LayoutDashboard',
      tooltip: 'Your wellness hub and mood tracking'
    },
    { 
      label: 'Mood Check', 
      path: '/anonymous-mood-check-in', 
      icon: 'Heart',
      tooltip: 'Anonymous mood assessment'
    },
    { 
      label: 'Self-Help', 
      path: '/self-help-library', 
      icon: 'BookOpen',
      tooltip: 'Wellness resources and guides'
    },
    { 
      label: 'Community', 
      path: '/peer-support-forums', 
      icon: 'Users',
      tooltip: 'Connect with peer support'
    },
    { 
      label: 'Appointments', 
      path: '/appointment-booking', 
      icon: 'Calendar',
      tooltip: 'Book counseling sessions'
    },
    {
      label: 'Crisis Support',
      path: '/crisis-support-center',
      icon: 'Phone',
      tooltip: 'Emergency support and resources'
    }
  ];

  const languages = [
    { code: 'en', label: 'English', native: 'English' },
    { code: 'hi', label: 'Hindi', native: 'हिंदी' },
    { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
    { code: 'te', label: 'Telugu', native: 'తెలుగు' }
  ];

  const isActivePath = (path) => {
    return location?.pathname === path;
  };

  const handleLanguageChange = (langCode) => {
    setSelectedLanguage(langCode);
    localStorage.setItem('campuswell-language', langCode);
    // Language change logic would be implemented here
  };

  const Logo = () => (
    <Link to="/student-dashboard" className="flex items-center space-x-3 group">
      <div className="relative">
        <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center shadow-gentle">
          <Icon name="Heart" size={24} color="white" strokeWidth={2.5} />
        </div>
        <div className="absolute -top-1 -right-1 w-4 h-4 bg-accent rounded-full flex items-center justify-center">
          <Icon name="Plus" size={10} color="white" strokeWidth={3} />
        </div>
      </div>
      <div className="flex flex-col">
        <span className="font-heading font-semibold text-xl text-foreground group-hover:text-primary transition-colors duration-200">
          CampusWell
        </span>
        <span className="font-caption text-xs text-text-secondary -mt-1">
          Mental Health Support
        </span>
      </div>
    </Link>
  );

  return (
    <header className="sticky top-0 z-100 bg-background/95 backdrop-blur-sm border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Logo />

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-1">
            {navigationItems?.map((item) => (
              <Link
                key={item?.path}
                to={item?.path}
                className={`group relative px-4 py-2 rounded-lg font-body font-medium text-sm transition-all duration-200 ${
                  isActivePath(item?.path)
                    ? 'bg-primary/10 text-primary' :'text-text-secondary hover:text-primary hover:bg-muted'
                }`}
                title={item?.tooltip}
              >
                <div className="flex items-center space-x-2">
                  <Icon 
                    name={item?.icon} 
                    size={18} 
                    color={isActivePath(item?.path) ? 'var(--color-primary)' : 'currentColor'} 
                  />
                  <span>{item?.label}</span>
                </div>
                {isActivePath(item?.path) && (
                  <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-primary rounded-full" />
                )}
              </Link>
            ))}
          </nav>

          {/* Right Side Actions */}
          <div className="flex items-center space-x-4">
            {/* Language Selector */}
            <div className="relative">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="hidden sm:flex items-center space-x-2"
              >
                <Icon name="Globe" size={16} />
                <span className="font-caption text-sm">
                  {languages?.find(lang => lang?.code === selectedLanguage)?.native}
                </span>
                <Icon name="ChevronDown" size={14} />
              </Button>
              
              {isMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-card border border-border rounded-lg shadow-gentle-lg z-200">
                  <div className="py-2">
                    {languages?.map((lang) => (
                      <button
                        key={lang?.code}
                        onClick={() => {
                          handleLanguageChange(lang?.code);
                          setIsMenuOpen(false);
                        }}
                        className={`w-full px-4 py-2 text-left font-caption text-sm transition-colors duration-200 ${
                          selectedLanguage === lang?.code
                            ? 'bg-primary/10 text-primary' :'text-text-secondary hover:bg-muted hover:text-foreground'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span>{lang?.native}</span>
                          <span className="text-xs text-text-secondary">{lang?.label}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden"
              aria-label="Toggle navigation menu"
            >
              <Icon name={isMenuOpen ? "X" : "Menu"} size={20} />
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="lg:hidden border-t border-border bg-card/50 backdrop-blur-sm">
            <nav className="py-4 space-y-2">
              {navigationItems?.map((item) => (
                <Link
                  key={item?.path}
                  to={item?.path}
                  onClick={() => setIsMenuOpen(false)}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg font-body font-medium text-sm transition-all duration-200 ${
                    isActivePath(item?.path)
                      ? 'bg-primary/10 text-primary' :'text-text-secondary hover:text-primary hover:bg-muted'
                  }`}
                >
                  <Icon 
                    name={item?.icon} 
                    size={20} 
                    color={isActivePath(item?.path) ? 'var(--color-primary)' : 'currentColor'} 
                  />
                  <div className="flex flex-col">
                    <span>{item?.label}</span>
                    <span className="text-xs text-text-secondary font-caption">
                      {item?.tooltip}
                    </span>
                  </div>
                </Link>
              ))}
              
              {/* Mobile Language Selector */}
              <div className="px-4 pt-4 border-t border-border mt-4">
                <div className="text-xs font-caption text-text-secondary mb-2">Language</div>
                <div className="grid grid-cols-2 gap-2">
                  {languages?.map((lang) => (
                    <button
                      key={lang?.code}
                      onClick={() => {
                        handleLanguageChange(lang?.code);
                        setIsMenuOpen(false);
                      }}
                      className={`px-3 py-2 rounded-md font-caption text-sm transition-colors duration-200 ${
                        selectedLanguage === lang?.code
                          ? 'bg-primary/10 text-primary' :'text-text-secondary hover:bg-muted hover:text-foreground'
                      }`}
                    >
                      {lang?.native}
                    </button>
                  ))}
                </div>
              </div>
            </nav>
          </div>
        )}

        {/* Mobile Bottom Navigation */}
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-100 bg-card/95 backdrop-blur-sm border-t border-border">
          <div className="flex items-center justify-around px-2 py-2">
            {/* Dashboard */}
            <Link
              to="/student-dashboard"
              className={`flex flex-col items-center space-y-1 px-2 py-2 rounded-lg transition-all duration-200 ${
                location?.pathname === '/student-dashboard' ?'bg-primary/10 text-primary' :'text-text-secondary hover:text-primary'
              }`}
            >
              <Icon 
                name="LayoutDashboard" 
                size={18} 
                color={location?.pathname === '/student-dashboard' ? 'var(--color-primary)' : 'currentColor'} 
              />
              <span className="font-caption text-xs">Dashboard</span>
            </Link>

            {/* Mood Check */}
            <Link
              to="/anonymous-mood-check-in"
              className={`flex flex-col items-center space-y-1 px-2 py-2 rounded-lg transition-all duration-200 ${
                location?.pathname === '/anonymous-mood-check-in' ?'bg-accent/10 text-accent' :'text-text-secondary hover:text-accent'
              }`}
            >
              <Icon 
                name="Heart" 
                size={18} 
                color={location?.pathname === '/anonymous-mood-check-in' ? 'var(--color-accent)' : 'currentColor'} 
              />
              <span className="font-caption text-xs">Check-in</span>
            </Link>

            {/* Self-Help */}
            <Link
              to="/self-help-library"
              className={`flex flex-col items-center space-y-1 px-2 py-2 rounded-lg transition-all duration-200 ${
                location?.pathname === '/self-help-library' ?'bg-primary/10 text-primary' :'text-text-secondary hover:text-primary'
              }`}
            >
              <Icon 
                name="BookOpen" 
                size={18} 
                color={location?.pathname === '/self-help-library' ? 'var(--color-primary)' : 'currentColor'} 
              />
              <span className="font-caption text-xs">Resources</span>
            </Link>

            {/* Community */}
            <Link
              to="/peer-support-forums"
              className={`flex flex-col items-center space-y-1 px-2 py-2 rounded-lg transition-all duration-200 ${
                location?.pathname === '/peer-support-forums' 
                  ? 'bg-primary/10 text-primary' :'text-text-secondary hover:text-primary'
              }`}
            >
              <Icon 
                name="Users" 
                size={18} 
                color={location?.pathname === '/peer-support-forums' ? 'var(--color-primary)' : 'currentColor'} 
              />
              <span className="font-caption text-xs">Community</span>
            </Link>

            {/* Support */}
            <Link
              to="/appointment-booking"
              className={`flex flex-col items-center space-y-1 px-2 py-2 rounded-lg transition-all duration-200 ${
                location?.pathname === '/appointment-booking' ?'bg-primary/10 text-primary' :'text-text-secondary hover:text-primary'
              }`}
            >
              <Icon 
                name="Calendar" 
                size={18} 
                color={location?.pathname === '/appointment-booking' ? 'var(--color-primary)' : 'currentColor'} 
              />
              <span className="font-caption text-xs">Support</span>
            </Link>
          </div>
        </nav>
        
        {/* Mobile spacing for bottom navigation */}
        <div className="lg:hidden h-20" />
      </div>
    </header>
  );
};

export default Header;
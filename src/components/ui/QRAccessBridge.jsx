import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Icon from '../AppIcon';
import Button from './Button';

const QRAccessBridge = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isQRSession, setIsQRSession] = useState(false);
  const [qrSessionData, setQRSessionData] = useState(null);
  const [showTransitionPrompt, setShowTransitionPrompt] = useState(false);

  useEffect(() => {
    // Check if user accessed via QR code
    const urlParams = new URLSearchParams(location.search);
    const qrAccess = urlParams?.get('qr');
    const sessionId = urlParams?.get('session');
    const module = urlParams?.get('module');

    if (qrAccess === 'true') {
      setIsQRSession(true);
      setQRSessionData({
        sessionId,
        module,
        accessTime: new Date()?.toISOString(),
        isAnonymous: true
      });

      // Store QR session data
      sessionStorage.setItem('qr-session', JSON.stringify({
        sessionId,
        module,
        accessTime: new Date()?.toISOString(),
        isAnonymous: true
      }));

      // Route to appropriate module
      handleQRRouting(module);
    } else {
      // Check for existing QR session
      const existingSession = sessionStorage.getItem('qr-session');
      if (existingSession) {
        const sessionData = JSON.parse(existingSession);
        setIsQRSession(true);
        setQRSessionData(sessionData);
      }
    }
  }, [location]);

  const handleQRRouting = (module) => {
    const qrModuleRoutes = {
      'mood-check': '/anonymous-mood-check-in',
      'crisis-support': '/crisis-support-center',
      'self-help': '/self-help-library',
      'peer-support': '/peer-support-forums',
      'dashboard': '/student-dashboard'
    };

    const targetRoute = qrModuleRoutes?.[module] || '/student-dashboard';
    
    // Clean URL by removing QR parameters
    const cleanPath = targetRoute;
    window.history?.replaceState({}, '', cleanPath);
    
    if (location?.pathname !== targetRoute) {
      navigate(targetRoute, { replace: true });
    }
  };

  const handleTransitionToFullAccess = () => {
    setShowTransitionPrompt(true);
  };

  const handleConfirmTransition = () => {
    // Clear QR session data
    sessionStorage.removeItem('qr-session');
    setIsQRSession(false);
    setQRSessionData(null);
    setShowTransitionPrompt(false);
    
    // Navigate to full dashboard
    navigate('/student-dashboard');
  };

  const handleContinueAnonymous = () => {
    setShowTransitionPrompt(false);
  };

  const getModuleDisplayName = (module) => {
    const moduleNames = {
      'mood-check': 'Mood Check-in',
      'crisis-support': 'Crisis Support',
      'self-help': 'Self-Help Library',
      'peer-support': 'Peer Support',
      'dashboard': 'Dashboard'
    };
    return moduleNames?.[module] || 'CampusWell';
  };

  if (!isQRSession) return null;

  return (
    <>
      {/* QR Session Indicator */}
      <div className="fixed top-20 left-4 right-4 z-90 lg:left-6 lg:right-6">
        <div className="bg-accent/10 border border-accent/20 rounded-lg p-3 shadow-gentle">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-accent/20 rounded-full flex items-center justify-center">
                <Icon name="QrCode" size={16} color="var(--color-accent)" />
              </div>
              <div>
                <p className="font-body font-medium text-sm text-foreground">
                  Anonymous QR Access
                </p>
                <p className="font-caption text-xs text-text-secondary">
                  {qrSessionData?.module ? `Accessing ${getModuleDisplayName(qrSessionData?.module)}` : 'Quick access mode'}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleTransitionToFullAccess}
              className="text-accent hover:text-accent hover:bg-accent/10"
            >
              <Icon name="ArrowRight" size={16} className="mr-1" />
              <span className="font-caption text-xs">Full Access</span>
            </Button>
          </div>
        </div>
      </div>
      {/* Transition Prompt Modal */}
      {showTransitionPrompt && (
        <div className="fixed inset-0 z-1000 bg-black/50 backdrop-blur-sm">
          <div className="flex items-center justify-center min-h-screen p-4">
            <div className="bg-card rounded-lg shadow-gentle-xl max-w-md w-full">
              <div className="p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <Icon name="UserPlus" size={20} color="var(--color-primary)" />
                  </div>
                  <div>
                    <h3 className="font-heading font-semibold text-lg text-foreground">
                      Access Full Features
                    </h3>
                    <p className="font-caption text-sm text-text-secondary">
                      Get personalized support and track your progress
                    </p>
                  </div>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="bg-muted/50 rounded-lg p-4">
                    <h4 className="font-body font-medium text-foreground mb-2">
                      With Full Access:
                    </h4>
                    <ul className="space-y-2 font-caption text-sm text-text-secondary">
                      <li className="flex items-center space-x-2">
                        <Icon name="Check" size={14} color="var(--color-success)" />
                        <span>Personalized wellness dashboard</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <Icon name="Check" size={14} color="var(--color-success)" />
                        <span>Progress tracking and insights</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <Icon name="Check" size={14} color="var(--color-success)" />
                        <span>Appointment booking and history</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <Icon name="Check" size={14} color="var(--color-success)" />
                        <span>Secure peer community access</span>
                      </li>
                    </ul>
                  </div>

                  <div className="bg-accent/10 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <Icon name="Shield" size={16} color="var(--color-accent)" />
                      <span className="font-body font-medium text-foreground">Privacy Protected</span>
                    </div>
                    <p className="font-caption text-sm text-text-secondary">
                      Your data remains confidential and secure. You can continue anonymously if preferred.
                    </p>
                  </div>
                </div>

                <div className="flex space-x-3">
                  <Button
                    variant="outline"
                    onClick={handleContinueAnonymous}
                    className="flex-1"
                  >
                    Continue Anonymous
                  </Button>
                  <Button
                    variant="default"
                    onClick={handleConfirmTransition}
                    className="flex-1"
                  >
                    Get Full Access
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default QRAccessBridge;
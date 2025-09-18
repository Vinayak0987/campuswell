import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import Header from '../../components/ui/Header';
import EmergencyOverlay from '../../components/ui/EmergencyOverlay';
import QRAccessBridge from '../../components/ui/QRAccessBridge';
import WelcomeHeader from './components/WelcomeHeader';
import QuickMoodCheckIn from './components/QuickMoodCheckIn';
import ResourceGrid from './components/ResourceGrid';
import ActivitySummary from './components/ActivitySummary';
import QuickActions from './components/QuickActions';
import Icon from '../../components/AppIcon';


const StudentDashboard = () => {
  const [currentLanguage, setCurrentLanguage] = useState('en');

  useEffect(() => {
    // Check for saved language preference
    const savedLanguage = localStorage.getItem('campuswell-language');
    if (savedLanguage) {
      setCurrentLanguage(savedLanguage);
    }
  }, []);

  const pageTitle = {
    en: 'Student Dashboard - CampusWell',
    hi: 'छात्र डैशबोर्ड - कैंपसवेल',
    ta: 'மாணவர் டாஷ்போர்டு - கேம்பஸ்வெல்',
    te: 'విద్యార్థి డాష్‌బోర్డ్ - క్యాంపస్‌వెల్'
  };

  const pageDescription = {
    en: 'Your personal mental health and wellness dashboard. Access resources, track mood, book appointments, and connect with support.',
    hi: 'आपका व्यक्तिगत मानसिक स्वास्थ्य और कल्याण डैशबोर्ड। संसाधनों तक पहुंचें, मूड ट्रैक करें, अपॉइंटमेंट बुक करें, और सहायता से जुड़ें।',
    ta: 'உங்கள் தனிப்பட்ட மனநல மற்றும் நல்வாழ்வு டாஷ்போர்டு। வளங்களை அணுகவும், மனநிலையைக் கண்காணிக்கவும், சந்திப்புகளை முன்பதிவு செய்யவும், ஆதரவுடன் இணைக்கவும்.',
    te: 'మీ వ్యక్తిగత మానసిక ఆరోగ్యం మరియు సంక్షేమ డాష్‌బోర్డ్. వనరులను యాక్సెస్ చేయండి, మూడ్‌ను ట్రాక్ చేయండి, అపాయింట్‌మెంట్‌లను బుక్ చేయండి మరియు మద్దతుతో కనెక్ట్ అవ్వండి.'
  };

  return (
    <>
      <Helmet>
        <title>{pageTitle?.[currentLanguage]}</title>
        <meta name="description" content={pageDescription?.[currentLanguage]} />
        <meta name="keywords" content="student dashboard, mental health, wellness, campus support, mood tracking" />
        <meta property="og:title" content={pageTitle?.[currentLanguage]} />
        <meta property="og:description" content={pageDescription?.[currentLanguage]} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={pageTitle?.[currentLanguage]} />
        <meta name="twitter:description" content={pageDescription?.[currentLanguage]} />
      </Helmet>
      <div className="min-h-screen bg-background">
        <Header />
        <QRAccessBridge />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mb-20 lg:mb-0">
          {/* Welcome Section */}
          <WelcomeHeader />

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Primary Actions */}
            <div className="lg:col-span-2 space-y-8">
              {/* Quick Mood Check-in */}
              <QuickMoodCheckIn />

              {/* Resource Grid */}
              <ResourceGrid />

              {/* Activity Summary */}
              <ActivitySummary />
            </div>

            {/* Right Column - Quick Actions & Support */}
            <div className="space-y-6">
              <QuickActions />

              {/* Additional Info Cards */}
              <div className="bg-card rounded-xl p-6 border border-border shadow-gentle">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-10 h-10 bg-accent/10 rounded-full flex items-center justify-center">
                    <Icon name="Info" size={20} color="var(--color-accent)" />
                  </div>
                  <div>
                    <h3 className="font-heading font-semibold text-lg text-foreground">
                      Campus Updates
                    </h3>
                    <p className="font-caption text-sm text-text-secondary">
                      Latest wellness initiatives
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="p-3 bg-muted/30 rounded-lg">
                    <h4 className="font-body font-medium text-foreground text-sm mb-1">
                      Mental Health Awareness Week
                    </h4>
                    <p className="font-caption text-xs text-text-secondary">
                      Join workshops and activities from Dec 18-22
                    </p>
                  </div>
                  
                  <div className="p-3 bg-muted/30 rounded-lg">
                    <h4 className="font-body font-medium text-foreground text-sm mb-1">
                      New Peer Supporters Available
                    </h4>
                    <p className="font-caption text-xs text-text-secondary">
                      Connect with trained student volunteers
                    </p>
                  </div>

                  <div className="p-3 bg-muted/30 rounded-lg">
                    <h4 className="font-body font-medium text-foreground text-sm mb-1">
                      Extended Counseling Hours
                    </h4>
                    <p className="font-caption text-xs text-text-secondary">
                      Now available until 8 PM during exam season
                    </p>
                  </div>
                </div>
              </div>

              {/* Wellness Tip */}
              <div className="bg-gradient-to-br from-primary/5 to-accent/5 rounded-xl p-6 border border-border shadow-gentle">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <Icon name="Lightbulb" size={20} color="var(--color-primary)" />
                  </div>
                  <div>
                    <h3 className="font-heading font-semibold text-lg text-foreground">
                      Daily Wellness Tip
                    </h3>
                    <p className="font-caption text-sm text-text-secondary">
                      Small steps, big impact
                    </p>
                  </div>
                </div>

                <div className="bg-white/60 rounded-lg p-4">
                  <p className="font-body text-foreground mb-2">
                    "Take 5 deep breaths before starting any stressful task. This simple practice can help center your mind and reduce anxiety."
                  </p>
                  <p className="font-caption text-xs text-text-secondary">
                    💡 Try it now - breathe in for 4 counts, hold for 4, breathe out for 6
                  </p>
                </div>
              </div>
            </div>
          </div>
        </main>

        <EmergencyOverlay />
      </div>
    </>
  );
};

export default StudentDashboard;
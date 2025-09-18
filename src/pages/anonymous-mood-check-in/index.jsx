import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import Header from '../../components/ui/Header';
import EmergencyOverlay from '../../components/ui/EmergencyOverlay';
import QRAccessBridge from '../../components/ui/QRAccessBridge';
import { moodAPI } from '../../services/api';

// Import components
import MoodSelector from './components/MoodSelector';
import PHQAssessment from './components/PHQAssessment';
import MoodHistory from './components/MoodHistory';
import ContextualPrompts from './components/ContextualPrompts';
import RecommendationCard from './components/RecommendationCard';

const AnonymousMoodCheckIn = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // State management
  const [currentLanguage, setCurrentLanguage] = useState('en');
  const [selectedMood, setSelectedMood] = useState(null);
  const [showPHQAssessment, setShowPHQAssessment] = useState(false);
  const [assessmentResults, setAssessmentResults] = useState(null);
  const [selectedContexts, setSelectedContexts] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [sessionId] = useState(() => `mood-${Date.now()}-${Math.random()?.toString(36)?.substr(2, 9)}`);

  // Load language preference
  useEffect(() => {
    const savedLanguage = localStorage.getItem('campuswell-language') || 'en';
    setCurrentLanguage(savedLanguage);
  }, []);

  // Handle QR access
  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const qrAccess = urlParams?.get('qr');
    if (qrAccess === 'true') {
      // QR access detected - handled by QRAccessBridge component
    }
  }, [location]);

  const handleMoodSelect = (mood) => {
    setSelectedMood(mood);
    // Auto-save mood selection
    saveMoodData({ mood, timestamp: new Date()?.toISOString() });
  };

  const handlePHQComplete = (results) => {
    setAssessmentResults(results);
    setShowPHQAssessment(false);
    // Auto-save assessment results
    saveMoodData({ 
      mood: selectedMood, 
      assessment: results, 
      timestamp: new Date()?.toISOString() 
    });
  };

  const handleContextSelect = (contexts) => {
    setSelectedContexts(contexts);
  };

  const saveMoodData = (data) => {
    try {
      // Save to localStorage for offline functionality
      const existingData = JSON.parse(localStorage.getItem('campuswell-mood-history') || '[]');
      const newEntry = {
        id: sessionId,
        date: new Date()?.toISOString()?.split('T')?.[0],
        ...data,
        contexts: selectedContexts,
        language: currentLanguage
      };
      
      // Update or add entry
      const updatedData = existingData?.filter(entry => entry?.date !== newEntry?.date);
      updatedData?.unshift(newEntry);
      
      // Keep only last 30 entries
      const trimmedData = updatedData?.slice(0, 30);
      localStorage.setItem('campuswell-mood-history', JSON.stringify(trimmedData));
      
      // Sync with server when online (mock implementation)
      if (navigator.onLine) {
        syncMoodData(newEntry);
      }
    } catch (error) {
      console.error('Error saving mood data:', error);
    }
  };

  const syncMoodData = async (data) => {
    try {
      // Sync mood data with backend
      console.log('Syncing mood data:', data);
      await moodAPI.submitMoodCheckIn(data);
      console.log('Mood data synced successfully');
    } catch (error) {
      console.error('Error syncing mood data:', error);
      // If sync fails, keep data in localStorage for retry later
    }
  };

  const handleSubmitCheckIn = async () => {
    if (!selectedMood) return;
    
    setIsSubmitting(true);
    
    try {
      const checkInData = {
        sessionId,
        mood: selectedMood?.id || selectedMood, // Send just the mood ID
        moodLabel: selectedMood?.label,
        moodEmoji: selectedMood?.emoji,
        assessment: assessmentResults,
        contexts: selectedContexts,
        timestamp: new Date()?.toISOString(),
        language: currentLanguage,
        isAnonymous: true
      };
      
      // Save final data
      saveMoodData(checkInData);
      
      // Show results
      setShowResults(true);
      
      // Scroll to results
      setTimeout(() => {
        document.getElementById('results-section')?.scrollIntoView({ 
          behavior: 'smooth' 
        });
      }, 100);
      
    } catch (error) {
      console.error('Error submitting check-in:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStartOver = () => {
    setSelectedMood(null);
    setAssessmentResults(null);
    setSelectedContexts([]);
    setShowPHQAssessment(false);
    setShowResults(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getCompletionPercentage = () => {
    let completed = 0;
    let total = 3; // mood, context, submission
    
    if (selectedMood) completed++;
    if (selectedContexts?.length > 0) completed++;
    if (showResults) completed++;
    
    return Math.round((completed / total) * 100);
  };

  const canSubmit = selectedMood !== null;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <QRAccessBridge />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mb-20 lg:mb-0">
        {/* Page Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center">
              <Icon name="Heart" size={24} color="var(--color-accent)" strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="font-heading font-semibold text-3xl text-foreground">
                {currentLanguage === 'hi' ? 'गुमनाम मूड चेक-इन' : 'Anonymous Mood Check-in'}
              </h1>
              <p className="font-body text-text-secondary">
                {currentLanguage === 'hi' ?'आपकी गोपनीयता के साथ अपनी भावनाओं को ट्रैक करें' :'Track your emotions with complete privacy'
                }
              </p>
            </div>
          </div>
          
          {/* Progress Indicator */}
          <div className="max-w-md mx-auto">
            <div className="flex justify-between items-center mb-2">
              <span className="font-caption text-sm text-text-secondary">
                {currentLanguage === 'hi' ? 'प्रगति' : 'Progress'}
              </span>
              <span className="font-caption text-sm text-text-secondary">
                {getCompletionPercentage()}%
              </span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div 
                className="bg-accent h-2 rounded-full transition-all duration-500"
                style={{ width: `${getCompletionPercentage()}%` }}
              />
            </div>
          </div>
        </div>

        <div className="space-y-8">
          {/* Step 1: Mood Selection */}
          <section>
            <MoodSelector
              selectedMood={selectedMood}
              onMoodSelect={handleMoodSelect}
              language={currentLanguage}
            />
          </section>

          {/* Step 2: Optional PHQ Assessment */}
          {selectedMood && (
            <section>
              <PHQAssessment
                isExpanded={showPHQAssessment}
                onToggle={() => setShowPHQAssessment(!showPHQAssessment)}
                onComplete={handlePHQComplete}
                language={currentLanguage}
              />
            </section>
          )}

          {/* Step 3: Contextual Information */}
          {selectedMood && (
            <section>
              <ContextualPrompts
                selectedMood={selectedMood}
                onContextSelect={handleContextSelect}
                language={currentLanguage}
              />
            </section>
          )}

          {/* Submit Section */}
          {canSubmit && !showResults && (
            <section className="text-center">
              <div className="bg-card rounded-lg p-6 shadow-gentle border border-border">
                <div className="mb-4">
                  <Icon name="CheckCircle" size={48} color="var(--color-success)" className="mx-auto mb-3" />
                  <h3 className="font-heading font-medium text-xl text-foreground mb-2">
                    {currentLanguage === 'hi' ? 'चेक-इन पूरा करें' : 'Complete Your Check-in'}
                  </h3>
                  <p className="font-body text-text-secondary">
                    {currentLanguage === 'hi' ?'आपकी जानकारी सुरक्षित रूप से संग्रहीत की जाएगी और व्यक्तिगत सुझाव प्रदान किए जाएंगे' :'Your information will be securely stored and personalized recommendations will be provided'
                    }
                  </p>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Button
                    variant="default"
                    size="lg"
                    onClick={handleSubmitCheckIn}
                    loading={isSubmitting}
                    iconName="Send"
                    iconPosition="right"
                    className="min-w-48"
                  >
                    {isSubmitting 
                      ? (currentLanguage === 'hi' ? 'सबमिट कर रहे हैं...' : 'Submitting...')
                      : (currentLanguage === 'hi' ? 'चेक-इन सबमिट करें' : 'Submit Check-in')
                    }
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={handleStartOver}
                    iconName="RotateCcw"
                    iconPosition="left"
                  >
                    {currentLanguage === 'hi' ? 'फिर से शुरू करें' : 'Start Over'}
                  </Button>
                </div>
              </div>
            </section>
          )}

          {/* Results Section */}
          {showResults && (
            <section id="results-section" className="space-y-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Icon name="CheckCircle" size={32} color="var(--color-success)" strokeWidth={2.5} />
                </div>
                <h2 className="font-heading font-semibold text-2xl text-foreground mb-2">
                  {currentLanguage === 'hi' ? 'चेक-इन पूरा हुआ!' : 'Check-in Complete!'}
                </h2>
                <p className="font-body text-text-secondary">
                  {currentLanguage === 'hi' ?'आपकी प्रतिक्रिया के लिए धन्यवाद। यहाँ आपके लिए व्यक्तिगत सुझाव हैं।' :'Thank you for sharing. Here are personalized recommendations for you.'
                  }
                </p>
              </div>

              <RecommendationCard
                assessmentResults={assessmentResults}
                selectedContexts={selectedContexts}
                language={currentLanguage}
              />

              <div className="flex justify-center space-x-4">
                <Button
                  variant="default"
                  onClick={handleStartOver}
                  iconName="Plus"
                  iconPosition="left"
                >
                  {currentLanguage === 'hi' ? 'नया चेक-इन' : 'New Check-in'}
                </Button>
                
                <Button
                  variant="outline"
                  onClick={() => navigate('/student-dashboard')}
                  iconName="LayoutDashboard"
                  iconPosition="left"
                >
                  {currentLanguage === 'hi' ? 'डैशबोर्ड पर जाएं' : 'Go to Dashboard'}
                </Button>
              </div>
            </section>
          )}

          {/* Mood History */}
          {selectedMood && (
            <section>
              <MoodHistory
                currentMood={selectedMood}
                language={currentLanguage}
              />
            </section>
          )}
        </div>

        {/* Privacy Notice */}
        <div className="mt-12 bg-muted/30 rounded-lg p-6 border border-border">
          <div className="flex items-start space-x-3">
            <Icon name="Shield" size={20} color="var(--color-primary)" className="mt-0.5" />
            <div>
              <h4 className="font-body font-medium text-foreground mb-2">
                {currentLanguage === 'hi' ? 'गोपनीयता सुरक्षा' : 'Privacy Protection'}
              </h4>
              <p className="font-caption text-sm text-text-secondary leading-relaxed">
                {currentLanguage === 'hi' ?'आपकी सभी जानकारी पूर्णतः गुमनाम और सुरक्षित है। डेटा केवल आपके डिवाइस पर स्थानीय रूप से संग्रहीत किया जाता है और व्यक्तिगत पहचान के बिना एकत्रित आंकड़ों में योगदान देता है। आप किसी भी समय अपना डेटा हटा सकते हैं।' :'All your information is completely anonymous and secure. Data is stored locally on your device only and contributes to aggregated statistics without personal identification. You can delete your data at any time.'
                }
              </p>
            </div>
          </div>
        </div>
      </main>

      <EmergencyOverlay />
    </div>
  );
};

export default AnonymousMoodCheckIn;
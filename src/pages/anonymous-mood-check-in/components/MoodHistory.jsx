import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const MoodHistory = ({ currentMood, language = 'en' }) => {
  const [moodHistory, setMoodHistory] = useState([]);
  const [viewMode, setViewMode] = useState('week'); // week, month
  const [showInsights, setShowInsights] = useState(false);

  // Mock mood history data
  const mockMoodHistory = [
    { date: '2025-01-16', mood: 'good', emoji: '🙂', score: 7, phqScore: 1, gadScore: 2 },
    { date: '2025-01-15', mood: 'excellent', emoji: '😊', score: 9, phqScore: 0, gadScore: 0 },
    { date: '2025-01-14', mood: 'okay', emoji: '😐', score: 5, phqScore: 2, gadScore: 3 },
    { date: '2025-01-13', mood: 'stressed', emoji: '😰', score: 3, phqScore: 4, gadScore: 5 },
    { date: '2025-01-12', mood: 'low', emoji: '😔', score: 4, phqScore: 3, gadScore: 2 },
    { date: '2025-01-11', mood: 'good', emoji: '🙂', score: 7, phqScore: 1, gadScore: 1 },
    { date: '2025-01-10', mood: 'excellent', emoji: '😊', score: 8, phqScore: 0, gadScore: 1 }
  ];

  useEffect(() => {
    // Load mood history from localStorage
    const savedHistory = localStorage.getItem('campuswell-mood-history');
    if (savedHistory) {
      setMoodHistory(JSON.parse(savedHistory));
    } else {
      setMoodHistory(mockMoodHistory);
    }
  }, []);

  const getMoodTrend = () => {
    if (moodHistory?.length < 2) return 'stable';
    
    const recent = moodHistory?.slice(0, 3);
    const avgRecent = recent?.reduce((sum, entry) => sum + entry?.score, 0) / recent?.length;
    const older = moodHistory?.slice(3, 6);
    const avgOlder = older?.reduce((sum, entry) => sum + entry?.score, 0) / older?.length;
    
    if (avgRecent > avgOlder + 1) return 'improving';
    if (avgRecent < avgOlder - 1) return 'declining';
    return 'stable';
  };

  const getWeeklyAverage = () => {
    const weekData = moodHistory?.slice(0, 7);
    return weekData?.reduce((sum, entry) => sum + entry?.score, 0) / weekData?.length;
  };

  const getStressPatterns = () => {
    const stressfulDays = moodHistory?.filter(entry => entry?.mood === 'stressed' || entry?.mood === 'low');
    const patterns = [];
    
    if (stressfulDays?.length > 0) {
      patterns?.push({
        type: 'stress_frequency',
        message: language === 'hi' 
          ? `पिछले सप्ताह में ${stressfulDays?.length} दिन तनावपूर्ण थे`
          : `${stressfulDays?.length} stressful days in the past week`
      });
    }
    
    return patterns;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday?.setDate(yesterday?.getDate() - 1);
    
    if (date?.toDateString() === today?.toDateString()) {
      return language === 'hi' ? 'आज' : 'Today';
    } else if (date?.toDateString() === yesterday?.toDateString()) {
      return language === 'hi' ? 'कल' : 'Yesterday';
    } else {
      return date?.toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-IN', {
        month: 'short',
        day: 'numeric'
      });
    }
  };

  const getTrendIcon = () => {
    const trend = getMoodTrend();
    switch (trend) {
      case 'improving': return { name: 'TrendingUp', color: 'var(--color-success)' };
      case 'declining': return { name: 'TrendingDown', color: 'var(--color-error)' };
      default: return { name: 'Minus', color: 'var(--color-text-secondary)' };
    }
  };

  const trendIcon = getTrendIcon();
  const weeklyAvg = getWeeklyAverage();
  const stressPatterns = getStressPatterns();

  return (
    <div className="bg-card rounded-lg p-6 shadow-gentle border border-border">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center">
            <Icon name="BarChart3" size={20} color="var(--color-accent)" />
          </div>
          <div>
            <h3 className="font-heading font-medium text-lg text-foreground">
              {language === 'hi' ? 'मूड ट्रैकिंग' : 'Mood Tracking'}
            </h3>
            <p className="font-caption text-sm text-text-secondary">
              {language === 'hi' ? 'आपकी भावनात्मक यात्रा' : 'Your emotional journey'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            variant={viewMode === 'week' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('week')}
          >
            {language === 'hi' ? 'सप्ताह' : 'Week'}
          </Button>
          <Button
            variant={viewMode === 'month' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('month')}
          >
            {language === 'hi' ? 'महीना' : 'Month'}
          </Button>
        </div>
      </div>
      {/* Mood Trend Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-muted/30 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Icon name={trendIcon?.name} size={16} color={trendIcon?.color} />
            <span className="font-caption text-sm text-text-secondary">
              {language === 'hi' ? 'ट्रेंड' : 'Trend'}
            </span>
          </div>
          <div className="font-body font-medium text-foreground">
            {getMoodTrend() === 'improving' 
              ? (language === 'hi' ? 'सुधार हो रहा है' : 'Improving')
              : getMoodTrend() === 'declining'
              ? (language === 'hi' ? 'गिरावट' : 'Declining')
              : (language === 'hi' ? 'स्थिर' : 'Stable')
            }
          </div>
        </div>

        <div className="bg-muted/30 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Icon name="Target" size={16} color="var(--color-primary)" />
            <span className="font-caption text-sm text-text-secondary">
              {language === 'hi' ? 'साप्ताहिक औसत' : 'Weekly Average'}
            </span>
          </div>
          <div className="font-body font-medium text-foreground">
            {weeklyAvg?.toFixed(1)}/10
          </div>
        </div>

        <div className="bg-muted/30 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Icon name="Calendar" size={16} color="var(--color-accent)" />
            <span className="font-caption text-sm text-text-secondary">
              {language === 'hi' ? 'ट्रैकिंग दिन' : 'Days Tracked'}
            </span>
          </div>
          <div className="font-body font-medium text-foreground">
            {moodHistory?.length}
          </div>
        </div>
      </div>
      {/* Mood History Timeline */}
      <div className="space-y-3 mb-6">
        <h4 className="font-body font-medium text-foreground">
          {language === 'hi' ? 'हाल की गतिविधि' : 'Recent Activity'}
        </h4>
        
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {moodHistory?.slice(0, viewMode === 'week' ? 7 : 30)?.map((entry, index) => (
            <div
              key={entry?.date}
              className={`flex items-center justify-between p-3 rounded-lg transition-all duration-200 ${
                index === 0 ? 'bg-primary/5 border border-primary/20' : 'bg-muted/30 hover:bg-muted/50'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className="text-2xl">{entry?.emoji}</div>
                <div>
                  <div className="font-body font-medium text-foreground">
                    {formatDate(entry?.date)}
                  </div>
                  <div className="font-caption text-sm text-text-secondary">
                    {language === 'hi' ? 'स्कोर:' : 'Score:'} {entry?.score}/10
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                {entry?.phqScore > 2 && (
                  <div className="w-2 h-2 bg-warning rounded-full" title="Elevated PHQ-2 score" />
                )}
                {entry?.gadScore > 2 && (
                  <div className="w-2 h-2 bg-error rounded-full" title="Elevated GAD-2 score" />
                )}
                <Icon name="ChevronRight" size={16} color="var(--color-text-secondary)" />
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* Insights Section */}
      <div className="border-t border-border pt-4">
        <Button
          variant="ghost"
          onClick={() => setShowInsights(!showInsights)}
          iconName={showInsights ? "ChevronUp" : "ChevronDown"}
          iconPosition="right"
          className="w-full justify-between"
        >
          <span className="font-body font-medium">
            {language === 'hi' ? 'व्यक्तिगत अंतर्दृष्टि' : 'Personal Insights'}
          </span>
        </Button>

        {showInsights && (
          <div className="mt-4 space-y-3">
            {stressPatterns?.map((pattern, index) => (
              <div key={index} className="bg-accent/5 rounded-lg p-3 border border-accent/20">
                <div className="flex items-start space-x-2">
                  <Icon name="Lightbulb" size={16} color="var(--color-accent)" className="mt-0.5" />
                  <div>
                    <p className="font-body text-sm text-foreground">
                      {pattern?.message}
                    </p>
                  </div>
                </div>
              </div>
            ))}
            
            <div className="bg-primary/5 rounded-lg p-3 border border-primary/20">
              <div className="flex items-start space-x-2">
                <Icon name="Heart" size={16} color="var(--color-primary)" className="mt-0.5" />
                <div>
                  <p className="font-body text-sm text-foreground">
                    {language === 'hi' ?'नियमित मूड ट्रैकिंग आपकी मानसिक स्वास्थ्य यात्रा को समझने में मदद करती है।' :'Regular mood tracking helps you understand your mental health journey better.'
                    }
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MoodHistory;
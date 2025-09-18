import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';

const MoodSelector = ({ selectedMood, onMoodSelect, language = 'en' }) => {
  const [hoveredMood, setHoveredMood] = useState(null);

  const moodOptions = {
    en: [
      { id: 'excellent', emoji: '😊', label: 'Excellent', color: 'bg-green-100 border-green-300', description: 'Feeling great and energetic' },
      { id: 'good', emoji: '🙂', label: 'Good', color: 'bg-blue-100 border-blue-300', description: 'Generally positive mood' },
      { id: 'okay', emoji: '😐', label: 'Okay', color: 'bg-yellow-100 border-yellow-300', description: 'Neutral, neither good nor bad' },
      { id: 'low', emoji: '😔', label: 'Low', color: 'bg-orange-100 border-orange-300', description: 'Feeling down or tired' },
      { id: 'stressed', emoji: '😰', label: 'Stressed', color: 'bg-red-100 border-red-300', description: 'Overwhelmed or anxious' },
      { id: 'exhausted', emoji: '😴', label: 'Exhausted', color: 'bg-purple-100 border-purple-300', description: 'Very tired or drained' }
    ],
    hi: [
      { id: 'excellent', emoji: '😊', label: 'बहुत अच्छा', color: 'bg-green-100 border-green-300', description: 'बहुत खुश और ऊर्जावान महसूस कर रहे हैं' },
      { id: 'good', emoji: '🙂', label: 'अच्छा', color: 'bg-blue-100 border-blue-300', description: 'सामान्यतः सकारात्मक मूड' },
      { id: 'okay', emoji: '😐', label: 'ठीक है', color: 'bg-yellow-100 border-yellow-300', description: 'न अच्छा न बुरा, सामान्य' },
      { id: 'low', emoji: '😔', label: 'उदास', color: 'bg-orange-100 border-orange-300', description: 'मन खराब या थका हुआ महसूस' },
      { id: 'stressed', emoji: '😰', label: 'तनावग्रस्त', color: 'bg-red-100 border-red-300', description: 'परेशान या चिंतित' },
      { id: 'exhausted', emoji: '😴', label: 'थका हुआ', color: 'bg-purple-100 border-purple-300', description: 'बहुत थका या कमजोर' }
    ]
  };

  const currentMoods = moodOptions?.[language] || moodOptions?.en;

  return (
    <div className="bg-card rounded-lg p-6 shadow-gentle border border-border">
      <div className="text-center mb-6">
        <h2 className="font-heading font-semibold text-2xl text-foreground mb-2">
          {language === 'hi' ? 'आज आप कैसा महसूस कर रहे हैं?' : 'How are you feeling today?'}
        </h2>
        <p className="font-body text-text-secondary">
          {language === 'hi' ?'अपनी भावनाओं को व्यक्त करने के लिए एक इमोजी चुनें' :'Select an emoji that best represents your current mood'
          }
        </p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        {currentMoods?.map((mood) => (
          <button
            key={mood?.id}
            onClick={() => onMoodSelect(mood)}
            onMouseEnter={() => setHoveredMood(mood?.id)}
            onMouseLeave={() => setHoveredMood(null)}
            className={`relative p-6 rounded-xl border-2 transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${
              selectedMood?.id === mood?.id
                ? `${mood?.color} border-primary shadow-gentle-lg`
                : `bg-muted/30 border-border hover:${mood?.color?.replace('100', '50')}`
            }`}
          >
            <div className="text-center">
              <div className="text-4xl md:text-5xl mb-3 transform transition-transform duration-200 hover:scale-110">
                {mood?.emoji}
              </div>
              <div className="font-body font-medium text-foreground mb-1">
                {mood?.label}
              </div>
              {(hoveredMood === mood?.id || selectedMood?.id === mood?.id) && (
                <div className="font-caption text-xs text-text-secondary">
                  {mood?.description}
                </div>
              )}
            </div>
            
            {selectedMood?.id === mood?.id && (
              <div className="absolute top-2 right-2">
                <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                  <Icon name="Check" size={14} color="white" strokeWidth={2.5} />
                </div>
              </div>
            )}
          </button>
        ))}
      </div>
      {selectedMood && (
        <div className="bg-primary/5 rounded-lg p-4 border border-primary/20">
          <div className="flex items-center space-x-3">
            <div className="text-2xl">{selectedMood?.emoji}</div>
            <div>
              <div className="font-body font-medium text-foreground">
                {language === 'hi' ? 'चुना गया मूड:' : 'Selected mood:'} {selectedMood?.label}
              </div>
              <div className="font-caption text-sm text-text-secondary">
                {selectedMood?.description}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MoodSelector;
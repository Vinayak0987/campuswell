import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const ContextualPrompts = ({ selectedMood, onContextSelect, language = 'en' }) => {
  const [selectedContexts, setSelectedContexts] = useState([]);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customContext, setCustomContext] = useState('');

  const contextCategories = {
    en: {
      academic: {
        label: 'Academic Stress',
        icon: 'BookOpen',
        color: 'bg-blue-100 border-blue-300',
        contexts: [
          'Upcoming exams',
          'Assignment deadlines',
          'Project presentations',
          'Grade concerns',
          'Course difficulty',
          'Study pressure'
        ]
      },
      social: {
        label: 'Social Challenges',
        icon: 'Users',
        color: 'bg-green-100 border-green-300',
        contexts: [
          'Friend conflicts',
          'Feeling isolated',
          'Social anxiety',
          'Peer pressure',
          'Relationship issues',
          'Group dynamics'
        ]
      },
      family: {
        label: 'Family Concerns',
        icon: 'Home',
        color: 'bg-purple-100 border-purple-300',
        contexts: [
          'Family expectations',
          'Financial pressure',
          'Home responsibilities',
          'Family conflicts',
          'Distance from home',
          'Cultural adjustments'
        ]
      },
      personal: {
        label: 'Personal Wellbeing',
        icon: 'Heart',
        color: 'bg-pink-100 border-pink-300',
        contexts: [
          'Sleep issues',
          'Health concerns',
          'Self-confidence',
          'Identity questions',
          'Future uncertainty',
          'Personal goals'
        ]
      },
      campus: {
        label: 'Campus Life',
        icon: 'Building',
        color: 'bg-orange-100 border-orange-300',
        contexts: [
          'Hostel issues',
          'Food concerns',
          'Transportation',
          'Campus facilities',
          'Extracurricular stress',
          'Faculty interactions'
        ]
      }
    },
    hi: {
      academic: {
        label: 'शैक्षणिक तनाव',
        icon: 'BookOpen',
        color: 'bg-blue-100 border-blue-300',
        contexts: [
          'आने वाली परीक्षाएं',
          'असाइनमेंट की समय सीमा',
          'प्रोजेक्ट प्रेजेंटेशन',
          'ग्रेड की चिंता',
          'कोर्स की कठिनाई',
          'पढ़ाई का दबाव'
        ]
      },
      social: {
        label: 'सामाजिक चुनौतियां',
        icon: 'Users',
        color: 'bg-green-100 border-green-300',
        contexts: [
          'दोस्तों के साथ संघर्ष',
          'अकेलापन महसूस करना',
          'सामाजिक चिंता',
          'साथियों का दबाव',
          'रिश्तों की समस्याएं',
          'समूह की गतिशीलता'
        ]
      },
      family: {
        label: 'पारिवारिक चिंताएं',
        icon: 'Home',
        color: 'bg-purple-100 border-purple-300',
        contexts: [
          'पारिवारिक अपेक्षाएं',
          'आर्थिक दबाव',
          'घर की जिम्मेदारियां',
          'पारिवारिक संघर्ष',
          'घर से दूरी',
          'सांस्कृतिक समायोजन'
        ]
      },
      personal: {
        label: 'व्यक्तिगत कल्याण',
        icon: 'Heart',
        color: 'bg-pink-100 border-pink-300',
        contexts: [
          'नींद की समस्याएं',
          'स्वास्थ्य संबंधी चिंताएं',
          'आत्मविश्वास',
          'पहचान के प्रश्न',
          'भविष्य की अनिश्चितता',
          'व्यक्तिगत लक्ष्य'
        ]
      },
      campus: {
        label: 'कैंपस जीवन',
        icon: 'Building',
        color: 'bg-orange-100 border-orange-300',
        contexts: [
          'हॉस्टल की समस्याएं',
          'खाने की चिंताएं',
          'परिवहन',
          'कैंपस सुविधाएं',
          'पाठ्येतर गतिविधियों का तनाव',
          'फैकल्टी के साथ बातचीत'
        ]
      }
    }
  };

  const currentCategories = contextCategories?.[language] || contextCategories?.en;

  const handleContextToggle = (context) => {
    setSelectedContexts(prev => {
      const isSelected = prev?.includes(context);
      const updated = isSelected 
        ? prev?.filter(c => c !== context)
        : [...prev, context];
      
      onContextSelect(updated);
      return updated;
    });
  };

  const handleCustomContextAdd = () => {
    if (customContext?.trim()) {
      const updated = [...selectedContexts, customContext?.trim()];
      setSelectedContexts(updated);
      onContextSelect(updated);
      setCustomContext('');
      setShowCustomInput(false);
    }
  };

  const getMoodBasedPrompt = () => {
    if (!selectedMood) return '';
    
    const prompts = {
      en: {
        excellent: "That\'s wonderful! What\'s contributing to your positive mood today?",
        good: "Great to hear! What aspects of your day are going well?",
        okay: "What factors are influencing your current state of mind?",
        low: "We understand this can be tough. What\'s weighing on your mind?",
        stressed: "Stress is common among students. What\'s causing you the most pressure?",
        exhausted: "Feeling drained is challenging. What\'s been demanding your energy?"
      },
      hi: {
        excellent: "यह बहुत अच्छी बात है! आज आपके सकारात्मक मूड में क्या योगदान दे रहा है?",
        good: "सुनकर अच्छा लगा! आपके दिन के कौन से पहलू अच्छे चल रहे हैं?",
        okay: "कौन से कारक आपकी वर्तमान मानसिक स्थिति को प्रभावित कर रहे हैं?",
        low: "हम समझते हैं कि यह कठिन हो सकता है। आपके मन पर क्या बोझ है?",
        stressed: "छात्रों में तनाव आम बात है। आप पर सबसे ज्यादा दबाव किस बात का है?",
        exhausted: "थकान महसूस करना चुनौतीपूर्ण है। आपकी ऊर्जा की मांग क्या कर रही है?"
      }
    };

    return prompts?.[language]?.[selectedMood?.id] || prompts?.en?.[selectedMood?.id] || '';
  };

  return (
    <div className="bg-card rounded-lg p-6 shadow-gentle border border-border">
      <div className="mb-6">
        <h3 className="font-heading font-medium text-lg text-foreground mb-2">
          {language === 'hi' ? 'अधिक संदर्भ साझा करें' : 'Share More Context'}
        </h3>
        {selectedMood && (
          <p className="font-body text-text-secondary mb-4">
            {getMoodBasedPrompt()}
          </p>
        )}
        <p className="font-caption text-sm text-text-secondary">
          {language === 'hi' ?'यह जानकारी हमें आपके लिए बेहतर सुझाव देने में मदद करती है (वैकल्पिक)' :'This helps us provide better recommendations for you (Optional)'
          }
        </p>
      </div>
      <div className="space-y-6">
        {Object.entries(currentCategories)?.map(([key, category]) => (
          <div key={key} className="space-y-3">
            <div className="flex items-center space-x-2">
              <Icon name={category?.icon} size={18} color="var(--color-primary)" />
              <h4 className="font-body font-medium text-foreground">
                {category?.label}
              </h4>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {category?.contexts?.map((context) => (
                <button
                  key={context}
                  onClick={() => handleContextToggle(context)}
                  className={`p-3 rounded-lg border text-left transition-all duration-200 hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${
                    selectedContexts?.includes(context)
                      ? `${category?.color} border-primary shadow-gentle`
                      : 'bg-muted/30 border-border hover:bg-muted/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-body text-sm text-foreground">
                      {context}
                    </span>
                    {selectedContexts?.includes(context) && (
                      <Icon name="Check" size={14} color="var(--color-primary)" strokeWidth={2.5} />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      {/* Custom Context Input */}
      <div className="mt-6 pt-6 border-t border-border">
        {!showCustomInput ? (
          <Button
            variant="outline"
            onClick={() => setShowCustomInput(true)}
            iconName="Plus"
            iconPosition="left"
            className="w-full"
          >
            {language === 'hi' ? 'कुछ और जोड़ें' : 'Add Something Else'}
          </Button>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Icon name="MessageSquare" size={18} color="var(--color-accent)" />
              <h4 className="font-body font-medium text-foreground">
                {language === 'hi' ? 'अपने शब्दों में' : 'In Your Own Words'}
              </h4>
            </div>
            
            <div className="flex space-x-2">
              <input
                type="text"
                value={customContext}
                onChange={(e) => setCustomContext(e?.target?.value)}
                placeholder={language === 'hi' ?'आपके मन में और क्या है...' :'What else is on your mind...'
                }
                className="flex-1 px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-input text-foreground"
                onKeyPress={(e) => e?.key === 'Enter' && handleCustomContextAdd()}
              />
              <Button
                variant="default"
                onClick={handleCustomContextAdd}
                disabled={!customContext?.trim()}
                iconName="Plus"
              >
                {language === 'hi' ? 'जोड़ें' : 'Add'}
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setShowCustomInput(false);
                  setCustomContext('');
                }}
                iconName="X"
              />
            </div>
          </div>
        )}
      </div>
      {/* Selected Contexts Summary */}
      {selectedContexts?.length > 0 && (
        <div className="mt-6 pt-6 border-t border-border">
          <h4 className="font-body font-medium text-foreground mb-3">
            {language === 'hi' ? 'चुने गए संदर्भ:' : 'Selected contexts:'}
          </h4>
          <div className="flex flex-wrap gap-2">
            {selectedContexts?.map((context, index) => (
              <div
                key={index}
                className="flex items-center space-x-2 bg-primary/10 text-primary px-3 py-1 rounded-full border border-primary/20"
              >
                <span className="font-caption text-sm">{context}</span>
                <button
                  onClick={() => handleContextToggle(context)}
                  className="hover:bg-primary/20 rounded-full p-0.5 transition-colors duration-200"
                >
                  <Icon name="X" size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ContextualPrompts;
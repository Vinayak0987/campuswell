import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const PHQAssessment = ({ isExpanded, onToggle, onComplete, language = 'en' }) => {
  const [responses, setResponses] = useState({});
  const [currentQuestion, setCurrentQuestion] = useState(0);

  const questions = {
    en: [
      {
        id: 'phq2_1',
        text: 'Over the last 2 weeks, how often have you been bothered by little interest or pleasure in doing things?',
        category: 'PHQ-2'
      },
      {
        id: 'phq2_2', 
        text: 'Over the last 2 weeks, how often have you been bothered by feeling down, depressed, or hopeless?',
        category: 'PHQ-2'
      },
      {
        id: 'gad2_1',
        text: 'Over the last 2 weeks, how often have you been bothered by feeling nervous, anxious, or on edge?',
        category: 'GAD-2'
      },
      {
        id: 'gad2_2',
        text: 'Over the last 2 weeks, how often have you been bothered by not being able to stop or control worrying?',
        category: 'GAD-2'
      }
    ],
    hi: [
      {
        id: 'phq2_1',
        text: 'पिछले 2 हफ्तों में, आप कितनी बार काम में रुचि या खुशी की कमी से परेशान हुए हैं?',
        category: 'PHQ-2'
      },
      {
        id: 'phq2_2',
        text: 'पिछले 2 हफ्तों में, आप कितनी बार उदास, निराश या हताश महसूस करने से परेशान हुए हैं?',
        category: 'PHQ-2'
      },
      {
        id: 'gad2_1',
        text: 'पिछले 2 हफ्तों में, आप कितनी बार घबराहट, चिंता या बेचैनी से परेशान हुए हैं?',
        category: 'GAD-2'
      },
      {
        id: 'gad2_2',
        text: 'पिछले 2 हफ्तों में, आप कितनी बार चिंता को रोकने या नियंत्रित करने में असमर्थता से परेशान हुए हैं?',
        category: 'GAD-2'
      }
    ]
  };

  const responseOptions = {
    en: [
      { value: 0, label: 'Not at all', description: 'Never experienced this' },
      { value: 1, label: 'Several days', description: 'A few times during the period' },
      { value: 2, label: 'More than half the days', description: 'Most of the time' },
      { value: 3, label: 'Nearly every day', description: 'Almost constantly' }
    ],
    hi: [
      { value: 0, label: 'बिल्कुल नहीं', description: 'कभी अनुभव नहीं किया' },
      { value: 1, label: 'कुछ दिन', description: 'इस अवधि में कुछ बार' },
      { value: 2, label: 'आधे से अधिक दिन', description: 'अधिकतर समय' },
      { value: 3, label: 'लगभग हर दिन', description: 'लगभग लगातार' }
    ]
  };

  const currentQuestions = questions?.[language] || questions?.en;
  const currentOptions = responseOptions?.[language] || responseOptions?.en;

  const handleResponse = (questionId, value) => {
    setResponses(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  const handleNext = () => {
    if (currentQuestion < currentQuestions?.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const handleComplete = () => {
    const phqScore = (responses?.['phq2_1'] || 0) + (responses?.['phq2_2'] || 0);
    const gadScore = (responses?.['gad2_1'] || 0) + (responses?.['gad2_2'] || 0);
    
    onComplete({
      phqScore,
      gadScore,
      responses,
      completedAt: new Date()?.toISOString(),
      riskLevel: getRiskLevel(phqScore, gadScore)
    });
  };

  const getRiskLevel = (phqScore, gadScore) => {
    const totalScore = phqScore + gadScore;
    if (totalScore >= 6) return 'high';
    if (totalScore >= 3) return 'moderate';
    return 'low';
  };

  const getProgressPercentage = () => {
    const answeredQuestions = Object.keys(responses)?.length;
    return (answeredQuestions / currentQuestions?.length) * 100;
  };

  if (!isExpanded) {
    return (
      <div className="bg-card rounded-lg p-6 shadow-gentle border border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center">
              <Icon name="ClipboardList" size={20} color="var(--color-secondary)" />
            </div>
            <div>
              <h3 className="font-heading font-medium text-lg text-foreground">
                {language === 'hi' ? 'विस्तृत मूल्यांकन' : 'Detailed Assessment'}
              </h3>
              <p className="font-caption text-sm text-text-secondary">
                {language === 'hi' ?'PHQ-2 और GAD-2 प्रश्नावली (वैकल्पिक)' :'PHQ-2 and GAD-2 questionnaires (Optional)'
                }
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={onToggle}
            iconName="ChevronRight"
            iconPosition="right"
          >
            {language === 'hi' ? 'शुरू करें' : 'Start'}
          </Button>
        </div>
      </div>
    );
  }

  const currentQ = currentQuestions?.[currentQuestion];
  const isAnswered = responses?.[currentQ?.id] !== undefined;

  return (
    <div className="bg-card rounded-lg p-6 shadow-gentle border border-border">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center">
            <Icon name="ClipboardList" size={20} color="var(--color-secondary)" />
          </div>
          <div>
            <h3 className="font-heading font-medium text-lg text-foreground">
              {language === 'hi' ? 'विस्तृत मूल्यांकन' : 'Detailed Assessment'}
            </h3>
            <p className="font-caption text-sm text-text-secondary">
              {currentQ?.category} • {language === 'hi' ? 'प्रश्न' : 'Question'} {currentQuestion + 1} {language === 'hi' ? 'का' : 'of'} {currentQuestions?.length}
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggle}
          iconName="X"
        >
          {language === 'hi' ? 'बंद करें' : 'Close'}
        </Button>
      </div>
      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="font-caption text-sm text-text-secondary">
            {language === 'hi' ? 'प्रगति' : 'Progress'}
          </span>
          <span className="font-caption text-sm text-text-secondary">
            {Math.round(getProgressPercentage())}%
          </span>
        </div>
        <div className="w-full bg-muted rounded-full h-2">
          <div 
            className="bg-secondary h-2 rounded-full transition-all duration-300"
            style={{ width: `${getProgressPercentage()}%` }}
          />
        </div>
      </div>
      {/* Question */}
      <div className="mb-8">
        <h4 className="font-body font-medium text-lg text-foreground mb-4 leading-relaxed">
          {currentQ?.text}
        </h4>

        <div className="space-y-3">
          {currentOptions?.map((option) => (
            <button
              key={option?.value}
              onClick={() => handleResponse(currentQ?.id, option?.value)}
              className={`w-full p-4 rounded-lg border-2 text-left transition-all duration-200 hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-secondary focus:ring-offset-2 ${
                responses?.[currentQ?.id] === option?.value
                  ? 'border-secondary bg-secondary/10 shadow-gentle'
                  : 'border-border bg-muted/30 hover:border-secondary/50 hover:bg-secondary/5'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="font-body font-medium text-foreground mb-1">
                    {option?.label}
                  </div>
                  <div className="font-caption text-sm text-text-secondary">
                    {option?.description}
                  </div>
                </div>
                {responses?.[currentQ?.id] === option?.value && (
                  <div className="w-6 h-6 bg-secondary rounded-full flex items-center justify-center ml-3">
                    <Icon name="Check" size={14} color="white" strokeWidth={2.5} />
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>
      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={currentQuestion === 0}
          iconName="ChevronLeft"
          iconPosition="left"
        >
          {language === 'hi' ? 'पिछला' : 'Previous'}
        </Button>

        <div className="flex items-center space-x-2">
          {currentQuestions?.map((_, index) => (
            <div
              key={index}
              className={`w-2 h-2 rounded-full transition-all duration-200 ${
                index === currentQuestion
                  ? 'bg-secondary w-6'
                  : responses?.[currentQuestions?.[index]?.id] !== undefined
                  ? 'bg-success' :'bg-muted'
              }`}
            />
          ))}
        </div>

        <Button
          variant="default"
          onClick={handleNext}
          disabled={!isAnswered}
          iconName={currentQuestion === currentQuestions?.length - 1 ? "Check" : "ChevronRight"}
          iconPosition="right"
        >
          {currentQuestion === currentQuestions?.length - 1 
            ? (language === 'hi' ? 'पूरा करें' : 'Complete')
            : (language === 'hi' ? 'अगला' : 'Next')
          }
        </Button>
      </div>
    </div>
  );
};

export default PHQAssessment;
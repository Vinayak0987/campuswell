import React from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const RecommendationCard = ({ assessmentResults, selectedContexts, language = 'en' }) => {
  const getRecommendations = () => {
    const { phqScore = 0, gadScore = 0, riskLevel = 'low' } = assessmentResults || {};
    const hasStressContext = selectedContexts?.some(context => 
      context?.toLowerCase()?.includes('exam') || 
      context?.toLowerCase()?.includes('stress') ||
      context?.toLowerCase()?.includes('pressure') ||
      context?.toLowerCase()?.includes('परीक्षा') ||
      context?.toLowerCase()?.includes('तनाव') ||
      context?.toLowerCase()?.includes('दबाव')
    );

    const recommendations = {
      en: {
        immediate: [],
        resources: [],
        support: []
      },
      hi: {
        immediate: [],
        resources: [],
        support: []
      }
    };

    // High risk recommendations
    if (riskLevel === 'high' || phqScore >= 3 || gadScore >= 3) {
      recommendations?.en?.immediate?.push({
        title: 'Consider Professional Support',
        description: 'Your responses suggest you might benefit from talking to a counselor',
        action: 'Book Appointment',
        link: '/appointment-booking',
        icon: 'UserCheck',
        priority: 'high'
      });
      
      recommendations?.hi?.immediate?.push({
        title: 'पेशेवर सहायता पर विचार करें',
        description: 'आपके उत्तर बताते हैं कि आपको किसी काउंसलर से बात करने से फायदा हो सकता है',
        action: 'अपॉइंटमेंट बुक करें',
        link: '/appointment-booking',
        icon: 'UserCheck',
        priority: 'high'
      });

      recommendations?.en?.immediate?.push({
        title: 'Crisis Support Available',
        description: '24/7 support is available if you need immediate help',
        action: 'Get Help Now',
        link: '/crisis-support-center',
        icon: 'Phone',
        priority: 'critical'
      });

      recommendations?.hi?.immediate?.push({
        title: 'संकट सहायता उपलब्ध',
        description: 'यदि आपको तत्काल सहायता की आवश्यकता है तो 24/7 सहायता उपलब्ध है',
        action: 'अभी सहायता पाएं',
        link: '/crisis-support-center',
        icon: 'Phone',
        priority: 'critical'
      });
    }

    // Stress-related recommendations
    if (hasStressContext || riskLevel === 'moderate') {
      recommendations?.en?.resources?.push({
        title: 'Stress Management Techniques',
        description: 'Learn breathing exercises and relaxation methods',
        action: 'Explore Resources',
        link: '/self-help-library',
        icon: 'Wind',
        category: 'stress'
      });

      recommendations?.hi?.resources?.push({
        title: 'तनाव प्रबंधन तकनीकें',
        description: 'सांस लेने के व्यायाम और विश्राम के तरीके सीखें',
        action: 'संसाधन देखें',
        link: '/self-help-library',
        icon: 'Wind',
        category: 'stress'
      });
    }

    // Academic stress recommendations
    if (selectedContexts?.some(c => c?.toLowerCase()?.includes('exam') || c?.includes('परीक्षा'))) {
      recommendations?.en?.resources?.push({
        title: 'Exam Preparation Support',
        description: 'Study techniques and exam anxiety management',
        action: 'View Study Tips',
        link: '/self-help-library',
        icon: 'BookOpen',
        category: 'academic'
      });

      recommendations?.hi?.resources?.push({
        title: 'परीक्षा तैयारी सहायता',
        description: 'अध्ययन तकनीक और परीक्षा चिंता प्रबंधन',
        action: 'अध्ययन सुझाव देखें',
        link: '/self-help-library',
        icon: 'BookOpen',
        category: 'academic'
      });
    }

    // Social support recommendations
    if (selectedContexts?.some(c => c?.toLowerCase()?.includes('social') || c?.includes('सामाजिक'))) {
      recommendations?.en?.support?.push({
        title: 'Peer Support Community',
        description: 'Connect with other students facing similar challenges',
        action: 'Join Community',
        link: '/peer-support-forums',
        icon: 'Users',
        category: 'social'
      });

      recommendations?.hi?.support?.push({
        title: 'साथी सहायता समुदाय',
        description: 'समान चुनौतियों का सामना करने वाले अन्य छात्रों से जुड़ें',
        action: 'समुदाय में शामिल हों',
        link: '/peer-support-forums',
        icon: 'Users',
        category: 'social'
      });
    }

    // General wellness recommendations
    recommendations?.en?.resources?.push({
      title: 'Daily Wellness Practices',
      description: 'Simple habits to improve your mental wellbeing',
      action: 'Learn More',
      link: '/self-help-library',
      icon: 'Heart',
      category: 'wellness'
    });

    recommendations?.hi?.resources?.push({
      title: 'दैनिक कल्याण अभ्यास',
      description: 'आपकी मानसिक भलाई में सुधार के लिए सरल आदतें',
      action: 'और जानें',
      link: '/self-help-library',
      icon: 'Heart',
      category: 'wellness'
    });

    return recommendations?.[language] || recommendations?.en;
  };

  const recommendations = getRecommendations();
  const hasRecommendations = recommendations?.immediate?.length > 0 || 
                            recommendations?.resources?.length > 0 || 
                            recommendations?.support?.length > 0;

  if (!hasRecommendations) return null;

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'critical': return 'bg-error/10 border-error/30';
      case 'high': return 'bg-warning/10 border-warning/30';
      default: return 'bg-primary/10 border-primary/30';
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'critical': return { name: 'AlertTriangle', color: 'var(--color-error)' };
      case 'high': return { name: 'AlertCircle', color: 'var(--color-warning)' };
      default: return { name: 'Lightbulb', color: 'var(--color-primary)' };
    }
  };

  return (
    <div className="bg-card rounded-lg p-6 shadow-gentle border border-border">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
          <Icon name="Compass" size={20} color="var(--color-primary)" />
        </div>
        <div>
          <h3 className="font-heading font-medium text-lg text-foreground">
            {language === 'hi' ? 'व्यक्तिगत सुझाव' : 'Personalized Recommendations'}
          </h3>
          <p className="font-caption text-sm text-text-secondary">
            {language === 'hi' ? 'आपकी प्रतिक्रियाओं के आधार पर' : 'Based on your responses'}
          </p>
        </div>
      </div>
      <div className="space-y-6">
        {/* Immediate Actions */}
        {recommendations?.immediate?.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-body font-medium text-foreground flex items-center space-x-2">
              <Icon name="Zap" size={16} color="var(--color-accent)" />
              <span>{language === 'hi' ? 'तत्काल कार्य' : 'Immediate Actions'}</span>
            </h4>
            
            {recommendations?.immediate?.map((rec, index) => {
              const priorityIcon = getPriorityIcon(rec?.priority);
              return (
                <div
                  key={index}
                  className={`p-4 rounded-lg border ${getPriorityColor(rec?.priority)}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3 flex-1">
                      <Icon name={priorityIcon?.name} size={20} color={priorityIcon?.color} className="mt-0.5" />
                      <div className="flex-1">
                        <h5 className="font-body font-medium text-foreground mb-1">
                          {rec?.title}
                        </h5>
                        <p className="font-caption text-sm text-text-secondary mb-3">
                          {rec?.description}
                        </p>
                        <Link to={rec?.link}>
                          <Button
                            variant={rec?.priority === 'critical' ? 'destructive' : 'default'}
                            size="sm"
                            iconName={rec?.icon}
                            iconPosition="left"
                          >
                            {rec?.action}
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Resources */}
        {recommendations?.resources?.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-body font-medium text-foreground flex items-center space-x-2">
              <Icon name="BookOpen" size={16} color="var(--color-secondary)" />
              <span>{language === 'hi' ? 'सहायक संसाधन' : 'Helpful Resources'}</span>
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {recommendations?.resources?.map((rec, index) => (
                <div
                  key={index}
                  className="p-4 rounded-lg border border-border bg-muted/30 hover:bg-muted/50 transition-colors duration-200"
                >
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-secondary/10 rounded-lg flex items-center justify-center">
                      <Icon name={rec?.icon} size={16} color="var(--color-secondary)" />
                    </div>
                    <div className="flex-1">
                      <h5 className="font-body font-medium text-foreground mb-1">
                        {rec?.title}
                      </h5>
                      <p className="font-caption text-sm text-text-secondary mb-3">
                        {rec?.description}
                      </p>
                      <Link to={rec?.link}>
                        <Button variant="outline" size="sm">
                          {rec?.action}
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Support Options */}
        {recommendations?.support?.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-body font-medium text-foreground flex items-center space-x-2">
              <Icon name="Users" size={16} color="var(--color-accent)" />
              <span>{language === 'hi' ? 'सहायता विकल्प' : 'Support Options'}</span>
            </h4>
            
            {recommendations?.support?.map((rec, index) => (
              <div
                key={index}
                className="p-4 rounded-lg border border-accent/20 bg-accent/5 hover:bg-accent/10 transition-colors duration-200"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3 flex-1">
                    <div className="w-8 h-8 bg-accent/20 rounded-lg flex items-center justify-center">
                      <Icon name={rec?.icon} size={16} color="var(--color-accent)" />
                    </div>
                    <div className="flex-1">
                      <h5 className="font-body font-medium text-foreground mb-1">
                        {rec?.title}
                      </h5>
                      <p className="font-caption text-sm text-text-secondary">
                        {rec?.description}
                      </p>
                    </div>
                  </div>
                  <Link to={rec?.link}>
                    <Button variant="outline" size="sm">
                      {rec?.action}
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {/* Follow-up Reminder */}
      <div className="mt-6 pt-6 border-t border-border">
        <div className="bg-primary/5 rounded-lg p-4 border border-primary/20">
          <div className="flex items-start space-x-3">
            <Icon name="Calendar" size={16} color="var(--color-primary)" className="mt-0.5" />
            <div>
              <p className="font-body text-sm text-foreground mb-1">
                {language === 'hi' ? 'नियमित चेक-इन' : 'Regular Check-ins'}
              </p>
              <p className="font-caption text-xs text-text-secondary">
                {language === 'hi' ?'अपनी प्रगति को ट्रैक करने के लिए नियमित रूप से अपने मूड की जांच करना याद रखें।' :'Remember to check in with your mood regularly to track your progress.'
                }
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecommendationCard;
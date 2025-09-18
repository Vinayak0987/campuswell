import React from 'react';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';

const SafetyGuidelines = ({ currentLanguage, onAccept, onDecline }) => {
  return (
    <div className="bg-card rounded-xl border border-border p-6">
      <div className="text-center mb-6">
        <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center mx-auto mb-4">
          <Icon name="Shield" size={24} color="var(--color-accent)" />
        </div>
        <h2 className="font-heading font-semibold text-xl text-foreground mb-2">
          {currentLanguage === 'hi' ? 'सुरक्षा दिशानिर्देश' : 'Safety Guidelines'}
        </h2>
      </div>
      
      <div className="space-y-4 mb-6">
        <div className="flex items-start space-x-3">
          <Icon name="Check" size={20} className="text-green-500 mt-0.5" />
          <p className="text-foreground">
            {currentLanguage === 'hi' 
              ? 'सभी चैट पूरी तरह से गुमनाम हैं' 
              : 'All chats are completely anonymous'
            }
          </p>
        </div>
        <div className="flex items-start space-x-3">
          <Icon name="Check" size={20} className="text-green-500 mt-0.5" />
          <p className="text-foreground">
            {currentLanguage === 'hi' 
              ? 'दूसरों के साथ सम्मान और दया से व्यवहार करें' 
              : 'Treat others with respect and kindness'
            }
          </p>
        </div>
        <div className="flex items-start space-x-3">
          <Icon name="Check" size={20} className="text-green-500 mt-0.5" />
          <p className="text-foreground">
            {currentLanguage === 'hi' 
              ? 'व्यक्तिगत जानकारी साझा न करें' 
              : 'Do not share personal information'
            }
          </p>
        </div>
      </div>
      
      <div className="flex space-x-3">
        <Button onClick={onAccept} className="flex-1">
          {currentLanguage === 'hi' ? 'स्वीकार करें' : 'Accept'}
        </Button>
        <Button variant="outline" onClick={onDecline} className="flex-1">
          {currentLanguage === 'hi' ? 'अस्वीकार करें' : 'Decline'}
        </Button>
      </div>
    </div>
  );
};

export default SafetyGuidelines;
import React from 'react';
import Icon from '../../../components/AppIcon';

const SupportOptions = ({ currentLanguage, supportLevel, onSupportLevelChange }) => {
  const supportLevels = [
    { id: 'low', name: currentLanguage === 'hi' ? 'हल्का' : 'Low', color: 'bg-green-500' },
    { id: 'medium', name: currentLanguage === 'hi' ? 'मध्यम' : 'Medium', color: 'bg-yellow-500' },
    { id: 'high', name: currentLanguage === 'hi' ? 'उच्च' : 'High', color: 'bg-red-500' },
  ];

  return (
    <div className="bg-card rounded-xl border border-border p-4">
      <h3 className="font-heading font-medium text-foreground mb-3">
        {currentLanguage === 'hi' ? 'सहायता स्तर' : 'Support Level'}
      </h3>
      <div className="flex space-x-2">
        {supportLevels.map((level) => (
          <button
            key={level.id}
            onClick={() => onSupportLevelChange(level.id)}
            className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              supportLevel === level.id
                ? `${level.color} text-white`
                : 'bg-muted text-foreground hover:bg-accent/10'
            }`}
          >
            {level.name}
          </button>
        ))}
      </div>
    </div>
  );
};

export default SupportOptions;
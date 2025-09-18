import React from 'react';
import Icon from '../../../components/AppIcon';

const CategoryTabs = ({ categories, activeCategory, onCategoryChange, resourceCounts }) => {
  const getCategoryIcon = (category) => {
    const iconMap = {
      'all': 'Grid3X3',
      'mindfulness': 'Brain',
      'stress-relief': 'Heart',
      'sleep': 'Moon',
      'anxiety': 'Shield',
      'depression': 'Sun',
      'relationships': 'Users',
      'academic': 'BookOpen',
      'career': 'Briefcase',
      'self-care': 'Sparkles'
    };
    return iconMap?.[category] || 'Circle';
  };

  return (
    <div className="mb-6">
      {/* Desktop Tabs */}
      <div className="hidden lg:flex items-center space-x-1 bg-muted/50 rounded-lg p-1">
        {categories?.map((category) => (
          <button
            key={category?.id}
            onClick={() => onCategoryChange(category?.id)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md font-body font-medium text-sm transition-all duration-200 ${
              activeCategory === category?.id
                ? 'bg-primary text-white shadow-gentle'
                : 'text-text-secondary hover:text-foreground hover:bg-white/50'
            }`}
          >
            <Icon 
              name={getCategoryIcon(category?.id)} 
              size={16} 
              color={activeCategory === category?.id ? 'white' : 'currentColor'} 
            />
            <span>{category?.label}</span>
            {resourceCounts?.[category?.id] && (
              <span className={`px-2 py-0.5 rounded-full text-xs font-caption ${
                activeCategory === category?.id
                  ? 'bg-white/20 text-white' :'bg-primary/10 text-primary'
              }`}>
                {resourceCounts?.[category?.id]}
              </span>
            )}
          </button>
        ))}
      </div>
      {/* Mobile Horizontal Scroll */}
      <div className="lg:hidden">
        <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-hide">
          {categories?.map((category) => (
            <button
              key={category?.id}
              onClick={() => onCategoryChange(category?.id)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-full font-body font-medium text-sm whitespace-nowrap transition-all duration-200 ${
                activeCategory === category?.id
                  ? 'bg-primary text-white shadow-gentle'
                  : 'bg-muted text-text-secondary hover:text-foreground hover:bg-muted/80'
              }`}
            >
              <Icon 
                name={getCategoryIcon(category?.id)} 
                size={16} 
                color={activeCategory === category?.id ? 'white' : 'currentColor'} 
              />
              <span>{category?.label}</span>
              {resourceCounts?.[category?.id] && (
                <span className={`px-2 py-0.5 rounded-full text-xs font-caption ${
                  activeCategory === category?.id
                    ? 'bg-white/20 text-white' :'bg-primary/10 text-primary'
                }`}>
                  {resourceCounts?.[category?.id]}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategoryTabs;
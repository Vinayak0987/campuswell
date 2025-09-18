import React from 'react';

import Icon from '../../../components/AppIcon';

const ForumCategoryCard = ({ category, onClick, isLoading = false }) => {
  const getLanguageColor = (language) => {
    const colors = {
      'Hindi': 'bg-orange-100 text-orange-700',
      'English': 'bg-blue-100 text-blue-700',
      'Tamil': 'bg-green-100 text-green-700',
      'Telugu': 'bg-purple-100 text-purple-700',
      'Bengali': 'bg-pink-100 text-pink-700',
      'Marathi': 'bg-indigo-100 text-indigo-700',
      'Gujarati': 'bg-yellow-100 text-yellow-700',
      'Kannada': 'bg-red-100 text-red-700'
    };
    return colors?.[language] || 'bg-gray-100 text-gray-700';
  };

  const getActivityLevel = (count) => {
    if (count >= 50) return { color: 'text-success', label: 'Very Active' };
    if (count >= 20) return { color: 'text-primary', label: 'Active' };
    if (count >= 5) return { color: 'text-warning', label: 'Moderate' };
    return { color: 'text-text-secondary', label: 'New' };
  };

  const activity = getActivityLevel(category?.activeDiscussions);

  return (
    <div 
      onClick={() => !isLoading && onClick(category)}
      className={`bg-card border border-border rounded-lg p-6 hover:shadow-gentle-md hover:border-primary/20 transition-all duration-200 cursor-pointer group ${
        isLoading ? 'opacity-70 cursor-wait' : ''
      }`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${category?.color}`}>
            <Icon name={category?.icon} size={24} color="white" />
          </div>
          <div>
            <h3 className="font-heading font-semibold text-lg text-foreground group-hover:text-primary transition-colors">
              {category?.name}
            </h3>
            <p className="font-caption text-sm text-text-secondary">
              {category?.region}
            </p>
          </div>
        </div>
        <div className="flex flex-col items-end space-y-2">
          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-caption ${getLanguageColor(category?.language)}`}>
            {category?.language}
          </span>
          <div className="flex items-center space-x-1">
            <div className={`w-2 h-2 rounded-full ${activity?.color === 'text-success' ? 'bg-success' : activity?.color === 'text-primary' ? 'bg-primary' : activity?.color === 'text-warning' ? 'bg-warning' : 'bg-gray-400'}`} />
            <span className={`font-caption text-xs ${activity?.color}`}>
              {activity?.label}
            </span>
          </div>
        </div>
      </div>
      <p className="font-body text-sm text-text-secondary mb-3 line-clamp-2">
        {category?.description}
      </p>
      
      {/* Anonymous Chat Indicator */}
      {category?.chatType === 'forum' && (
        <div className="bg-accent/10 rounded-lg p-3 mb-4">
          <div className="flex items-center space-x-2">
            <Icon name="MessageCircle" size={16} color="var(--color-accent)" />
            <span className="font-caption text-sm text-accent font-medium">
              Anonymous Chat Room
            </span>
          </div>
          <p className="font-caption text-xs text-text-secondary mt-1">
            Join anonymous discussion with fellow students
          </p>
        </div>
      )}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1">
            <Icon name="MessageSquare" size={16} color="var(--color-text-secondary)" />
            <span className="font-caption text-sm text-text-secondary">
              {category?.activeDiscussions} discussions
            </span>
          </div>
          <div className="flex items-center space-x-1">
            <Icon name="Users" size={16} color="var(--color-text-secondary)" />
            <span className="font-caption text-sm text-text-secondary">
              {category?.members} members
            </span>
          </div>
        </div>
        
        {category?.hasPeerSupporter && (
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-success rounded-full" />
            <span className="font-caption text-xs text-success">
              Peer Supporter Online
            </span>
          </div>
        )}
      </div>
      {category?.lastActivity && (
        <div className="mt-4 pt-4 border-t border-border">
          <div className="flex items-center justify-between">
            <span className="font-caption text-xs text-text-secondary">
              Last activity: {category?.lastActivity}
            </span>
            {isLoading ? (
              <div className="flex items-center space-x-2">
                <div className="animate-spin w-4 h-4 border-2 border-primary border-t-transparent rounded-full" />
                <span className="font-caption text-xs text-primary">Joining...</span>
              </div>
            ) : (
              <Icon name="ChevronRight" size={16} color="var(--color-text-secondary)" className="group-hover:text-primary transition-colors" />
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ForumCategoryCard;
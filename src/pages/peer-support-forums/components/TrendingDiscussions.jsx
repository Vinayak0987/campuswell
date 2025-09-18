import React from 'react';
import Icon from '../../../components/AppIcon';

const TrendingDiscussions = ({ discussions, onDiscussionClick }) => {
  const getMoodColor = (mood) => {
    const colors = {
      'anxious': 'bg-warning/10 text-warning border-warning/20',
      'stressed': 'bg-error/10 text-error border-error/20',
      'confused': 'bg-accent/10 text-accent border-accent/20',
      'hopeful': 'bg-success/10 text-success border-success/20',
      'overwhelmed': 'bg-destructive/10 text-destructive border-destructive/20',
      'lonely': 'bg-secondary/10 text-secondary border-secondary/20'
    };
    return colors?.[mood] || 'bg-muted text-text-secondary border-border';
  };

  const getTimeAgo = (timestamp) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInHours = Math.floor((now - time) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    return `${Math.floor(diffInHours / 24)}d ago`;
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <Icon name="TrendingUp" size={20} color="var(--color-primary)" />
          <h3 className="font-heading font-semibold text-lg text-foreground">
            Trending Discussions
          </h3>
        </div>
        <span className="font-caption text-xs text-text-secondary">
          Updated 5 min ago
        </span>
      </div>
      <div className="space-y-4">
        {discussions?.map((discussion) => (
          <div
            key={discussion?.id}
            onClick={() => onDiscussionClick(discussion)}
            className="p-4 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors duration-200 cursor-pointer group"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <h4 className="font-body font-medium text-foreground group-hover:text-primary transition-colors line-clamp-2 mb-2">
                  {discussion?.title}
                </h4>
                <div className="flex items-center space-x-3">
                  <span className="font-caption text-xs text-text-secondary">
                    {discussion?.category}
                  </span>
                  <span className="font-caption text-xs text-text-secondary">
                    {getTimeAgo(discussion?.timestamp)}
                  </span>
                </div>
              </div>
              <div className="ml-4">
                <Icon name="ChevronRight" size={16} color="var(--color-text-secondary)" className="group-hover:text-primary transition-colors" />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {discussion?.moodTag && (
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-caption border ${getMoodColor(discussion?.moodTag)}`}>
                    {discussion?.moodTag}
                  </span>
                )}
                {discussion?.hasTriggerWarning && (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-caption bg-warning/10 text-warning border border-warning/20">
                    <Icon name="AlertTriangle" size={12} className="mr-1" />
                    TW
                  </span>
                )}
              </div>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-1">
                  <Icon name="MessageCircle" size={14} color="var(--color-text-secondary)" />
                  <span className="font-caption text-xs text-text-secondary">
                    {discussion?.replies}
                  </span>
                </div>
                <div className="flex items-center space-x-1">
                  <Icon name="Heart" size={14} color="var(--color-text-secondary)" />
                  <span className="font-caption text-xs text-text-secondary">
                    {discussion?.support}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-6 pt-4 border-t border-border">
        <button className="w-full flex items-center justify-center space-x-2 py-2 text-primary hover:text-primary/80 transition-colors">
          <span className="font-body font-medium text-sm">View All Trending</span>
          <Icon name="ArrowRight" size={16} />
        </button>
      </div>
    </div>
  );
};

export default TrendingDiscussions;
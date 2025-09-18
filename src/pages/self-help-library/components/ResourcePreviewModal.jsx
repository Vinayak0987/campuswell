import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Image from '../../../components/AppImage';
import Button from '../../../components/ui/Button';

const ResourcePreviewModal = ({ resource, isOpen, onClose, onStart, onBookmark }) => {
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [currentTab, setCurrentTab] = useState('overview');

  useEffect(() => {
    if (resource) {
      setIsBookmarked(resource?.isBookmarked || false);
    }
  }, [resource]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen || !resource) return null;

  const handleBookmark = () => {
    setIsBookmarked(!isBookmarked);
    onBookmark?.(resource?.id, !isBookmarked);
  };

  const getContentTypeIcon = (type) => {
    const iconMap = {
      'article': 'FileText',
      'meditation': 'Brain',
      'breathing': 'Wind',
      'video': 'Play',
      'audio': 'Headphones',
      'exercise': 'Activity'
    };
    return iconMap?.[type] || 'FileText';
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: 'Info' },
    { id: 'content', label: 'Content', icon: 'List' },
    { id: 'reviews', label: 'Reviews', icon: 'Star' }
  ];

  return (
    <div className="fixed inset-0 z-1000 bg-black/50 backdrop-blur-sm">
      <div className="flex items-center justify-center min-h-screen p-4">
        <div className="bg-card rounded-lg shadow-gentle-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
          {/* Header */}
          <div className="relative">
            <div className="aspect-video lg:aspect-[2/1] overflow-hidden">
              <Image
                src={resource?.thumbnail}
                alt={resource?.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            </div>
            
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-10 h-10 bg-black/50 hover:bg-black/70 rounded-full flex items-center justify-center transition-colors duration-200"
            >
              <Icon name="X" size={20} color="white" />
            </button>

            {/* Content Info Overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <div className="flex items-center space-x-1 px-2 py-1 bg-primary/90 text-white rounded-full text-xs font-caption">
                      <Icon name={getContentTypeIcon(resource?.contentType)} size={12} color="white" />
                      <span className="capitalize">{resource?.contentType}</span>
                    </div>
                    <span className="px-2 py-1 bg-white/20 text-white rounded-full text-xs font-caption">
                      {resource?.language}
                    </span>
                  </div>
                  <h2 className="font-heading font-semibold text-xl lg:text-2xl text-white mb-2">
                    {resource?.title}
                  </h2>
                  <div className="flex items-center space-x-4 text-white/80 text-sm">
                    <div className="flex items-center space-x-1">
                      <Icon name="Clock" size={14} color="white" />
                      <span className="font-caption">{resource?.duration} min</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Icon name="Users" size={14} color="white" />
                      <span className="font-caption">{resource?.participants}+ helped</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Icon name="Star" size={14} color="white" />
                      <span className="font-caption">{resource?.rating}/5</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2 ml-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleBookmark}
                    className="w-10 h-10 bg-white/20 hover:bg-white/30 text-white"
                  >
                    <Icon 
                      name={isBookmarked ? "Bookmark" : "BookmarkPlus"} 
                      size={18} 
                      color={isBookmarked ? "var(--color-accent)" : "white"}
                    />
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="border-b border-border">
            <div className="flex">
              {tabs?.map((tab) => (
                <button
                  key={tab?.id}
                  onClick={() => setCurrentTab(tab?.id)}
                  className={`flex items-center space-x-2 px-6 py-4 font-body font-medium text-sm transition-colors duration-200 border-b-2 ${
                    currentTab === tab?.id
                      ? 'border-primary text-primary' :'border-transparent text-text-secondary hover:text-foreground'
                  }`}
                >
                  <Icon name={tab?.icon} size={16} />
                  <span>{tab?.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-6 max-h-96 overflow-y-auto">
            {currentTab === 'overview' && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-heading font-medium text-lg text-foreground mb-3">Description</h3>
                  <p className="font-body text-text-secondary leading-relaxed">
                    {resource?.fullDescription || resource?.description}
                  </p>
                </div>

                <div>
                  <h3 className="font-heading font-medium text-lg text-foreground mb-3">What You'll Learn</h3>
                  <ul className="space-y-2">
                    {resource?.learningOutcomes?.map((outcome, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <Icon name="Check" size={16} color="var(--color-success)" className="mt-0.5 flex-shrink-0" />
                        <span className="font-body text-text-secondary">{outcome}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="font-heading font-medium text-lg text-foreground mb-3">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {resource?.tags?.map((tag, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-caption"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {currentTab === 'content' && (
              <div className="space-y-4">
                <h3 className="font-heading font-medium text-lg text-foreground mb-3">Content Structure</h3>
                {resource?.contentStructure?.map((section, index) => (
                  <div key={index} className="border border-border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-body font-medium text-foreground">{section?.title}</h4>
                      <span className="font-caption text-sm text-text-secondary">{section?.duration} min</span>
                    </div>
                    <p className="font-body text-text-secondary text-sm">{section?.description}</p>
                  </div>
                ))}
              </div>
            )}

            {currentTab === 'reviews' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-heading font-medium text-lg text-foreground">User Reviews</h3>
                  <div className="flex items-center space-x-2">
                    <div className="flex items-center space-x-1">
                      {[1, 2, 3, 4, 5]?.map((star) => (
                        <Icon
                          key={star}
                          name="Star"
                          size={16}
                          color={star <= resource?.rating ? "var(--color-accent)" : "var(--color-muted)"}
                        />
                      ))}
                    </div>
                    <span className="font-caption text-sm text-text-secondary">
                      {resource?.rating}/5 ({resource?.reviewCount} reviews)
                    </span>
                  </div>
                </div>

                {resource?.reviews?.map((review, index) => (
                  <div key={index} className="border border-border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                          <span className="font-caption text-sm text-primary font-medium">
                            {review?.author?.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <span className="font-body font-medium text-foreground text-sm">{review?.author}</span>
                          <div className="flex items-center space-x-1">
                            {[1, 2, 3, 4, 5]?.map((star) => (
                              <Icon
                                key={star}
                                name="Star"
                                size={12}
                                color={star <= review?.rating ? "var(--color-accent)" : "var(--color-muted)"}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                      <span className="font-caption text-xs text-text-secondary">{review?.date}</span>
                    </div>
                    <p className="font-body text-text-secondary text-sm">{review?.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="border-t border-border p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                {resource?.isOfflineAvailable && (
                  <div className="flex items-center space-x-2 text-success text-sm">
                    <Icon name="Download" size={16} color="var(--color-success)" />
                    <span className="font-caption">Available offline</span>
                  </div>
                )}
                {resource?.progress !== undefined && (
                  <div className="flex items-center space-x-2 text-primary text-sm">
                    <Icon name="RotateCcw" size={16} color="var(--color-primary)" />
                    <span className="font-caption">{resource?.progress}% complete</span>
                  </div>
                )}
              </div>
              <div className="flex items-center space-x-3">
                <Button
                  variant="outline"
                  onClick={onClose}
                >
                  Close
                </Button>
                <Button
                  variant="default"
                  onClick={() => onStart(resource)}
                  iconName="Play"
                  iconPosition="left"
                >
                  {resource?.progress > 0 ? 'Continue' : 'Start Now'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResourcePreviewModal;
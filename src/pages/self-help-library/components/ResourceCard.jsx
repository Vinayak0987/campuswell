import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Image from '../../../components/AppImage';
import Button from '../../../components/ui/Button';

const ResourceCard = ({ resource, onBookmark, onPreview, onDownload }) => {
  const [isBookmarked, setIsBookmarked] = useState(resource?.isBookmarked || false);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleBookmark = () => {
    setIsBookmarked(!isBookmarked);
    onBookmark?.(resource?.id, !isBookmarked);
  };

  const handleDownload = async () => {
    setIsDownloading(true);
    await onDownload?.(resource?.id);
    setIsDownloading(false);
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

  const getContentTypeColor = (type) => {
    const colorMap = {
      'article': 'var(--color-primary)',
      'meditation': 'var(--color-accent)',
      'breathing': '#10B981',
      'video': '#EF4444',
      'audio': '#8B5CF6',
      'exercise': '#F59E0B'
    };
    return colorMap?.[type] || 'var(--color-primary)';
  };

  const getDurationDisplay = (duration) => {
    if (duration < 60) return `${duration}m`;
    const hours = Math.floor(duration / 60);
    const minutes = duration % 60;
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  };

  return (
    <div className="bg-card rounded-lg border border-border shadow-gentle hover:shadow-gentle-lg transition-all duration-200 overflow-hidden group">
      {/* Thumbnail */}
      <div className="relative aspect-video overflow-hidden">
        <Image
          src={resource?.thumbnail}
          alt={resource?.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        
        {/* Content Type Badge */}
        <div className="absolute top-3 left-3">
          <div 
            className="flex items-center space-x-1 px-2 py-1 rounded-full text-white text-xs font-caption font-medium"
            style={{ backgroundColor: getContentTypeColor(resource?.contentType) }}
          >
            <Icon 
              name={getContentTypeIcon(resource?.contentType)} 
              size={12} 
              color="white" 
            />
            <span className="capitalize">{resource?.contentType}</span>
          </div>
        </div>

        {/* Duration Badge */}
        <div className="absolute top-3 right-3">
          <div className="bg-black/70 text-white px-2 py-1 rounded-full text-xs font-caption font-medium">
            {getDurationDisplay(resource?.duration)}
          </div>
        </div>

        {/* Play Overlay for Video/Audio */}
        {(resource?.contentType === 'video' || resource?.contentType === 'audio') && (
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <button
              onClick={() => onPreview?.(resource)}
              className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center shadow-gentle-lg hover:bg-white transition-colors duration-200"
            >
              <Icon name="Play" size={24} color="var(--color-primary)" />
            </button>
          </div>
        )}
      </div>
      {/* Content */}
      <div className="p-4">
        {/* Title and Language */}
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-heading font-medium text-foreground text-sm line-clamp-2 flex-1">
            {resource?.title}
          </h3>
          <div className="ml-2 flex-shrink-0">
            <span className="inline-flex items-center px-2 py-1 rounded-full bg-muted text-text-secondary text-xs font-caption">
              {resource?.language}
            </span>
          </div>
        </div>

        {/* Description */}
        <p className="font-body text-text-secondary text-sm line-clamp-2 mb-3">
          {resource?.description}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-1 mb-3">
          {resource?.tags?.slice(0, 3)?.map((tag, index) => (
            <span
              key={index}
              className="inline-flex items-center px-2 py-1 rounded-md bg-primary/10 text-primary text-xs font-caption"
            >
              {tag}
            </span>
          ))}
          {resource?.tags?.length > 3 && (
            <span className="inline-flex items-center px-2 py-1 rounded-md bg-muted text-text-secondary text-xs font-caption">
              +{resource?.tags?.length - 3}
            </span>
          )}
        </div>

        {/* Progress Bar (if applicable) */}
        {resource?.progress !== undefined && (
          <div className="mb-3">
            <div className="flex items-center justify-between mb-1">
              <span className="font-caption text-xs text-text-secondary">Progress</span>
              <span className="font-caption text-xs text-text-secondary">{resource?.progress}%</span>
            </div>
            <div className="w-full bg-muted rounded-full h-1.5">
              <div
                className="bg-primary h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${resource?.progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBookmark}
              className="p-2"
            >
              <Icon 
                name={isBookmarked ? "Bookmark" : "BookmarkPlus"} 
                size={16} 
                color={isBookmarked ? "var(--color-accent)" : "currentColor"}
              />
            </Button>
            
            {resource?.isOfflineAvailable && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleDownload}
                loading={isDownloading}
                className="p-2"
              >
                <Icon 
                  name={resource?.isDownloaded ? "CheckCircle" : "Download"} 
                  size={16}
                  color={resource?.isDownloaded ? "var(--color-success)" : "currentColor"}
                />
              </Button>
            )}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => onPreview?.(resource)}
            className="text-xs"
          >
            {resource?.contentType === 'article' ? 'Read' : 'Start'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ResourceCard;
import React from 'react';
import Icon from '../../../components/AppIcon';
import Image from '../../../components/AppImage';


const CounselorCard = ({ counselor, onSelect, isSelected }) => {
  const getSpecializationIcon = (specialization) => {
    const iconMap = {
      'Anxiety & Stress': 'Brain',
      'Depression': 'Heart',
      'Academic Pressure': 'BookOpen',
      'Relationship Issues': 'Users',
      'Career Guidance': 'Briefcase',
      'Family Counseling': 'Home',
      'Trauma Support': 'Shield',
      'Addiction Support': 'AlertTriangle'
    };
    return iconMap?.[specialization] || 'User';
  };

  const getRatingStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars?.push(<Icon key={i} name="Star" size={14} color="var(--color-warning)" className="fill-current" />);
    }

    if (hasHalfStar) {
      stars?.push(<Icon key="half" name="StarHalf" size={14} color="var(--color-warning)" className="fill-current" />);
    }

    const remainingStars = 5 - Math.ceil(rating);
    for (let i = 0; i < remainingStars; i++) {
      stars?.push(<Icon key={`empty-${i}`} name="Star" size={14} color="var(--color-muted-foreground)" />);
    }

    return stars;
  };

  return (
    <div className={`bg-card border rounded-lg p-6 transition-all duration-200 cursor-pointer hover:shadow-gentle-md ${
      isSelected ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/30'
    }`} onClick={() => onSelect(counselor)}>
      <div className="flex items-start space-x-4">
        <div className="relative">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center overflow-hidden">
            <Image
              src={counselor?.avatar}
              alt={`${counselor?.name} profile`}
              className="w-full h-full object-cover"
            />
          </div>
          {counselor?.isOnline && (
            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-success rounded-full border-2 border-card flex items-center justify-center">
              <div className="w-2 h-2 bg-white rounded-full"></div>
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-heading font-semibold text-lg text-foreground truncate">
              {counselor?.name}
            </h3>
            {isSelected && (
              <Icon name="CheckCircle" size={20} color="var(--color-primary)" className="flex-shrink-0" />
            )}
          </div>

          <div className="flex items-center space-x-2 mb-2">
            <div className="flex items-center">
              {getRatingStars(counselor?.rating)}
            </div>
            <span className="font-caption text-sm text-text-secondary">
              ({counselor?.reviewCount} reviews)
            </span>
          </div>

          <p className="font-body text-sm text-text-secondary mb-3 line-clamp-2">
            {counselor?.bio}
          </p>

          <div className="space-y-2 mb-4">
            <div className="flex items-center space-x-2">
              <Icon name="Languages" size={16} color="var(--color-text-secondary)" />
              <span className="font-caption text-sm text-text-secondary">
                {counselor?.languages?.join(', ')}
              </span>
            </div>
            
            <div className="flex items-center space-x-2">
              <Icon name="Clock" size={16} color="var(--color-text-secondary)" />
              <span className="font-caption text-sm text-text-secondary">
                {counselor?.experience} years experience
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <Icon name="MapPin" size={16} color="var(--color-text-secondary)" />
              <span className="font-caption text-sm text-text-secondary">
                {counselor?.location}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            {counselor?.specializations?.slice(0, 3)?.map((spec, index) => (
              <div key={index} className="flex items-center space-x-1 bg-muted/50 px-2 py-1 rounded-md">
                <Icon name={getSpecializationIcon(spec)} size={12} color="var(--color-primary)" />
                <span className="font-caption text-xs text-foreground">{spec}</span>
              </div>
            ))}
            {counselor?.specializations?.length > 3 && (
              <div className="bg-muted/50 px-2 py-1 rounded-md">
                <span className="font-caption text-xs text-text-secondary">
                  +{counselor?.specializations?.length - 3} more
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {counselor?.availableModes?.includes('video') && (
                <div className="flex items-center space-x-1" title="Video sessions available">
                  <Icon name="Video" size={16} color="var(--color-success)" />
                </div>
              )}
              {counselor?.availableModes?.includes('phone') && (
                <div className="flex items-center space-x-1" title="Phone sessions available">
                  <Icon name="Phone" size={16} color="var(--color-success)" />
                </div>
              )}
              {counselor?.availableModes?.includes('chat') && (
                <div className="flex items-center space-x-1" title="Chat sessions available">
                  <Icon name="MessageCircle" size={16} color="var(--color-success)" />
                </div>
              )}
              {counselor?.availableModes?.includes('in-person') && (
                <div className="flex items-center space-x-1" title="In-person sessions available">
                  <Icon name="Users" size={16} color="var(--color-success)" />
                </div>
              )}
            </div>

            <div className="text-right">
              <div className="font-body font-semibold text-foreground">
                ₹{counselor?.sessionFee}
              </div>
              <div className="font-caption text-xs text-text-secondary">
                per session
              </div>
            </div>
          </div>

          {counselor?.nextAvailable && (
            <div className="mt-3 pt-3 border-t border-border">
              <div className="flex items-center space-x-2">
                <Icon name="Calendar" size={14} color="var(--color-primary)" />
                <span className="font-caption text-sm text-primary">
                  Next available: {counselor?.nextAvailable}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CounselorCard;
import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const PeerSupporterPanel = ({ supporters, onConnectSupporter }) => {
  const getSupporterLevel = (level) => {
    const levels = {
      1: { name: 'Peer Buddy', color: 'bg-blue-100 text-blue-700', icon: 'User' },
      2: { name: 'Peer Champion', color: 'bg-green-100 text-green-700', icon: 'Award' },
      3: { name: 'Senior Mentor', color: 'bg-purple-100 text-purple-700', icon: 'Crown' }
    };
    return levels?.[level] || levels?.[1];
  };

  const getLanguageBadge = (languages) => {
    return languages?.slice(0, 2)?.join(', ') + (languages?.length > 2 ? ` +${languages?.length - 2}` : '');
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <Icon name="Users" size={20} color="var(--color-primary)" />
          <h3 className="font-heading font-semibold text-lg text-foreground">
            Peer Supporters
          </h3>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 bg-success rounded-full" />
          <span className="font-caption text-xs text-success">
            {supporters?.filter(s => s?.isOnline)?.length} Online
          </span>
        </div>
      </div>
      <div className="space-y-4">
        {supporters?.map((supporter) => {
          const levelInfo = getSupporterLevel(supporter?.level);
          
          return (
            <div
              key={supporter?.id}
              className="p-4 bg-muted/30 rounded-lg border border-transparent hover:border-primary/20 transition-all duration-200"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                      <Icon name={levelInfo?.icon} size={20} color="var(--color-primary)" />
                    </div>
                    {supporter?.isOnline && (
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-success rounded-full border-2 border-card" />
                    )}
                  </div>
                  <div>
                    <h4 className="font-body font-medium text-foreground">
                      {supporter?.name}
                    </h4>
                    <div className="flex items-center space-x-2">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-caption ${levelInfo?.color}`}>
                        {levelInfo?.name}
                      </span>
                      <span className="font-caption text-xs text-text-secondary">
                        {supporter?.department}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center space-x-1 mb-1">
                    <Icon name="Star" size={14} color="var(--color-warning)" />
                    <span className="font-caption text-sm text-foreground">
                      {supporter?.rating}
                    </span>
                  </div>
                  <span className="font-caption text-xs text-text-secondary">
                    {supporter?.helpedCount} helped
                  </span>
                </div>
              </div>
              <p className="font-caption text-sm text-text-secondary mb-3 line-clamp-2">
                {supporter?.bio}
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-1">
                    <Icon name="Globe" size={14} color="var(--color-text-secondary)" />
                    <span className="font-caption text-xs text-text-secondary">
                      {getLanguageBadge(supporter?.languages)}
                    </span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Icon name="Clock" size={14} color="var(--color-text-secondary)" />
                    <span className="font-caption text-xs text-text-secondary">
                      {supporter?.responseTime}
                    </span>
                  </div>
                </div>
                
                <Button
                  variant={supporter?.isOnline ? "default" : "outline"}
                  size="sm"
                  onClick={() => onConnectSupporter(supporter)}
                  disabled={!supporter?.isOnline}
                  className="text-xs"
                >
                  {supporter?.isOnline ? 'Connect' : 'Offline'}
                </Button>
              </div>
              {supporter?.specializations && supporter?.specializations?.length > 0 && (
                <div className="mt-3 pt-3 border-t border-border">
                  <div className="flex flex-wrap gap-1">
                    {supporter?.specializations?.slice(0, 3)?.map((spec, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-2 py-1 rounded-full text-xs font-caption bg-accent/10 text-accent"
                      >
                        {spec}
                      </span>
                    ))}
                    {supporter?.specializations?.length > 3 && (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-caption bg-muted text-text-secondary">
                        +{supporter?.specializations?.length - 3}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-6 pt-4 border-t border-border">
        <div className="bg-accent/10 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <Icon name="Info" size={16} color="var(--color-accent)" className="mt-0.5" />
            <div>
              <h4 className="font-body font-medium text-foreground mb-1">
                Become a Peer Supporter
              </h4>
              <p className="font-caption text-sm text-text-secondary mb-3">
                Help fellow students and earn recognition. Training provided.
              </p>
              <Button variant="outline" size="sm">
                Learn More
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PeerSupporterPanel;
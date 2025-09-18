import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const QuickFilters = ({ activeFilters, onFilterChange, onClearFilters }) => {
  const filterOptions = [
    {
      key: 'region',
      label: 'Region',
      icon: 'MapPin',
      options: [
        { value: 'north', label: 'North India' },
        { value: 'south', label: 'South India' },
        { value: 'east', label: 'East India' },
        { value: 'west', label: 'West India' },
        { value: 'central', label: 'Central India' },
        { value: 'northeast', label: 'Northeast India' }
      ]
    },
    {
      key: 'language',
      label: 'Language',
      icon: 'Globe',
      options: [
        { value: 'english', label: 'English' },
        { value: 'hindi', label: 'Hindi' },
        { value: 'tamil', label: 'Tamil' },
        { value: 'telugu', label: 'Telugu' },
        { value: 'bengali', label: 'Bengali' },
        { value: 'marathi', label: 'Marathi' }
      ]
    },
    {
      key: 'topic',
      label: 'Topic',
      icon: 'Tag',
      options: [
        { value: 'academic', label: 'Academic Stress' },
        { value: 'family', label: 'Family Pressure' },
        { value: 'career', label: 'Career Anxiety' },
        { value: 'relationships', label: 'Relationships' },
        { value: 'financial', label: 'Financial Stress' },
        { value: 'social', label: 'Social Issues' }
      ]
    },
    {
      key: 'activity',
      label: 'Activity Level',
      icon: 'Activity',
      options: [
        { value: 'very-active', label: 'Very Active (50+ discussions)' },
        { value: 'active', label: 'Active (20-49 discussions)' },
        { value: 'moderate', label: 'Moderate (5-19 discussions)' },
        { value: 'new', label: 'New (< 5 discussions)' }
      ]
    }
  ];

  const supportFilters = [
    { key: 'peer-supporter', label: 'Peer Supporter Available', icon: 'UserCheck' },
    { key: 'recent-activity', label: 'Active Today', icon: 'Clock' },
    { key: 'trending', label: 'Trending', icon: 'TrendingUp' },
    { key: 'safe-space', label: 'Safe Space Certified', icon: 'Shield' }
  ];

  const hasActiveFilters = Object.values(activeFilters)?.some(filter => 
    Array.isArray(filter) ? filter?.length > 0 : filter
  );

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <Icon name="Filter" size={20} color="var(--color-primary)" />
          <h3 className="font-heading font-semibold text-lg text-foreground">
            Quick Filters
          </h3>
        </div>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearFilters}
            className="text-text-secondary hover:text-foreground"
          >
            <Icon name="X" size={16} className="mr-1" />
            Clear All
          </Button>
        )}
      </div>
      <div className="space-y-6">
        {filterOptions?.map((filterGroup) => (
          <div key={filterGroup?.key}>
            <div className="flex items-center space-x-2 mb-3">
              <Icon name={filterGroup?.icon} size={16} color="var(--color-text-secondary)" />
              <h4 className="font-body font-medium text-foreground">
                {filterGroup?.label}
              </h4>
            </div>
            <div className="grid grid-cols-1 gap-2">
              {filterGroup?.options?.map((option) => (
                <label
                  key={option?.value}
                  className="flex items-center space-x-2 cursor-pointer group"
                >
                  <input
                    type="checkbox"
                    checked={activeFilters?.[filterGroup?.key]?.includes(option?.value) || false}
                    onChange={(e) => {
                      const currentValues = activeFilters?.[filterGroup?.key] || [];
                      const newValues = e?.target?.checked
                        ? [...currentValues, option?.value]
                        : currentValues?.filter(v => v !== option?.value);
                      onFilterChange(filterGroup?.key, newValues);
                    }}
                    className="w-4 h-4 text-primary border-border rounded focus:ring-primary focus:ring-2"
                  />
                  <span className="font-caption text-sm text-text-secondary group-hover:text-foreground transition-colors">
                    {option?.label}
                  </span>
                </label>
              ))}
            </div>
          </div>
        ))}

        <div className="pt-4 border-t border-border">
          <h4 className="font-body font-medium text-foreground mb-3">
            Special Features
          </h4>
          <div className="space-y-2">
            {supportFilters?.map((filter) => (
              <label
                key={filter?.key}
                className="flex items-center space-x-2 cursor-pointer group"
              >
                <input
                  type="checkbox"
                  checked={activeFilters?.[filter?.key] || false}
                  onChange={(e) => onFilterChange(filter?.key, e?.target?.checked)}
                  className="w-4 h-4 text-primary border-border rounded focus:ring-primary focus:ring-2"
                />
                <Icon name={filter?.icon} size={14} color="var(--color-text-secondary)" />
                <span className="font-caption text-sm text-text-secondary group-hover:text-foreground transition-colors">
                  {filter?.label}
                </span>
              </label>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-6 pt-4 border-t border-border">
        <div className="bg-primary/10 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <Icon name="Lightbulb" size={16} color="var(--color-primary)" className="mt-0.5" />
            <div>
              <h4 className="font-body font-medium text-foreground mb-1">
                Filter Tip
              </h4>
              <p className="font-caption text-sm text-text-secondary">
                Use multiple filters to find the most relevant forums for your needs. Regional and language filters help connect with peers who share similar cultural contexts.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickFilters;
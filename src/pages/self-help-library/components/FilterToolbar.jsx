import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';

const FilterToolbar = ({ filters, onFilterChange, onSearch, searchQuery, totalResults }) => {
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const languageOptions = [
    { value: 'all', label: 'All Languages' },
    { value: 'english', label: 'English' },
    { value: 'hindi', label: 'हिंदी (Hindi)' },
    { value: 'tamil', label: 'தமிழ் (Tamil)' },
    { value: 'telugu', label: 'తెలుగు (Telugu)' },
    { value: 'bengali', label: 'বাংলা (Bengali)' },
    { value: 'marathi', label: 'मराठी (Marathi)' }
  ];

  const contentTypeOptions = [
    { value: 'all', label: 'All Types' },
    { value: 'article', label: 'Articles' },
    { value: 'meditation', label: 'Guided Meditation' },
    { value: 'breathing', label: 'Breathing Exercises' },
    { value: 'video', label: 'Video Sessions' },
    { value: 'audio', label: 'Audio Content' },
    { value: 'exercise', label: 'Interactive Exercises' }
  ];

  const topicOptions = [
    { value: 'all', label: 'All Topics' },
    { value: 'exam-stress', label: 'Exam Stress' },
    { value: 'family-pressure', label: 'Family Pressure' },
    { value: 'career-anxiety', label: 'Career Anxiety' },
    { value: 'relationship', label: 'Relationships' },
    { value: 'self-esteem', label: 'Self-Esteem' },
    { value: 'sleep', label: 'Sleep Issues' },
    { value: 'social-anxiety', label: 'Social Anxiety' },
    { value: 'depression', label: 'Depression' },
    { value: 'mindfulness', label: 'Mindfulness' }
  ];

  const durationOptions = [
    { value: 'all', label: 'Any Duration' },
    { value: '0-10', label: 'Under 10 minutes' },
    { value: '10-30', label: '10-30 minutes' },
    { value: '30-60', label: '30-60 minutes' },
    { value: '60+', label: 'Over 1 hour' }
  ];

  const sortOptions = [
    { value: 'relevance', label: 'Most Relevant' },
    { value: 'newest', label: 'Newest First' },
    { value: 'popular', label: 'Most Popular' },
    { value: 'duration-asc', label: 'Shortest First' },
    { value: 'duration-desc', label: 'Longest First' }
  ];

  const handleFilterChange = (key, value) => {
    onFilterChange({ ...filters, [key]: value });
  };

  const clearAllFilters = () => {
    onFilterChange({
      language: 'all',
      contentType: 'all',
      topic: 'all',
      duration: 'all',
      sort: 'relevance'
    });
    onSearch('');
  };

  const getActiveFilterCount = () => {
    let count = 0;
    if (filters?.language !== 'all') count++;
    if (filters?.contentType !== 'all') count++;
    if (filters?.topic !== 'all') count++;
    if (filters?.duration !== 'all') count++;
    if (searchQuery) count++;
    return count;
  };

  return (
    <div className="bg-card border border-border rounded-lg p-4 mb-6">
      {/* Search Bar */}
      <div className="relative mb-4">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Icon name="Search" size={18} color="var(--color-text-secondary)" />
        </div>
        <input
          type="text"
          placeholder="Search resources, topics, or keywords..."
          value={searchQuery}
          onChange={(e) => onSearch(e?.target?.value)}
          className="w-full pl-10 pr-4 py-3 border border-border rounded-lg font-body text-foreground placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
        />
        {searchQuery && (
          <button
            onClick={() => onSearch('')}
            className="absolute inset-y-0 right-0 pr-3 flex items-center"
          >
            <Icon name="X" size={18} color="var(--color-text-secondary)" />
          </button>
        )}
      </div>
      {/* Filter Toggle for Mobile */}
      <div className="flex items-center justify-between mb-4 lg:hidden">
        <div className="flex items-center space-x-2">
          <span className="font-body text-sm text-text-secondary">
            {totalResults} resources found
          </span>
          {getActiveFilterCount() > 0 && (
            <span className="inline-flex items-center px-2 py-1 rounded-full bg-primary/10 text-primary text-xs font-caption">
              {getActiveFilterCount()} filters
            </span>
          )}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsFilterOpen(!isFilterOpen)}
          iconName={isFilterOpen ? "ChevronUp" : "ChevronDown"}
          iconPosition="right"
        >
          Filters
        </Button>
      </div>
      {/* Desktop Results Count */}
      <div className="hidden lg:flex items-center justify-between mb-4">
        <div className="flex items-center space-x-4">
          <span className="font-body text-sm text-text-secondary">
            {totalResults} resources found
          </span>
          {getActiveFilterCount() > 0 && (
            <div className="flex items-center space-x-2">
              <span className="inline-flex items-center px-2 py-1 rounded-full bg-primary/10 text-primary text-xs font-caption">
                {getActiveFilterCount()} active filters
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={clearAllFilters}
                className="text-xs text-text-secondary hover:text-foreground"
              >
                Clear all
              </Button>
            </div>
          )}
        </div>
      </div>
      {/* Filter Controls */}
      <div className={`space-y-4 lg:space-y-0 lg:grid lg:grid-cols-5 lg:gap-4 ${isFilterOpen ? 'block' : 'hidden lg:grid'}`}>
        <Select
          label="Language"
          options={languageOptions}
          value={filters?.language}
          onChange={(value) => handleFilterChange('language', value)}
          className="w-full"
        />

        <Select
          label="Content Type"
          options={contentTypeOptions}
          value={filters?.contentType}
          onChange={(value) => handleFilterChange('contentType', value)}
          className="w-full"
        />

        <Select
          label="Topic"
          options={topicOptions}
          value={filters?.topic}
          onChange={(value) => handleFilterChange('topic', value)}
          searchable
          className="w-full"
        />

        <Select
          label="Duration"
          options={durationOptions}
          value={filters?.duration}
          onChange={(value) => handleFilterChange('duration', value)}
          className="w-full"
        />

        <Select
          label="Sort By"
          options={sortOptions}
          value={filters?.sort}
          onChange={(value) => handleFilterChange('sort', value)}
          className="w-full"
        />
      </div>
      {/* Mobile Clear Filters */}
      {getActiveFilterCount() > 0 && (
        <div className="mt-4 lg:hidden">
          <Button
            variant="outline"
            size="sm"
            onClick={clearAllFilters}
            iconName="X"
            iconPosition="left"
            fullWidth
          >
            Clear All Filters
          </Button>
        </div>
      )}
    </div>
  );
};

export default FilterToolbar;
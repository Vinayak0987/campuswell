import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Image from '../../../components/AppImage';
import Button from '../../../components/ui/Button';

const FeaturedCarousel = ({ featuredResources, onResourceSelect }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  useEffect(() => {
    if (!isAutoPlaying || featuredResources?.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % featuredResources?.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, featuredResources?.length]);

  const goToSlide = (index) => {
    setCurrentSlide(index);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  const goToPrevious = () => {
    setCurrentSlide((prev) => (prev - 1 + featuredResources?.length) % featuredResources?.length);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  const goToNext = () => {
    setCurrentSlide((prev) => (prev + 1) % featuredResources?.length);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  if (!featuredResources || featuredResources?.length === 0) return null;

  const currentResource = featuredResources?.[currentSlide];

  return (
    <div className="relative bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg overflow-hidden mb-8">
      <div className="relative h-64 lg:h-80">
        {/* Background Image */}
        <div className="absolute inset-0">
          <Image
            src={currentResource?.featuredImage}
            alt={currentResource?.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-black/30" />
        </div>

        {/* Content */}
        <div className="relative h-full flex items-center">
          <div className="container mx-auto px-4 lg:px-8">
            <div className="max-w-2xl">
              {/* Category Badge */}
              <div className="inline-flex items-center space-x-2 px-3 py-1 bg-accent/90 text-white rounded-full text-sm font-caption font-medium mb-4">
                <Icon name="Star" size={14} color="white" />
                <span>{currentResource?.category}</span>
              </div>

              {/* Title */}
              <h2 className="font-heading font-semibold text-2xl lg:text-3xl text-white mb-3 line-clamp-2">
                {currentResource?.title}
              </h2>

              {/* Description */}
              <p className="font-body text-white/90 text-base lg:text-lg mb-4 line-clamp-2">
                {currentResource?.description}
              </p>

              {/* Meta Information */}
              <div className="flex items-center space-x-4 mb-6">
                <div className="flex items-center space-x-1 text-white/80 text-sm">
                  <Icon name="Clock" size={16} color="white" />
                  <span className="font-caption">{currentResource?.duration} min</span>
                </div>
                <div className="flex items-center space-x-1 text-white/80 text-sm">
                  <Icon name="Globe" size={16} color="white" />
                  <span className="font-caption">{currentResource?.language}</span>
                </div>
                <div className="flex items-center space-x-1 text-white/80 text-sm">
                  <Icon name="Users" size={16} color="white" />
                  <span className="font-caption">{currentResource?.participants}+ helped</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-3">
                <Button
                  variant="default"
                  onClick={() => onResourceSelect(currentResource)}
                  iconName="Play"
                  iconPosition="left"
                  className="bg-white text-primary hover:bg-white/90"
                >
                  Start Now
                </Button>
                <Button
                  variant="outline"
                  onClick={() => onResourceSelect(currentResource)}
                  className="border-white/30 text-white hover:bg-white/10"
                >
                  Learn More
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Arrows */}
        {featuredResources?.length > 1 && (
          <>
            <button
              onClick={goToPrevious}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors duration-200"
              aria-label="Previous slide"
            >
              <Icon name="ChevronLeft" size={20} color="white" />
            </button>
            <button
              onClick={goToNext}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors duration-200"
              aria-label="Next slide"
            >
              <Icon name="ChevronRight" size={20} color="white" />
            </button>
          </>
        )}
      </div>
      {/* Slide Indicators */}
      {featuredResources?.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center space-x-2">
          {featuredResources?.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-2 h-2 rounded-full transition-all duration-200 ${
                index === currentSlide
                  ? 'bg-white w-6' :'bg-white/50 hover:bg-white/70'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
      {/* Auto-play Indicator */}
      <div className="absolute top-4 right-4">
        <button
          onClick={() => setIsAutoPlaying(!isAutoPlaying)}
          className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors duration-200"
          aria-label={isAutoPlaying ? 'Pause autoplay' : 'Resume autoplay'}
        >
          <Icon 
            name={isAutoPlaying ? "Pause" : "Play"} 
            size={14} 
            color="white" 
          />
        </button>
      </div>
    </div>
  );
};

export default FeaturedCarousel;
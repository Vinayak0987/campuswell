import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const CalendarView = ({ selectedCounselor, onTimeSlotSelect, selectedTimeSlot }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const timeSlots = [
    { time: '09:00 AM', available: true, mode: 'video' },
    { time: '10:00 AM', available: false, mode: 'phone' },
    { time: '11:00 AM', available: true, mode: 'video' },
    { time: '12:00 PM', available: true, mode: 'in-person' },
    { time: '02:00 PM', available: true, mode: 'chat' },
    { time: '03:00 PM', available: true, mode: 'video' },
    { time: '04:00 PM', available: false, mode: 'phone' },
    { time: '05:00 PM', available: true, mode: 'video' },
    { time: '06:00 PM', available: true, mode: 'in-person' }
  ];

  const getDaysInMonth = (date) => {
    const year = date?.getFullYear();
    const month = date?.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay?.getDate();
    const startingDayOfWeek = firstDay?.getDay();

    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days?.push(null);
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days?.push(new Date(year, month, day));
    }
    
    return days;
  };

  const navigateMonth = (direction) => {
    const newDate = new Date(currentDate);
    newDate?.setMonth(currentDate?.getMonth() + direction);
    setCurrentDate(newDate);
  };

  const isDateDisabled = (date) => {
    if (!date) return true;
    const today = new Date();
    today?.setHours(0, 0, 0, 0);
    return date < today;
  };

  const isDateSelected = (date) => {
    if (!date || !selectedDate) return false;
    return date?.toDateString() === selectedDate?.toDateString();
  };

  const formatDate = (date) => {
    return date?.toLocaleDateString('en-IN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getModeIcon = (mode) => {
    const iconMap = {
      'video': 'Video',
      'phone': 'Phone',
      'chat': 'MessageCircle',
      'in-person': 'Users'
    };
    return iconMap?.[mode] || 'Clock';
  };

  const getModeColor = (mode) => {
    const colorMap = {
      'video': 'var(--color-primary)',
      'phone': 'var(--color-secondary)',
      'chat': 'var(--color-accent)',
      'in-person': 'var(--color-success)'
    };
    return colorMap?.[mode] || 'var(--color-text-secondary)';
  };

  if (!selectedCounselor) {
    return (
      <div className="bg-card border border-border rounded-lg p-8 text-center">
        <Icon name="Calendar" size={48} color="var(--color-muted-foreground)" className="mx-auto mb-4" />
        <h3 className="font-heading font-semibold text-lg text-foreground mb-2">
          Select a Counselor
        </h3>
        <p className="font-body text-text-secondary">
          Choose a counselor from the list to view their available time slots
        </p>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-lg overflow-hidden">
      {/* Calendar Header */}
      <div className="bg-muted/30 px-6 py-4 border-b border-border">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-heading font-semibold text-lg text-foreground">
            Schedule with {selectedCounselor?.name}
          </h3>
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="sm" onClick={() => navigateMonth(-1)}>
              <Icon name="ChevronLeft" size={16} />
            </Button>
            <span className="font-body font-medium text-foreground min-w-[140px] text-center">
              {months?.[currentDate?.getMonth()]} {currentDate?.getFullYear()}
            </span>
            <Button variant="ghost" size="sm" onClick={() => navigateMonth(1)}>
              <Icon name="ChevronRight" size={16} />
            </Button>
          </div>
        </div>
        
        {selectedDate && (
          <p className="font-caption text-sm text-text-secondary">
            Selected: {formatDate(selectedDate)}
          </p>
        )}
      </div>
      <div className="p-6">
        {/* Calendar Grid */}
        <div className="mb-6">
          {/* Days of week header */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {daysOfWeek?.map((day) => (
              <div key={day} className="p-2 text-center">
                <span className="font-caption text-sm font-medium text-text-secondary">
                  {day}
                </span>
              </div>
            ))}
          </div>

          {/* Calendar days */}
          <div className="grid grid-cols-7 gap-1">
            {getDaysInMonth(currentDate)?.map((date, index) => (
              <button
                key={index}
                onClick={() => date && !isDateDisabled(date) && setSelectedDate(date)}
                disabled={isDateDisabled(date)}
                className={`p-2 h-10 rounded-md font-caption text-sm transition-all duration-200 ${
                  !date
                    ? 'invisible'
                    : isDateDisabled(date)
                    ? 'text-text-secondary/50 cursor-not-allowed'
                    : isDateSelected(date)
                    ? 'bg-primary text-primary-foreground'
                    : 'text-foreground hover:bg-muted'
                }`}
              >
                {date?.getDate()}
              </button>
            ))}
          </div>
        </div>

        {/* Time Slots */}
        {selectedDate && (
          <div>
            <h4 className="font-heading font-medium text-foreground mb-4">
              Available Time Slots
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {timeSlots?.map((slot, index) => (
                <button
                  key={index}
                  onClick={() => slot?.available && onTimeSlotSelect({
                    date: selectedDate,
                    time: slot?.time,
                    mode: slot?.mode
                  })}
                  disabled={!slot?.available}
                  className={`p-3 rounded-lg border transition-all duration-200 ${
                    !slot?.available
                      ? 'border-border bg-muted/30 text-text-secondary/50 cursor-not-allowed'
                      : selectedTimeSlot?.time === slot?.time && selectedTimeSlot?.date?.toDateString() === selectedDate?.toDateString()
                      ? 'border-primary bg-primary/10 text-primary' :'border-border hover:border-primary/30 hover:bg-muted/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-body font-medium">
                      {slot?.time}
                    </span>
                    <Icon 
                      name={getModeIcon(slot?.mode)} 
                      size={16} 
                      color={slot?.available ? getModeColor(slot?.mode) : 'var(--color-text-secondary)'} 
                    />
                  </div>
                  <div className="text-left mt-1">
                    <span className="font-caption text-xs text-text-secondary capitalize">
                      {slot?.mode?.replace('-', ' ')} session
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CalendarView;
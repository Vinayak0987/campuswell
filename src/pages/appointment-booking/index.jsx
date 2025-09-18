import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import Select from '../../components/ui/Select';
import CounselorCard from './components/CounselorCard';
import CalendarView from './components/CalendarView';
import BookingForm from './components/BookingForm';
import BookingConfirmation from './components/BookingConfirmation';
import EmergencyBooking from './components/EmergencyBooking';
import Header from '../../components/ui/Header';
import EmergencyOverlay from '../../components/ui/EmergencyOverlay';

const AppointmentBooking = () => {
  const [currentLanguage, setCurrentLanguage] = useState('en');
  const [selectedCounselor, setSelectedCounselor] = useState(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(null);
  const [bookingStep, setBookingStep] = useState('selection'); // selection, booking, confirmation, emergency
  const [bookingData, setBookingData] = useState(null);
  const [filters, setFilters] = useState({
    specialization: '',
    language: '',
    mode: '',
    availability: 'all'
  });

  useEffect(() => {
    const savedLanguage = localStorage.getItem('campuswell-language') || 'en';
    setCurrentLanguage(savedLanguage);
  }, []);

  const counselors = [
    {
      id: 'counselor-1',
      name: 'Dr. Anita Sharma',
      bio: 'Specialized in anxiety, depression, and academic stress management with 8+ years of experience helping students navigate mental health challenges.',
      avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=400&fit=crop&crop=face',
      rating: 4.8,
      reviewCount: 127,
      experience: 8,
      location: 'Campus Counseling Center',
      languages: ['English', 'Hindi', 'Marathi'],
      specializations: ['Anxiety & Stress', 'Depression', 'Academic Pressure', 'Career Guidance'],
      availableModes: ['video', 'phone', 'in-person', 'chat'],
      sessionFee: 500,
      nextAvailable: 'Today, 3:00 PM',
      isOnline: true
    },
    {
      id: 'counselor-2',
      name: 'Dr. Rajesh Kumar',
      bio: 'Expert in relationship counseling, family therapy, and trauma support. Committed to providing culturally sensitive mental health care.',
      avatar: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=400&fit=crop&crop=face',
      rating: 4.9,
      reviewCount: 89,
      experience: 12,
      location: 'Campus Counseling Center',
      languages: ['English', 'Hindi', 'Tamil', 'Telugu'],
      specializations: ['Relationship Issues', 'Family Counseling', 'Trauma Support', 'Depression'],
      availableModes: ['video', 'phone', 'in-person'],
      sessionFee: 600,
      nextAvailable: 'Tomorrow, 10:00 AM',
      isOnline: false
    },
    {
      id: 'counselor-3',
      name: 'Dr. Priya Patel',
      bio: 'Focuses on addiction recovery, self-esteem issues, and peer relationship challenges. Creates a safe space for open communication.',
      avatar: 'https://images.unsplash.com/photo-1594824388853-d0c2d5e5b6c5?w=400&h=400&fit=crop&crop=face',
      rating: 4.7,
      reviewCount: 156,
      experience: 6,
      location: 'Campus Counseling Center',
      languages: ['English', 'Hindi', 'Gujarati'],
      specializations: ['Addiction Support', 'Academic Pressure', 'Relationship Issues', 'Career Guidance'],
      availableModes: ['video', 'chat', 'in-person'],
      sessionFee: 450,
      nextAvailable: 'Today, 5:30 PM',
      isOnline: true
    },
    {
      id: 'counselor-4',
      name: 'Dr. Arjun Singh',
      bio: 'Specializes in crisis intervention and emergency mental health support. Available for immediate consultation during critical situations.',
      avatar: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=400&fit=crop&crop=face',
      rating: 4.9,
      reviewCount: 203,
      experience: 15,
      location: 'Campus Counseling Center',
      languages: ['English', 'Hindi', 'Punjabi'],
      specializations: ['Trauma Support', 'Anxiety & Stress', 'Depression', 'Family Counseling'],
      availableModes: ['video', 'phone', 'in-person', 'chat'],
      sessionFee: 700,
      nextAvailable: 'Available now',
      isOnline: true
    }
  ];

  const specializationOptions = [
    { value: '', label: 'All Specializations' },
    { value: 'anxiety-stress', label: 'Anxiety & Stress' },
    { value: 'depression', label: 'Depression' },
    { value: 'academic-pressure', label: 'Academic Pressure' },
    { value: 'relationship-issues', label: 'Relationship Issues' },
    { value: 'career-guidance', label: 'Career Guidance' },
    { value: 'family-counseling', label: 'Family Counseling' },
    { value: 'trauma-support', label: 'Trauma Support' },
    { value: 'addiction-support', label: 'Addiction Support' }
  ];

  const languageOptions = [
    { value: '', label: 'All Languages' },
    { value: 'english', label: 'English' },
    { value: 'hindi', label: 'Hindi' },
    { value: 'tamil', label: 'Tamil' },
    { value: 'telugu', label: 'Telugu' },
    { value: 'marathi', label: 'Marathi' },
    { value: 'gujarati', label: 'Gujarati' },
    { value: 'punjabi', label: 'Punjabi' }
  ];

  const modeOptions = [
    { value: '', label: 'All Modes' },
    { value: 'video', label: 'Video Sessions' },
    { value: 'phone', label: 'Phone Sessions' },
    { value: 'chat', label: 'Chat Sessions' },
    { value: 'in-person', label: 'In-Person Sessions' }
  ];

  const availabilityOptions = [
    { value: 'all', label: 'All Counselors' },
    { value: 'online', label: 'Available Now' },
    { value: 'today', label: 'Available Today' },
    { value: 'tomorrow', label: 'Available Tomorrow' }
  ];

  const filteredCounselors = counselors?.filter(counselor => {
    if (filters?.specialization && !counselor?.specializations?.some(spec => 
      spec?.toLowerCase()?.includes(filters?.specialization?.replace('-', ' ')))) {
      return false;
    }
    
    if (filters?.language && !counselor?.languages?.some(lang => 
      lang?.toLowerCase()?.includes(filters?.language))) {
      return false;
    }
    
    if (filters?.mode && !counselor?.availableModes?.includes(filters?.mode)) {
      return false;
    }
    
    if (filters?.availability === 'online' && !counselor?.isOnline) {
      return false;
    }
    
    return true;
  });

  const handleCounselorSelect = (counselor) => {
    setSelectedCounselor(counselor);
    setSelectedTimeSlot(null);
  };

  const handleTimeSlotSelect = (timeSlot) => {
    setSelectedTimeSlot(timeSlot);
  };

  const handleBookingSubmit = async (formData) => {
    setBookingData(formData);
    setBookingStep('confirmation');
  };

  const handleEmergencyBooking = async (emergencyData) => {
    setBookingData(emergencyData);
    setBookingStep('confirmation');
  };

  const handleNewBooking = () => {
    setSelectedCounselor(null);
    setSelectedTimeSlot(null);
    setBookingData(null);
    setBookingStep('selection');
  };

  const proceedToBooking = () => {
    if (selectedCounselor && selectedTimeSlot) {
      setBookingStep('booking');
    }
  };

  const cancelBooking = () => {
    setBookingStep('selection');
  };

  if (bookingStep === 'confirmation') {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <BookingConfirmation 
            bookingData={bookingData}
            onNewBooking={handleNewBooking}
          />
        </div>
      </div>
    );
  }

  if (bookingStep === 'emergency') {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <EmergencyBooking 
            onEmergencyBooking={handleEmergencyBooking}
            onCancel={() => setBookingStep('selection')}
          />
        </div>
      </div>
    );
  }

  if (bookingStep === 'booking') {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <BookingForm 
            selectedCounselor={selectedCounselor}
            selectedTimeSlot={selectedTimeSlot}
            onBookingSubmit={handleBookingSubmit}
            onCancel={cancelBooking}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mb-20 lg:mb-0">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="font-heading font-semibold text-3xl text-foreground mb-2">
                Book Counseling Session
              </h1>
              <p className="font-body text-text-secondary">
                Schedule confidential sessions with professional counselors
              </p>
            </div>
            
            <Button 
              variant="destructive" 
              onClick={() => setBookingStep('emergency')}
              className="hidden sm:flex"
            >
              <Icon name="AlertTriangle" size={16} className="mr-2" />
              Emergency Booking
            </Button>
          </div>

          {/* Breadcrumb */}
          <nav className="flex items-center space-x-2 text-sm">
            <Link to="/student-dashboard" className="font-caption text-text-secondary hover:text-primary">
              Dashboard
            </Link>
            <Icon name="ChevronRight" size={14} color="var(--color-text-secondary)" />
            <span className="font-caption text-foreground">Appointment Booking</span>
          </nav>
        </div>

        {/* Mobile Emergency Button */}
        <div className="sm:hidden mb-6">
          <Button 
            variant="destructive" 
            onClick={() => setBookingStep('emergency')}
            className="w-full"
          >
            <Icon name="AlertTriangle" size={16} className="mr-2" />
            Emergency Booking
          </Button>
        </div>

        {/* Filters */}
        <div className="bg-card border border-border rounded-lg p-6 mb-8">
          <h3 className="font-heading font-medium text-lg text-foreground mb-4">
            Find Your Counselor
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Select
              label="Specialization"
              options={specializationOptions}
              value={filters?.specialization}
              onChange={(value) => setFilters(prev => ({ ...prev, specialization: value }))}
            />
            
            <Select
              label="Language"
              options={languageOptions}
              value={filters?.language}
              onChange={(value) => setFilters(prev => ({ ...prev, language: value }))}
            />
            
            <Select
              label="Session Mode"
              options={modeOptions}
              value={filters?.mode}
              onChange={(value) => setFilters(prev => ({ ...prev, mode: value }))}
            />
            
            <Select
              label="Availability"
              options={availabilityOptions}
              value={filters?.availability}
              onChange={(value) => setFilters(prev => ({ ...prev, availability: value }))}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Counselors List */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-heading font-medium text-lg text-foreground">
                Available Counselors ({filteredCounselors?.length})
              </h3>
              {selectedCounselor && selectedTimeSlot && (
                <Button onClick={proceedToBooking}>
                  <Icon name="Calendar" size={16} className="mr-2" />
                  Book Session
                </Button>
              )}
            </div>
            
            <div className="space-y-6">
              {filteredCounselors?.map((counselor) => (
                <CounselorCard
                  key={counselor?.id}
                  counselor={counselor}
                  onSelect={handleCounselorSelect}
                  isSelected={selectedCounselor?.id === counselor?.id}
                />
              ))}
              
              {filteredCounselors?.length === 0 && (
                <div className="bg-card border border-border rounded-lg p-8 text-center">
                  <Icon name="Search" size={48} color="var(--color-muted-foreground)" className="mx-auto mb-4" />
                  <h3 className="font-heading font-semibold text-lg text-foreground mb-2">
                    No counselors found
                  </h3>
                  <p className="font-body text-text-secondary mb-4">
                    Try adjusting your filters to see more options
                  </p>
                  <Button 
                    variant="outline" 
                    onClick={() => setFilters({ specialization: '', language: '', mode: '', availability: 'all' })}
                  >
                    Clear Filters
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Calendar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <CalendarView
                selectedCounselor={selectedCounselor}
                onTimeSlotSelect={handleTimeSlotSelect}
                selectedTimeSlot={selectedTimeSlot}
              />
              
              {selectedCounselor && selectedTimeSlot && (
                <div className="mt-6">
                  <Button onClick={proceedToBooking} className="w-full">
                    <Icon name="Calendar" size={16} className="mr-2" />
                    Proceed to Book
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Support Resources */}
        <div className="mt-12 bg-accent/10 border border-accent/20 rounded-lg p-6">
          <div className="flex items-start space-x-4">
            <Icon name="Info" size={24} color="var(--color-accent)" className="mt-1" />
            <div>
              <h3 className="font-heading font-semibold text-lg text-foreground mb-2">
                Need Help Choosing?
              </h3>
              <p className="font-body text-text-secondary mb-4">
                Not sure which counselor or session type is right for you? Our support team can help you make the best choice for your needs.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/self-help-library">
                  <Button variant="outline" size="sm">
                    <Icon name="BookOpen" size={14} className="mr-2" />
                    Self-Help Resources
                  </Button>
                </Link>
                <Link to="/peer-support-forums">
                  <Button variant="outline" size="sm">
                    <Icon name="Users" size={14} className="mr-2" />
                    Peer Support
                  </Button>
                </Link>
                <Button variant="ghost" size="sm">
                  <Icon name="MessageCircle" size={14} className="mr-2" />
                  Chat with Support
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <EmergencyOverlay />
    </div>
  );
};

export default AppointmentBooking;
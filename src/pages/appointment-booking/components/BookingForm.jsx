import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import { Checkbox } from '../../../components/ui/Checkbox';

const BookingForm = ({ selectedCounselor, selectedTimeSlot, onBookingSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    sessionType: 'individual',
    preferredLanguage: 'english',
    concernCategory: '',
    genderPreference: 'no-preference',
    familyInvolvement: false,
    whatsappReminders: true,
    smsReminders: false,
    additionalNotes: '',
    emergencyContact: '',
    consentGiven: false
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const sessionTypeOptions = [
    { value: 'individual', label: 'Individual Counseling' },
    { value: 'group', label: 'Group Session' },
    { value: 'family', label: 'Family Counseling' },
    { value: 'crisis', label: 'Crisis Intervention' }
  ];

  const languageOptions = [
    { value: 'english', label: 'English' },
    { value: 'hindi', label: 'हिंदी (Hindi)' },
    { value: 'tamil', label: 'தமிழ் (Tamil)' },
    { value: 'telugu', label: 'తెలుగు (Telugu)' },
    { value: 'bengali', label: 'বাংলা (Bengali)' },
    { value: 'marathi', label: 'मराठी (Marathi)' }
  ];

  const concernOptions = [
    { value: 'academic-stress', label: 'Academic Stress & Pressure' },
    { value: 'anxiety-depression', label: 'Anxiety & Depression' },
    { value: 'relationship-issues', label: 'Relationship Issues' },
    { value: 'family-problems', label: 'Family Problems' },
    { value: 'career-confusion', label: 'Career Confusion' },
    { value: 'social-anxiety', label: 'Social Anxiety' },
    { value: 'financial-stress', label: 'Financial Stress' },
    { value: 'identity-issues', label: 'Identity & Self-esteem Issues' },
    { value: 'addiction-concerns', label: 'Addiction Concerns' },
    { value: 'trauma-support', label: 'Trauma Support' },
    { value: 'other', label: 'Other (Please specify in notes)' }
  ];

  const genderPreferenceOptions = [
    { value: 'no-preference', label: 'No Preference' },
    { value: 'male', label: 'Male Counselor' },
    { value: 'female', label: 'Female Counselor' }
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors?.[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData?.concernCategory) {
      newErrors.concernCategory = 'Please select your primary concern';
    }

    if (!formData?.consentGiven) {
      newErrors.consentGiven = 'Please provide consent to proceed';
    }

    if (formData?.familyInvolvement && !formData?.emergencyContact) {
      newErrors.emergencyContact = 'Emergency contact is required for family involvement';
    }

    setErrors(newErrors);
    return Object.keys(newErrors)?.length === 0;
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const bookingData = {
        counselor: selectedCounselor,
        timeSlot: selectedTimeSlot,
        formData,
        bookingId: `BK${Date.now()}`,
        status: 'confirmed',
        createdAt: new Date()?.toISOString()
      };

      await onBookingSubmit(bookingData);
    } catch (error) {
      console.error('Booking submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDateTime = () => {
    if (!selectedTimeSlot?.date || !selectedTimeSlot?.time) return '';
    
    const dateStr = selectedTimeSlot?.date?.toLocaleDateString('en-IN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    return `${dateStr} at ${selectedTimeSlot?.time}`;
  };

  return (
    <div className="bg-card border border-border rounded-lg overflow-hidden">
      {/* Header */}
      <div className="bg-primary/5 px-6 py-4 border-b border-border">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-heading font-semibold text-lg text-foreground">
              Book Your Session
            </h3>
            <p className="font-caption text-sm text-text-secondary mt-1">
              {formatDateTime()}
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={onCancel}>
            <Icon name="X" size={16} />
          </Button>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {/* Session Details */}
        <div className="bg-muted/30 rounded-lg p-4">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-12 h-12 bg-muted rounded-full overflow-hidden">
              <img 
                src={selectedCounselor?.avatar} 
                alt={selectedCounselor?.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h4 className="font-body font-medium text-foreground">
                {selectedCounselor?.name}
              </h4>
              <p className="font-caption text-sm text-text-secondary">
                {selectedCounselor?.specializations?.[0]}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-1">
              <Icon name="Calendar" size={14} color="var(--color-primary)" />
              <span className="font-caption text-text-secondary">
                {selectedTimeSlot?.date?.toLocaleDateString('en-IN')}
              </span>
            </div>
            <div className="flex items-center space-x-1">
              <Icon name="Clock" size={14} color="var(--color-primary)" />
              <span className="font-caption text-text-secondary">
                {selectedTimeSlot?.time}
              </span>
            </div>
            <div className="flex items-center space-x-1">
              <Icon name="Video" size={14} color="var(--color-primary)" />
              <span className="font-caption text-text-secondary capitalize">
                {selectedTimeSlot?.mode?.replace('-', ' ')} session
              </span>
            </div>
          </div>
        </div>

        {/* Session Type */}
        <Select
          label="Session Type"
          description="Choose the type of counseling session"
          options={sessionTypeOptions}
          value={formData?.sessionType}
          onChange={(value) => handleInputChange('sessionType', value)}
          required
        />

        {/* Language Preference */}
        <Select
          label="Preferred Language"
          description="Select your preferred language for the session"
          options={languageOptions}
          value={formData?.preferredLanguage}
          onChange={(value) => handleInputChange('preferredLanguage', value)}
          required
        />

        {/* Primary Concern */}
        <Select
          label="Primary Concern"
          description="What would you like to discuss in this session?"
          options={concernOptions}
          value={formData?.concernCategory}
          onChange={(value) => handleInputChange('concernCategory', value)}
          error={errors?.concernCategory}
          required
          searchable
        />

        {/* Gender Preference */}
        <Select
          label="Counselor Gender Preference"
          description="Do you have a preference for counselor gender?"
          options={genderPreferenceOptions}
          value={formData?.genderPreference}
          onChange={(value) => handleInputChange('genderPreference', value)}
        />

        {/* Family Involvement */}
        <div className="space-y-4">
          <Checkbox
            label="Family Involvement"
            description="Would you like to include family members in this session?"
            checked={formData?.familyInvolvement}
            onChange={(e) => handleInputChange('familyInvolvement', e?.target?.checked)}
          />

          {formData?.familyInvolvement && (
            <Input
              label="Emergency Contact"
              type="tel"
              placeholder="Enter family member's phone number"
              value={formData?.emergencyContact}
              onChange={(e) => handleInputChange('emergencyContact', e?.target?.value)}
              error={errors?.emergencyContact}
              required
            />
          )}
        </div>

        {/* Reminder Preferences */}
        <div className="space-y-3">
          <h4 className="font-body font-medium text-foreground">
            Reminder Preferences
          </h4>
          <div className="space-y-2">
            <Checkbox
              label="WhatsApp Reminders"
              description="Receive appointment reminders and wellness tips via WhatsApp"
              checked={formData?.whatsappReminders}
              onChange={(e) => handleInputChange('whatsappReminders', e?.target?.checked)}
            />
            <Checkbox
              label="SMS Reminders"
              description="Receive appointment reminders via SMS"
              checked={formData?.smsReminders}
              onChange={(e) => handleInputChange('smsReminders', e?.target?.checked)}
            />
          </div>
        </div>

        {/* Additional Notes */}
        <div>
          <label className="block font-body font-medium text-foreground mb-2">
            Additional Notes (Optional)
          </label>
          <textarea
            value={formData?.additionalNotes}
            onChange={(e) => handleInputChange('additionalNotes', e?.target?.value)}
            placeholder="Share any specific concerns or questions you'd like to discuss..."
            rows={4}
            className="w-full px-3 py-2 border border-border rounded-md font-body text-foreground bg-input focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent resize-none"
          />
        </div>

        {/* Privacy & Consent */}
        <div className="bg-accent/10 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <Icon name="Shield" size={20} color="var(--color-accent)" className="mt-0.5 flex-shrink-0" />
            <div className="space-y-3">
              <div>
                <h4 className="font-body font-medium text-foreground mb-1">
                  Privacy & Confidentiality
                </h4>
                <p className="font-caption text-sm text-text-secondary">
                  All sessions are completely confidential. Your information will only be shared with your chosen counselor and will not be disclosed to anyone else without your explicit consent.
                </p>
              </div>
              
              <Checkbox
                label="I consent to this counseling session"
                description="I understand the confidentiality policy and consent to proceed with booking"
                checked={formData?.consentGiven}
                onChange={(e) => handleInputChange('consentGiven', e?.target?.checked)}
                error={errors?.consentGiven}
                required
              />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-4 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="flex-1"
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="default"
            className="flex-1"
            loading={isSubmitting}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Booking...' : 'Confirm Booking'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default BookingForm;
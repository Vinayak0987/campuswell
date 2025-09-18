import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import { Checkbox } from '../../../components/ui/Checkbox';

const CreateDiscussionModal = ({ isOpen, onClose, onSubmit, categories }) => {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: '',
    moodTag: '',
    hasTriggerWarning: false,
    isAnonymous: true,
    language: 'English'
  });

  const moodOptions = [
    { value: '', label: 'No mood tag' },
    { value: 'anxious', label: '😰 Anxious' },
    { value: 'stressed', label: '😫 Stressed' },
    { value: 'confused', label: '😕 Confused' },
    { value: 'hopeful', label: '🌟 Hopeful' },
    { value: 'overwhelmed', label: '😵 Overwhelmed' },
    { value: 'lonely', label: '😔 Lonely' }
  ];

  const languageOptions = [
    { value: 'English', label: 'English' },
    { value: 'Hindi', label: 'हिंदी (Hindi)' },
    { value: 'Tamil', label: 'தமிழ் (Tamil)' },
    { value: 'Telugu', label: 'తెలుగు (Telugu)' },
    { value: 'Bengali', label: 'বাংলা (Bengali)' },
    { value: 'Marathi', label: 'मराठी (Marathi)' }
  ];

  const categoryOptions = categories?.map(cat => ({
    value: cat?.id,
    label: cat?.name
  }));

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (formData?.title?.trim() && formData?.content?.trim() && formData?.category) {
      onSubmit(formData);
      setFormData({
        title: '',
        content: '',
        category: '',
        moodTag: '',
        hasTriggerWarning: false,
        isAnonymous: true,
        language: 'English'
      });
      onClose();
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-1000 bg-black/50 backdrop-blur-sm">
      <div className="flex items-center justify-center min-h-screen p-4">
        <div className="bg-card rounded-lg shadow-gentle-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between p-6 border-b border-border">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                <Icon name="MessageSquare" size={20} color="var(--color-primary)" />
              </div>
              <div>
                <h2 className="font-heading font-semibold text-xl text-foreground">
                  Start New Discussion
                </h2>
                <p className="font-caption text-sm text-text-secondary">
                  Share your thoughts with the community
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
            >
              <Icon name="X" size={20} />
            </Button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Select
                label="Category"
                options={categoryOptions}
                value={formData?.category}
                onChange={(value) => handleInputChange('category', value)}
                required
                placeholder="Choose a category"
              />
              
              <Select
                label="Language"
                options={languageOptions}
                value={formData?.language}
                onChange={(value) => handleInputChange('language', value)}
                required
              />
            </div>

            <Input
              label="Discussion Title"
              type="text"
              value={formData?.title}
              onChange={(e) => handleInputChange('title', e?.target?.value)}
              placeholder="What would you like to discuss?"
              required
              maxLength={150}
              description={`${formData?.title?.length}/150 characters`}
            />

            <div>
              <label className="block font-body font-medium text-foreground mb-2">
                Your Message
              </label>
              <textarea
                value={formData?.content}
                onChange={(e) => handleInputChange('content', e?.target?.value)}
                placeholder="Share your thoughts, experiences, or questions. Remember to be respectful and supportive."
                rows={6}
                maxLength={2000}
                required
                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none font-body text-sm"
              />
              <div className="flex items-center justify-between mt-2">
                <span className="font-caption text-xs text-text-secondary">
                  {formData?.content?.length}/2000 characters
                </span>
                {formData?.content?.length > 1800 && (
                  <span className="font-caption text-xs text-warning">
                    Approaching limit
                  </span>
                )}
              </div>
            </div>

            <Select
              label="Mood Tag (Optional)"
              options={moodOptions}
              value={formData?.moodTag}
              onChange={(value) => handleInputChange('moodTag', value)}
              placeholder="Add a mood to your post"
              description="Help others understand your current state"
            />

            <div className="space-y-4">
              <Checkbox
                label="This content may contain sensitive topics"
                description="Check this if your post discusses trauma, self-harm, abuse, or other potentially triggering content"
                checked={formData?.hasTriggerWarning}
                onChange={(e) => handleInputChange('hasTriggerWarning', e?.target?.checked)}
              />

              <Checkbox
                label="Post anonymously"
                description="Your identity will remain completely anonymous to other users"
                checked={formData?.isAnonymous}
                onChange={(e) => handleInputChange('isAnonymous', e?.target?.checked)}
              />
            </div>

            <div className="bg-accent/10 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <Icon name="Info" size={16} color="var(--color-accent)" className="mt-0.5" />
                <div>
                  <h4 className="font-body font-medium text-foreground mb-1">
                    Community Reminder
                  </h4>
                  <p className="font-caption text-sm text-text-secondary">
                    Be respectful, avoid sharing personal identifying information, and remember that peer supporters and moderators are here to help maintain a safe space.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex space-x-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="default"
                className="flex-1"
                disabled={!formData?.title?.trim() || !formData?.content?.trim() || !formData?.category}
              >
                Post Discussion
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateDiscussionModal;
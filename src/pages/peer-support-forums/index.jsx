import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Header from '../../components/ui/Header';
import EmergencyOverlay from '../../components/ui/EmergencyOverlay';

import ForumCategoryCard from './components/ForumCategoryCard';
import TrendingDiscussions from './components/TrendingDiscussions';
import PeerSupporterPanel from './components/PeerSupporterPanel';
import CommunityGuidelines from './components/CommunityGuidelines';
import CreateDiscussionModal from './components/CreateDiscussionModal';
import QuickFilters from './components/QuickFilters';
import { forumAPI, chatAPI } from '../../services/api';

const PeerSupportForums = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeFilters, setActiveFilters] = useState({});
  const [currentLanguage, setCurrentLanguage] = useState('en');
  const [joiningForum, setJoiningForum] = useState(null); // Track which forum is being joined

  useEffect(() => {
    const savedLanguage = localStorage.getItem('campuswell-language') || 'en';
    setCurrentLanguage(savedLanguage);
  }, []);

  const forumCategories = [
    {
      id: 'academic-stress',
      backendId: 'academic-stress', // Maps to backend category
      name: 'Academic Pressure & Study Stress',
      description: 'Anonymous discussion about academic pressure and study-life balance. Join to share experiences and get support.',
      region: 'All India',
      language: 'English',
      activeDiscussions: 127,
      members: 2847,
      icon: 'BookOpen',
      color: 'bg-blue-500',
      hasPeerSupporter: true,
      lastActivity: '2 min ago',
      chatType: 'forum' // Indicates this opens a forum chat room
    },
    {
      id: 'general-discussion',
      backendId: 'general-discussion',
      name: 'General Discussion',
      description: 'Open anonymous discussion for general wellness topics and peer support.',
      region: 'All India', 
      language: 'English',
      activeDiscussions: 89,
      members: 1923,
      icon: 'MessageCircle',
      color: 'bg-green-500',
      hasPeerSupporter: true,
      lastActivity: '5 min ago',
      chatType: 'forum'
    },
    {
      id: 'anxiety-support',
      backendId: 'anxiety-support',
      name: 'Anxiety & Stress Support',
      description: 'Anonymous support group for anxiety and stress management. Safe space to share and get help.',
      region: 'All India',
      language: 'English',
      activeDiscussions: 156,
      members: 3421,
      icon: 'Heart',
      color: 'bg-red-500',
      hasPeerSupporter: true,
      lastActivity: '1 min ago',
      chatType: 'forum'
    },
    {
      id: 'depression-support',
      backendId: 'depression-support', 
      name: 'Depression Support',
      description: 'Safe anonymous space for depression support and understanding. You are not alone.',
      region: 'All India',
      language: 'English',
      activeDiscussions: 73,
      members: 1654,
      icon: 'Shield',
      color: 'bg-purple-500',
      hasPeerSupporter: true,
      lastActivity: '8 min ago',
      chatType: 'forum'
    },
    {
      id: 'relationships',
      backendId: 'relationships',
      name: 'Relationships & Social Connections',
      description: 'Anonymous discussion about relationship challenges, social connections, and building meaningful bonds.',
      region: 'All India',
      language: 'English',
      activeDiscussions: 45,
      members: 987,
      icon: 'Users',
      color: 'bg-pink-500',
      hasPeerSupporter: true,
      lastActivity: '15 min ago',
      chatType: 'forum'
    },
    {
      id: 'self-care',
      backendId: 'self-care',
      name: 'Self Care & Wellness',
      description: 'Share anonymous self-care tips, wellness strategies, and support each other\'s mental health journey.',
      region: 'All India',
      language: 'English',
      activeDiscussions: 92,
      members: 2156,
      icon: 'Star',
      color: 'bg-yellow-500',
      hasPeerSupporter: true,
      lastActivity: '20 min ago',
      chatType: 'forum'
    },
    {
      id: 'success-stories',
      backendId: 'success-stories',
      name: 'Success Stories & Inspiration',
      description: 'Anonymous space to share your wellness journey success stories and inspire others.',
      region: 'All India',
      language: 'English',
      activeDiscussions: 67,
      members: 1432,
      icon: 'Award',
      color: 'bg-green-600',
      hasPeerSupporter: false,
      lastActivity: '30 min ago',
      chatType: 'forum'
    },
    {
      id: 'peer-connection', 
      backendId: 'peer-connection',
      name: 'Peer Connection & Community',
      description: 'Connect anonymously with fellow students for casual conversation and peer support.',
      region: 'All India',
      language: 'English',
      activeDiscussions: 38,
      members: 756,
      icon: 'Coffee',
      color: 'bg-indigo-500',
      hasPeerSupporter: true,
      lastActivity: '45 min ago',
      chatType: 'forum'
    }
  ];

  const trendingDiscussions = [
    {
      id: 1,
      title: 'How do you handle parents asking about your grades every day?',
      category: 'Family Expectations',
      timestamp: new Date(Date.now() - 3600000),
      replies: 23,
      support: 45,
      moodTag: 'stressed',
      hasTriggerWarning: false
    },
    {
      id: 2,
      title: 'Placement season anxiety is overwhelming me - need coping strategies',
      category: 'Career Anxiety',
      timestamp: new Date(Date.now() - 7200000),
      replies: 31,
      support: 67,
      moodTag: 'anxious',
      hasTriggerWarning: false
    },
    {
      id: 3,
      title: 'Feeling isolated in hostel - how to make genuine friends?',
      category: 'Social Connections',
      timestamp: new Date(Date.now() - 10800000),
      replies: 18,
      support: 29,
      moodTag: 'lonely',
      hasTriggerWarning: false
    },
    {
      id: 4,
      title: 'Managing financial stress while maintaining academic performance',
      category: 'Financial Stress',
      timestamp: new Date(Date.now() - 14400000),
      replies: 15,
      support: 38,
      moodTag: 'overwhelmed',
      hasTriggerWarning: false
    },
    {
      id: 5,
      title: 'Success story: How I overcame social anxiety in college',
      category: 'Mental Health',
      timestamp: new Date(Date.now() - 18000000),
      replies: 42,
      support: 89,
      moodTag: 'hopeful',
      hasTriggerWarning: false
    }
  ];

  const peerSupporters = [
    {
      id: 1,
      name: 'Arjun M.',
      level: 3,
      department: 'Computer Science',
      bio: 'Senior mentor specializing in academic stress and career guidance. Helped 200+ students navigate placement anxiety.',
      rating: 4.9,
      helpedCount: 234,
      isOnline: true,
      languages: ['English', 'Hindi', 'Tamil'],
      responseTime: 'Usually responds in 15 min',
      specializations: ['Academic Stress', 'Career Planning', 'Study Techniques', 'Placement Prep']
    },
    {
      id: 2,
      name: 'Priya S.',
      level: 2,
      department: 'Psychology',
      bio: 'Peer champion focusing on family pressure and cultural identity issues. Understanding of diverse regional perspectives.',
      rating: 4.8,
      helpedCount: 156,
      isOnline: true,
      languages: ['English', 'Telugu', 'Kannada'],
      responseTime: 'Usually responds in 30 min',
      specializations: ['Family Pressure', 'Cultural Identity', 'Relationship Issues']
    },
    {
      id: 3,
      name: 'Rahul K.',
      level: 1,
      department: 'Business Administration',
      bio: 'Peer buddy with experience in financial stress management and part-time work balance.',
      rating: 4.6,
      helpedCount: 89,
      isOnline: false,
      languages: ['English', 'Hindi', 'Marathi'],
      responseTime: 'Usually responds in 2 hours',
      specializations: ['Financial Planning', 'Work-Study Balance', 'Time Management']
    },
    {
      id: 4,
      name: 'Sneha R.',
      level: 2,
      department: 'Social Work',
      bio: 'Peer champion specializing in mental health awareness and self-care practices. Trained in crisis intervention.',
      rating: 4.9,
      helpedCount: 198,
      isOnline: true,
      languages: ['English', 'Bengali', 'Hindi'],
      responseTime: 'Usually responds in 20 min',
      specializations: ['Mental Health', 'Self-Care', 'Crisis Support', 'Mindfulness']
    }
  ];

  const handleCategoryClick = async (category) => {
    if (!category || joiningForum === category.id) return;
    
    setJoiningForum(category.id);
    setSelectedCategory(category);
    
    try {
      console.log('🎯 Joining forum discussion:', category.name);
      console.log('🔄 Backend Category ID:', category.backendId);
      
      // Join the forum discussion (creates/joins anonymous chat room)
      const response = await forumAPI.joinDiscussion(category.backendId, {
        sessionId: null // Let backend generate new anonymous ID
      });
      
      if (response.data.success) {
        console.log('✅ Successfully joined forum chat:', response.data);
        
        // Navigate to anonymous chat with forum room data
        const forumChatData = {
          roomId: response.data.data.roomId,
          roomName: response.data.data.category.name,
          roomDescription: response.data.data.category.description,
          anonymousId: response.data.data.anonymousId,
          nickname: response.data.data.nickname,
          sessionId: response.data.data.sessionId,
          chatType: 'forum',
          category: response.data.data.category,
          recentMessages: response.data.data.recentMessages || []
        };
        
        // Store forum chat data for the anonymous chat page
        localStorage.setItem('campuswell-forum-chat-data', JSON.stringify(forumChatData));
        
        // Navigate to anonymous chat page with forum mode
        navigate('/anonymous-chat?mode=forum&room=' + response.data.data.roomId);
        
      } else {
        console.error('❌ Failed to join forum discussion:', response.data.message);
        alert('Failed to join forum discussion. Please try again.');
      }
    } catch (error) {
      console.error('❌ Error joining forum discussion:', error);
      alert('Unable to join forum discussion. Please check your connection and try again.');
    } finally {
      setJoiningForum(null);
    }
  };

  const handleDiscussionClick = (discussion) => {
    // In a real app, this would navigate to the specific discussion thread
    console.log('Opening discussion:', discussion?.title);
  };

  const handleConnectSupporter = (supporter) => {
    // In a real app, this would initiate a connection with the peer supporter
    console.log('Connecting with supporter:', supporter?.name);
  };

  const handleCreateDiscussion = (discussionData) => {
    // In a real app, this would submit the new discussion to the backend
    console.log('Creating discussion:', discussionData);
  };

  const handleFilterChange = (filterKey, value) => {
    setActiveFilters(prev => ({
      ...prev,
      [filterKey]: value
    }));
  };

  const handleClearFilters = () => {
    setActiveFilters({});
  };

  const filteredCategories = forumCategories?.filter(category => {
    if (searchQuery) {
      const query = searchQuery?.toLowerCase();
      return category?.name?.toLowerCase()?.includes(query) ||
             category?.description?.toLowerCase()?.includes(query) ||
             category?.region?.toLowerCase()?.includes(query);
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mb-20 lg:mb-0">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="font-heading font-bold text-3xl text-foreground mb-2">
                Peer Support Forums
              </h1>
              <p className="font-body text-lg text-text-secondary">
                Connect with fellow students in safe, anonymous discussion spaces
              </p>
            </div>
            <Button
              variant="default"
              onClick={() => setShowCreateModal(true)}
              iconName="Plus"
              iconPosition="left"
            >
              Start Discussion
            </Button>
          </div>

          {/* Search Bar */}
          <div className="relative max-w-md">
            <Input
              type="search"
              placeholder="Search forums, topics, or regions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e?.target?.value)}
              className="pl-10"
            />
            <Icon 
              name="Search" 
              size={20} 
              color="var(--color-text-secondary)" 
              className="absolute left-3 top-1/2 transform -translate-y-1/2"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-card border border-border rounded-lg p-4 text-center">
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
                  <Icon name="Users" size={16} color="var(--color-primary)" />
                </div>
                <div className="font-heading font-semibold text-lg text-foreground">12,847</div>
                <div className="font-caption text-xs text-text-secondary">Active Members</div>
              </div>
              <div className="bg-card border border-border rounded-lg p-4 text-center">
                <div className="w-8 h-8 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-2">
                  <Icon name="MessageSquare" size={16} color="var(--color-success)" />
                </div>
                <div className="font-heading font-semibold text-lg text-foreground">687</div>
                <div className="font-caption text-xs text-text-secondary">Active Discussions</div>
              </div>
              <div className="bg-card border border-border rounded-lg p-4 text-center">
                <div className="w-8 h-8 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-2">
                  <Icon name="UserCheck" size={16} color="var(--color-accent)" />
                </div>
                <div className="font-heading font-semibold text-lg text-foreground">23</div>
                <div className="font-caption text-xs text-text-secondary">Peer Supporters</div>
              </div>
              <div className="bg-card border border-border rounded-lg p-4 text-center">
                <div className="w-8 h-8 bg-warning/10 rounded-full flex items-center justify-center mx-auto mb-2">
                  <Icon name="Globe" size={16} color="var(--color-warning)" />
                </div>
                <div className="font-heading font-semibold text-lg text-foreground">8</div>
                <div className="font-caption text-xs text-text-secondary">Languages</div>
              </div>
            </div>

            {/* Forum Categories */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-heading font-semibold text-xl text-foreground">
                  Discussion Forums
                </h2>
                <div className="flex items-center space-x-2">
                  <span className="font-caption text-sm text-text-secondary">
                    {filteredCategories?.length} forums available
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredCategories?.map((category) => (
                  <ForumCategoryCard
                    key={category?.id}
                    category={category}
                    onClick={handleCategoryClick}
                    isLoading={joiningForum === category.id}
                  />
                ))}
              </div>
            </div>

            {/* Featured Section */}
            <div className="bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg p-6 mb-8">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                  <Icon name="Star" size={24} color="white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-heading font-semibold text-lg text-foreground mb-2">
                    Featured: Mental Health Awareness Week
                  </h3>
                  <p className="font-body text-text-secondary mb-4">
                    Join special discussions, workshops, and peer support sessions during our campus-wide mental health awareness initiative. Connect with trained peer supporters and access exclusive resources.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm">
                      View Events
                    </Button>
                    <Button variant="ghost" size="sm">
                      Learn More
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <QuickFilters
              activeFilters={activeFilters}
              onFilterChange={handleFilterChange}
              onClearFilters={handleClearFilters}
            />
            
            <TrendingDiscussions
              discussions={trendingDiscussions}
              onDiscussionClick={handleDiscussionClick}
            />
            
            <PeerSupporterPanel
              supporters={peerSupporters}
              onConnectSupporter={handleConnectSupporter}
            />
            
            <CommunityGuidelines />
          </div>
        </div>

        {/* Bottom CTA Section */}
        <div className="mt-12 bg-card border border-border rounded-lg p-8 text-center">
          <div className="max-w-2xl mx-auto">
            <Icon name="Heart" size={48} color="var(--color-primary)" className="mx-auto mb-4" />
            <h3 className="font-heading font-semibold text-2xl text-foreground mb-4">
              Your Voice Matters
            </h3>
            <p className="font-body text-text-secondary mb-6">
              Every shared experience helps build a stronger, more supportive community. Whether you're seeking support or offering encouragement, your participation makes a difference.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                variant="default"
                onClick={() => setShowCreateModal(true)}
                iconName="MessageSquare"
                iconPosition="left"
              >
                Share Your Story
              </Button>
              <Link to="/crisis-support-center">
                <Button variant="outline">
                  Need Immediate Help?
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Create Discussion Modal */}
      <CreateDiscussionModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleCreateDiscussion}
        categories={forumCategories}
      />
      <EmergencyOverlay />
    </div>
  );
};

export default PeerSupportForums;
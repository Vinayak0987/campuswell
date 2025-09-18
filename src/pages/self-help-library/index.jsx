import React, { useState, useEffect } from 'react';

import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import Header from '../../components/ui/Header';
import EmergencyOverlay from '../../components/ui/EmergencyOverlay';

import ResourceCard from './components/ResourceCard';
import FilterToolbar from './components/FilterToolbar';
import FeaturedCarousel from './components/FeaturedCarousel';
import ResourcePreviewModal from './components/ResourcePreviewModal';
import CategoryTabs from './components/CategoryTabs';

const SelfHelpLibrary = () => {
  const [currentLanguage, setCurrentLanguage] = useState('en');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedResource, setSelectedResource] = useState(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const [filters, setFilters] = useState({
    language: 'all',
    contentType: 'all',
    topic: 'all',
    duration: 'all',
    sort: 'relevance'
  });

  // Mock data for featured resources
  const featuredResources = [
    {
      id: 'featured-1',
      title: `Exam Stress Management: A Complete Guide`,
      description: `Learn evidence-based techniques to manage exam anxiety and improve academic performance through mindful preparation strategies.`,
      featuredImage: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&h=400&fit=crop',
      category: 'Academic Wellness',
      duration: 25,
      language: 'English',
      participants: 1250,
      contentType: 'video'
    },
    {
      id: 'featured-2',
      title: `परीक्षा की चिंता से मुक्ति - गाइडेड मेडिटेशन`,
      description: `परीक्षा के दौरान मानसिक शांति पाने के लिए विशेष रूप से डिज़ाइन किया गया ध्यान अभ्यास।`,
      featuredImage: 'https://images.pexels.com/photos/3822622/pexels-photo-3822622.jpeg?w=800&h=400&fit=crop',
      category: 'Mindfulness',
      duration: 15,
      language: 'Hindi',
      participants: 890,
      contentType: 'meditation'
    },
    {
      id: 'featured-3',
      title: `Career Anxiety: Finding Your Path`,
      description: `Navigate career uncertainty with confidence through practical exercises and self-reflection techniques.`,
      featuredImage: 'https://images.pixabay.com/photo/2016/11/29/06/15/adult-1867743_1280.jpg?w=800&h=400&fit=crop',
      category: 'Career Guidance',
      duration: 30,
      language: 'English',
      participants: 2100,
      contentType: 'article'
    }
  ];

  // Mock data for categories
  const categories = [
    { id: 'all', label: 'All Resources' },
    { id: 'mindfulness', label: 'Mindfulness' },
    { id: 'stress-relief', label: 'Stress Relief' },
    { id: 'sleep', label: 'Sleep & Rest' },
    { id: 'anxiety', label: 'Anxiety Support' },
    { id: 'depression', label: 'Mood Support' },
    { id: 'relationships', label: 'Relationships' },
    { id: 'academic', label: 'Academic Wellness' },
    { id: 'career', label: 'Career Guidance' },
    { id: 'self-care', label: 'Self-Care' }
  ];

  // Mock data for resources
  const mockResources = [
    {
      id: '1',
      title: `5-Minute Morning Meditation for Students`,
      description: `Start your day with clarity and focus through this guided meditation designed specifically for student life.`,
      thumbnail: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
      contentType: 'meditation',
      duration: 5,
      language: 'English',
      tags: ['morning routine', 'focus', 'meditation'],
      category: 'mindfulness',
      rating: 4.8,
      participants: 1520,
      isBookmarked: false,
      isOfflineAvailable: true,
      isDownloaded: false,
      progress: 0,
      fullDescription: `This guided meditation is specifically crafted for students who want to start their day with intention and clarity. Through gentle breathing exercises and mindfulness techniques, you'll learn to center yourself before facing academic challenges.\n\nPerfect for busy schedules, this 5-minute practice can be done anywhere - in your dorm room, before class, or even in a quiet corner of the library.`,
      learningOutcomes: [
        'Develop a consistent morning mindfulness practice','Improve focus and concentration for studies','Reduce morning anxiety and stress','Create mental clarity for decision-making'
      ],
      contentStructure: [
        { title: 'Centering Breath Work', duration: 2, description: 'Basic breathing techniques to ground yourself' },
        { title: 'Body Awareness', duration: 2, description: 'Quick body scan for physical relaxation' },
        { title: 'Intention Setting', duration: 1, description: 'Set positive intentions for the day ahead' }
      ],
      reviews: [
        { author: 'Priya S.', rating: 5, date: '2 days ago', comment: 'This has become part of my daily routine. Really helps me stay calm during exams.' },
        { author: 'Rahul M.', rating: 4, date: '1 week ago', comment: 'Short and effective. Perfect for my busy schedule.' }
      ],
      reviewCount: 156
    },
    {
      id: '2',title: `परीक्षा की तैयारी: तनाव प्रबंधन तकनीकें`,description: `परीक्षा के दौरान तनाव को कम करने और बेहतर प्रदर्शन के लिए व्यावहारिक रणनीतियां सीखें।`,thumbnail: 'https://images.pexels.com/photos/159711/books-bookstore-book-reading-159711.jpeg?w=400&h=300&fit=crop',contentType: 'article',duration: 15,language: 'Hindi',
      tags: ['परीक्षा', 'तनाव', 'अध्ययन'],
      category: 'academic',
      rating: 4.6,
      participants: 890,
      isBookmarked: true,
      isOfflineAvailable: true,
      isDownloaded: true,
      progress: 60,
      fullDescription: `यह लेख उन छात्रों के लिए है जो परीक्षा के दौरान तनाव और चिंता का सामना कर रहे हैं। यहाँ आपको मिलेंगी वैज्ञानिक रूप से सिद्ध तकनीकें जो आपकी मानसिक स्थिति को बेहतर बनाने में मदद करेंगी।\n\nइस गाइड में शामिल हैं समय प्रबंधन, स्वस्थ अध्ययन आदतें, और मानसिक स्वास्थ्य को बनाए रखने के तरीके।`,
      learningOutcomes: [
        'परीक्षा की चिंता को कम करने की तकनीकें','प्रभावी समय प्रबंधन रणनीतियां','स्वस्थ अध्ययन आदतों का विकास','मानसिक दबाव से निपटने के तरीके'
      ],
      contentStructure: [
        { title: 'तनाव की पहचान', duration: 5, description: 'परीक्षा तनाव के लक्षणों को समझना' },
        { title: 'श्वास तकनीकें', duration: 5, description: 'तुरंत राहत के लिए सांस की एक्सरसाइज' },
        { title: 'अध्ययन योजना', duration: 5, description: 'व्यवस्थित अध्ययन के लिए रणनीति बनाना' }
      ],
      reviews: [
        { author: 'अनिता शर्मा', rating: 5, date: '3 days ago', comment: 'बहुत उपयोगी जानकारी। परीक्षा में बहुत मदद मिली।' },
        { author: 'विकास कुमार', rating: 4, date: '1 week ago', comment: 'सरल भाषा में अच्छी तकनीकें बताई गई हैं।' }
      ],
      reviewCount: 203
    },
    {
      id: '3',
      title: `Deep Breathing for Anxiety Relief`,
      description: `Learn powerful breathing techniques to manage anxiety and panic attacks in real-time situations.`,
      thumbnail: 'https://images.pixabay.com/photo/2017/03/26/21/54/yoga-2176668_1280.jpg?w=400&h=300&fit=crop',contentType: 'breathing',duration: 10,language: 'English',
      tags: ['anxiety', 'breathing', 'panic attacks'],
      category: 'anxiety',rating: 4.9,participants: 2340,isBookmarked: false,isOfflineAvailable: true,isDownloaded: false,progress: 0,fullDescription: `This comprehensive breathing exercise guide teaches you evidence-based techniques to manage anxiety and panic attacks. You'll learn the 4-7-8 breathing method, box breathing, and other proven techniques that can be used anywhere, anytime.\n\nThese exercises are particularly helpful during high-stress situations like presentations, exams, or social interactions.`,
      learningOutcomes: [
        'Master the 4-7-8 breathing technique',
        'Learn box breathing for immediate calm',
        'Understand the science behind breath work',
        'Develop tools for panic attack management'
      ],
      contentStructure: [
        { title: 'Understanding Anxiety Response', duration: 3, description: 'How breathing affects your nervous system' },
        { title: '4-7-8 Technique Practice', duration: 4, description: 'Step-by-step guided practice' },
        { title: 'Box Breathing Method', duration: 3, description: 'Advanced technique for deeper calm' }
      ],
      reviews: [
        { author: 'Sarah K.', rating: 5, date: '1 day ago', comment: 'This literally saved me during my panic attack. Thank you!' },
        { author: 'Michael R.', rating: 5, date: '4 days ago', comment: 'Simple yet incredibly effective. I use this daily now.' }
      ],
      reviewCount: 421
    },
    {
      id: '4',
      title: `Sleep Better: Night Routine for Students`,
      description: `Establish healthy sleep habits with this comprehensive guide to better rest and recovery.`,
      thumbnail: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?w=400&h=300&fit=crop',
      contentType: 'video',
      duration: 20,
      language: 'English',
      tags: ['sleep', 'routine', 'recovery'],
      category: 'sleep',
      rating: 4.7,
      participants: 1680,
      isBookmarked: false,
      isOfflineAvailable: true,
      isDownloaded: false,
      progress: 25,
      fullDescription: `Quality sleep is crucial for academic performance and mental health. This video guide walks you through creating an optimal sleep environment and establishing routines that promote deep, restorative sleep.\n\nLearn about sleep hygiene, the impact of screen time, and practical tips for better sleep quality even in dorm settings.`,
      learningOutcomes: [
        'Create an optimal sleep environment',
        'Establish consistent sleep routines',
        'Understand sleep hygiene principles',
        'Manage screen time for better sleep'
      ],
      contentStructure: [
        { title: 'Sleep Science Basics', duration: 5, description: 'Understanding sleep cycles and importance' },
        { title: 'Creating Your Environment', duration: 8, description: 'Optimizing your space for sleep' },
        { title: 'Evening Routine Design', duration: 7, description: 'Building habits for better sleep' }
      ],
      reviews: [
        { author: 'Emma L.', rating: 5, date: '2 days ago', comment: 'My sleep quality improved dramatically after following this guide.' },
        { author: 'David P.', rating: 4, date: '1 week ago', comment: 'Great practical tips that actually work in a dorm setting.' }
      ],
      reviewCount: 298
    },
    {
      id: '5',
      title: `Building Healthy Relationships in College`,
      description: `Navigate friendships, romantic relationships, and social connections with confidence and authenticity.`,
      thumbnail: 'https://images.pexels.com/photos/1157394/pexels-photo-1157394.jpeg?w=400&h=300&fit=crop',
      contentType: 'article',
      duration: 25,
      language: 'English',
      tags: ['relationships', 'social skills', 'communication'],
      category: 'relationships',
      rating: 4.5,
      participants: 1120,
      isBookmarked: true,
      isOfflineAvailable: false,
      isDownloaded: false,
      progress: 0,
      fullDescription: `College is a time of significant social growth and relationship building. This comprehensive guide helps you navigate the complexities of forming meaningful connections while maintaining your authentic self.\n\nCover topics include setting boundaries, effective communication, dealing with conflict, and building lasting friendships.`,
      learningOutcomes: [
        'Develop effective communication skills',
        'Learn to set healthy boundaries',
        'Navigate conflict resolution',
        'Build authentic, lasting relationships'
      ],
      contentStructure: [
        { title: 'Understanding Relationship Dynamics', duration: 8, description: 'The psychology of college relationships' },
        { title: 'Communication Essentials', duration: 10, description: 'Active listening and expressing yourself' },
        { title: 'Boundary Setting', duration: 7, description: 'Maintaining healthy limits in relationships' }
      ],
      reviews: [
        { author: 'Jessica M.', rating: 5, date: '3 days ago', comment: 'This helped me understand why some of my relationships were struggling.' },
        { author: 'Alex T.', rating: 4, date: '5 days ago', comment: 'Good insights on communication. Wish I had read this earlier.' }
      ],
      reviewCount: 187
    },
    {
      id: '6',
      title: `Career Planning: Overcoming Decision Paralysis`,
      description: `Break through career uncertainty with structured decision-making frameworks and self-discovery exercises.`,
      thumbnail: 'https://images.pixabay.com/photo/2015/07/17/22/43/student-849825_1280.jpg?w=400&h=300&fit=crop',
      contentType: 'exercise',
      duration: 35,
      language: 'English',
      tags: ['career', 'decision making', 'planning'],
      category: 'career',
      rating: 4.8,
      participants: 950,
      isBookmarked: false,
      isOfflineAvailable: true,
      isDownloaded: false,
      progress: 0,
      fullDescription: `Career decisions can feel overwhelming, especially when facing multiple options or uncertainty about your interests. This interactive exercise series guides you through proven frameworks for career exploration and decision-making.\n\nIncludes personality assessments, values clarification exercises, and practical steps for career exploration.`,
      learningOutcomes: [
        'Identify your core values and interests',
        'Use decision-making frameworks effectively',
        'Explore career options systematically',
        'Create actionable career development plans'
      ],
      contentStructure: [
        { title: 'Self-Assessment Tools', duration: 15, description: 'Discover your strengths and interests' },
        { title: 'Decision Framework', duration: 10, description: 'Structured approach to career choices' },
        { title: 'Action Planning', duration: 10, description: 'Creating your career roadmap' }
      ],
      reviews: [
        { author: 'Neha P.', rating: 5, date: '1 day ago', comment: 'Finally have clarity on my career direction. The exercises were eye-opening.' },
        { author: 'James W.', rating: 5, date: '6 days ago', comment: 'Systematic approach that really works. Highly recommend.' }
      ],
      reviewCount: 142
    }
  ];

  // Resource counts by category
  const resourceCounts = {
    'all': mockResources?.length,
    'mindfulness': mockResources?.filter(r => r?.category === 'mindfulness')?.length,
    'stress-relief': mockResources?.filter(r => r?.tags?.some(tag => tag?.includes('stress') || tag?.includes('तनाव')))?.length,
    'sleep': mockResources?.filter(r => r?.category === 'sleep')?.length,
    'anxiety': mockResources?.filter(r => r?.category === 'anxiety')?.length,
    'depression': mockResources?.filter(r => r?.tags?.some(tag => tag?.includes('mood') || tag?.includes('depression')))?.length,
    'relationships': mockResources?.filter(r => r?.category === 'relationships')?.length,
    'academic': mockResources?.filter(r => r?.category === 'academic')?.length,
    'career': mockResources?.filter(r => r?.category === 'career')?.length,
    'self-care': mockResources?.filter(r => r?.tags?.some(tag => tag?.includes('self-care') || tag?.includes('routine')))?.length
  };

  useEffect(() => {
    const savedLanguage = localStorage.getItem('campuswell-language') || 'en';
    setCurrentLanguage(savedLanguage);
  }, []);

  const handleResourceSelect = (resource) => {
    setSelectedResource(resource);
    setIsPreviewOpen(true);
  };

  const handleResourceStart = (resource) => {
    setIsPreviewOpen(false);
    // Navigate to resource content or start playback
    console.log('Starting resource:', resource?.title);
  };

  const handleBookmark = (resourceId, isBookmarked) => {
    console.log('Bookmark toggled:', resourceId, isBookmarked);
    // Update bookmark status in backend
  };

  const handleDownload = async (resourceId) => {
    console.log('Downloading resource:', resourceId);
    // Implement offline download functionality
    await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate download
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
  };

  const handleCategoryChange = (categoryId) => {
    setActiveCategory(categoryId);
  };

  // Filter resources based on current filters
  const filteredResources = mockResources?.filter(resource => {
    // Category filter
    if (activeCategory !== 'all' && resource?.category !== activeCategory) {
      // Special handling for some categories
      if (activeCategory === 'stress-relief' && !resource?.tags?.some(tag => tag?.includes('stress') || tag?.includes('तनाव'))) {
        return false;
      } else if (activeCategory === 'depression' && !resource?.tags?.some(tag => tag?.includes('mood') || tag?.includes('depression'))) {
        return false;
      } else if (activeCategory === 'self-care' && !resource?.tags?.some(tag => tag?.includes('self-care') || tag?.includes('routine'))) {
        return false;
      } else if (!['stress-relief', 'depression', 'self-care']?.includes(activeCategory)) {
        return false;
      }
    }

    // Language filter
    if (filters?.language !== 'all') {
      const languageMap = {
        'english': 'English',
        'hindi': 'Hindi',
        'tamil': 'Tamil',
        'telugu': 'Telugu',
        'bengali': 'Bengali',
        'marathi': 'Marathi'
      };
      if (resource?.language !== languageMap?.[filters?.language]) return false;
    }

    // Content type filter
    if (filters?.contentType !== 'all' && resource?.contentType !== filters?.contentType) return false;

    // Topic filter
    if (filters?.topic !== 'all') {
      const topicKeywords = {
        'exam-stress': ['exam', 'परीक्षा', 'stress', 'तनाव'],
        'family-pressure': ['family', 'pressure', 'परिवार'],
        'career-anxiety': ['career', 'job', 'करियर'],
        'relationship': ['relationship', 'social', 'रिश्ते'],
        'self-esteem': ['confidence', 'self-esteem', 'आत्मविश्वास'],
        'sleep': ['sleep', 'rest', 'नींद'],
        'social-anxiety': ['social', 'anxiety', 'सामाजिक'],
        'depression': ['depression', 'mood', 'अवसाद'],
        'mindfulness': ['meditation', 'mindfulness', 'ध्यान']
      };
      
      const keywords = topicKeywords?.[filters?.topic] || [];
      if (!keywords?.some(keyword => 
        resource?.tags?.some(tag => tag?.toLowerCase()?.includes(keyword?.toLowerCase())) ||
        resource?.title?.toLowerCase()?.includes(keyword?.toLowerCase()) ||
        resource?.description?.toLowerCase()?.includes(keyword?.toLowerCase())
      )) return false;
    }

    // Duration filter
    if (filters?.duration !== 'all') {
      const [min, max] = filters?.duration?.split('-')?.map(Number);
      if (max) {
        if (resource?.duration < min || resource?.duration > max) return false;
      } else if (filters?.duration === '60+') {
        if (resource?.duration < 60) return false;
      }
    }

    // Search query
    if (searchQuery) {
      const query = searchQuery?.toLowerCase();
      if (
        !resource?.title?.toLowerCase()?.includes(query) &&
        !resource?.description?.toLowerCase()?.includes(query) &&
        !resource?.tags?.some(tag => tag?.toLowerCase()?.includes(query))
      ) return false;
    }

    return true;
  });

  // Sort filtered resources
  const sortedResources = [...filteredResources]?.sort((a, b) => {
    switch (filters?.sort) {
      case 'newest':
        return new Date(b.createdAt || '2024-01-01') - new Date(a.createdAt || '2024-01-01');
      case 'popular':
        return b?.participants - a?.participants;
      case 'duration-asc':
        return a?.duration - b?.duration;
      case 'duration-desc':
        return b?.duration - a?.duration;
      case 'relevance':
      default:
        return b?.rating - a?.rating;
    }
  });

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mb-20 lg:mb-0">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
              <Icon name="BookOpen" size={24} color="var(--color-primary)" />
            </div>
            <div>
              <h1 className="font-heading font-semibold text-2xl lg:text-3xl text-foreground">
                Self-Help Library
              </h1>
              <p className="font-body text-text-secondary">
                Culturally-grounded mental health resources in multiple languages
              </p>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-card border border-border rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <Icon name="FileText" size={20} color="var(--color-primary)" />
                <div>
                  <div className="font-heading font-semibold text-lg text-foreground">
                    {mockResources?.length}
                  </div>
                  <div className="font-caption text-sm text-text-secondary">Resources</div>
                </div>
              </div>
            </div>
            <div className="bg-card border border-border rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <Icon name="Globe" size={20} color="var(--color-accent)" />
                <div>
                  <div className="font-heading font-semibold text-lg text-foreground">6</div>
                  <div className="font-caption text-sm text-text-secondary">Languages</div>
                </div>
              </div>
            </div>
            <div className="bg-card border border-border rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <Icon name="Users" size={20} color="var(--color-success)" />
                <div>
                  <div className="font-heading font-semibold text-lg text-foreground">8.9K</div>
                  <div className="font-caption text-sm text-text-secondary">Students Helped</div>
                </div>
              </div>
            </div>
            <div className="bg-card border border-border rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <Icon name="Download" size={20} color="var(--color-warning)" />
                <div>
                  <div className="font-heading font-semibold text-lg text-foreground">
                    {mockResources?.filter(r => r?.isOfflineAvailable)?.length}
                  </div>
                  <div className="font-caption text-sm text-text-secondary">Offline Ready</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Featured Content Carousel */}
        <FeaturedCarousel 
          featuredResources={featuredResources}
          onResourceSelect={handleResourceSelect}
        />

        {/* Category Tabs */}
        <CategoryTabs
          categories={categories}
          activeCategory={activeCategory}
          onCategoryChange={handleCategoryChange}
          resourceCounts={resourceCounts}
        />

        {/* Filter Toolbar */}
        <FilterToolbar
          filters={filters}
          onFilterChange={handleFilterChange}
          onSearch={handleSearch}
          searchQuery={searchQuery}
          totalResults={sortedResources?.length}
        />

        {/* Resources Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
          {sortedResources?.map((resource) => (
            <ResourceCard
              key={resource?.id}
              resource={resource}
              onBookmark={handleBookmark}
              onPreview={handleResourceSelect}
              onDownload={handleDownload}
            />
          ))}
        </div>

        {/* Empty State */}
        {sortedResources?.length === 0 && (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Icon name="Search" size={32} color="var(--color-text-secondary)" />
            </div>
            <h3 className="font-heading font-medium text-lg text-foreground mb-2">
              No resources found
            </h3>
            <p className="font-body text-text-secondary mb-4">
              Try adjusting your filters or search terms to find what you're looking for.
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery('');
                setFilters({
                  language: 'all',
                  contentType: 'all',
                  topic: 'all',
                  duration: 'all',
                  sort: 'relevance'
                });
                setActiveCategory('all');
              }}
            >
              Clear All Filters
            </Button>
          </div>
        )}

        {/* Load More Button */}
        {sortedResources?.length > 0 && sortedResources?.length >= 12 && (
          <div className="text-center">
            <Button variant="outline" size="lg">
              Load More Resources
            </Button>
          </div>
        )}
      </main>

      {/* Resource Preview Modal */}
      <ResourcePreviewModal
        resource={selectedResource}
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        onStart={handleResourceStart}
        onBookmark={handleBookmark}
      />
      <EmergencyOverlay />
    </div>
  );
};

export default SelfHelpLibrary;
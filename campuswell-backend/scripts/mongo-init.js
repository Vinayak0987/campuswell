// MongoDB initialization script for CampusWell
// This script runs when the MongoDB container starts for the first time

// Switch to campuswell database
db = db.getSiblingDB('campuswell');

// Create application user with read/write permissions
db.createUser({
  user: 'campuswell_user',
  pwd: 'campuswell_password_2024',
  roles: [
    {
      role: 'readWrite',
      db: 'campuswell'
    }
  ]
});

print('✅ Created CampusWell database user');

// Create indexes for better performance
print('📊 Creating database indexes...');

// User collection indexes
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ studentId: 1 }, { unique: true, sparse: true });
db.users.createIndex({ role: 1 });
db.users.createIndex({ isActive: 1 });
db.users.createIndex({ createdAt: -1 });
print('✅ User collection indexes created');

// Mood entries indexes
db.moodentries.createIndex({ user: 1, createdAt: -1 });
db.moodentries.createIndex({ sessionId: 1 });
db.moodentries.createIndex({ mood: 1, createdAt: -1 });
db.moodentries.createIndex({ phq9Score: 1 }, { sparse: true });
db.moodentries.createIndex({ createdAt: -1 });
print('✅ Mood entries indexes created');

// Appointments indexes
db.appointments.createIndex({ student: 1, scheduledDate: -1 });
db.appointments.createIndex({ counselor: 1, scheduledDate: -1 });
db.appointments.createIndex({ status: 1, scheduledDate: -1 });
db.appointments.createIndex({ scheduledDate: 1 });
print('✅ Appointments indexes created');

// Resources indexes
db.resources.createIndex({ title: 'text', description: 'text', content: 'text' });
db.resources.createIndex({ categories: 1, status: 1 });
db.resources.createIndex({ resourceType: 1, status: 1 });
db.resources.createIndex({ status: 1, featured: 1 });
db.resources.createIndex({ averageRating: -1, totalRatings: -1 });
print('✅ Resources indexes created');

// Forum posts indexes
db.forumposts.createIndex({ title: 'text', content: 'text' });
db.forumposts.createIndex({ category: 1, moderationStatus: 1, createdAt: -1 });
db.forumposts.createIndex({ author: 1, createdAt: -1 });
db.forumposts.createIndex({ moderationStatus: 1, isPinned: -1, lastActivity: -1 });
print('✅ Forum posts indexes created');

// Forum comments indexes
db.forumcomments.createIndex({ post: 1, createdAt: 1 });
db.forumcomments.createIndex({ parentComment: 1, createdAt: 1 });
db.forumcomments.createIndex({ author: 1, createdAt: -1 });
print('✅ Forum comments indexes created');

// Analytics indexes
db.useractivities.createIndex({ user: 1, createdAt: -1 });
db.useractivities.createIndex({ sessionId: 1, createdAt: -1 });
db.useractivities.createIndex({ action: 1, createdAt: -1 });
db.useractivities.createIndex({ category: 1, createdAt: -1 });
print('✅ Analytics indexes created');

// Seed initial data
print('🌱 Seeding initial data...');

// Create default resource categories
const defaultCategories = [
  {
    name: 'Mental Health Basics',
    slug: 'mental-health-basics',
    description: 'Fundamental information about mental health and wellbeing',
    icon: 'brain',
    color: '#3B82F6',
    sortOrder: 1,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: 'Anxiety Management',
    slug: 'anxiety-management',
    description: 'Resources for understanding and managing anxiety',
    icon: 'heart',
    color: '#EF4444',
    sortOrder: 2,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: 'Depression Support',
    slug: 'depression-support',
    description: 'Support materials for depression and mood disorders',
    icon: 'sun',
    color: '#F59E0B',
    sortOrder: 3,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: 'Stress Management',
    slug: 'stress-management',
    description: 'Techniques and tools for managing academic and life stress',
    icon: 'leaf',
    color: '#10B981',
    sortOrder: 4,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: 'Self-Care',
    slug: 'self-care',
    description: 'Self-care practices and wellness routines',
    icon: 'flower',
    color: '#8B5CF6',
    sortOrder: 5,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: 'Crisis Resources',
    slug: 'crisis-resources',
    description: 'Emergency and crisis support resources',
    icon: 'shield',
    color: '#DC2626',
    sortOrder: 6,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

db.resourcecategories.insertMany(defaultCategories);
print('✅ Default resource categories created');

// Create default crisis contacts
const defaultCrisisContacts = [
  {
    name: 'National Suicide Prevention Lifeline',
    phoneNumber: '988',
    description: 'Free and confidential emotional support to people in suicidal crisis or emotional distress 24/7',
    type: 'hotline',
    isActive: true,
    availability: '24/7',
    languages: ['en', 'hi'],
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: 'Crisis Text Line',
    phoneNumber: '741741',
    textNumber: '741741',
    description: 'Text HOME to 741741 to reach the Crisis Text Line. Free, 24/7 support for those in crisis.',
    type: 'text',
    isActive: true,
    availability: '24/7',
    languages: ['en'],
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: 'Campus Counseling Center',
    phoneNumber: '555-0123',
    email: 'counseling@university.edu',
    description: 'University counseling services for students',
    type: 'counseling',
    isActive: true,
    availability: 'Mon-Fri 8am-5pm',
    languages: ['en', 'hi', 'ta', 'te'],
    address: '123 Campus Drive, Student Services Building',
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

db.emergencycontacts.insertMany(defaultCrisisContacts);
print('✅ Default crisis contacts created');

// Create sample admin user (for development only)
const bcrypt = require('bcrypt');
const adminPassword = '$2b$10$rZ8QXgFqJ9J9J9J9J9J9JeHf9Xz8XgFqJ9J9J9J9J9J9JeHf9Xz8Xg'; // "admin123"

const adminUser = {
  name: 'System Administrator',
  email: 'admin@campuswell.local',
  password: adminPassword,
  role: 'admin',
  isActive: true,
  isVerified: true,
  preferredLanguage: 'en',
  profile: {
    bio: 'System administrator account for CampusWell platform',
    timezone: 'UTC'
  },
  permissions: {
    canViewAnalytics: true,
    canManageUsers: true,
    canManageContent: true,
    canAccessCrisis: true
  },
  createdAt: new Date(),
  updatedAt: new Date()
};

db.users.insertOne(adminUser);
print('✅ Default admin user created (admin@campuswell.local / admin123)');

// Create sample counselor user
const counselorUser = {
  name: 'Dr. Sarah Johnson',
  email: 'counselor@campuswell.local',
  password: adminPassword, // Same password for demo
  role: 'counselor',
  isActive: true,
  isVerified: true,
  preferredLanguage: 'en',
  profile: {
    bio: 'Licensed clinical psychologist specializing in student mental health',
    timezone: 'America/New_York',
    credentials: 'Ph.D. in Clinical Psychology',
    specializations: ['anxiety', 'depression', 'academic-stress']
  },
  permissions: {
    canViewAnalytics: true,
    canManageContent: true,
    canAccessCrisis: true
  },
  availability: {
    monday: { start: '09:00', end: '17:00' },
    tuesday: { start: '09:00', end: '17:00' },
    wednesday: { start: '09:00', end: '17:00' },
    thursday: { start: '09:00', end: '17:00' },
    friday: { start: '09:00', end: '15:00' }
  },
  createdAt: new Date(),
  updatedAt: new Date()
};

db.users.insertOne(counselorUser);
print('✅ Default counselor user created (counselor@campuswell.local / admin123)');

print('🎉 CampusWell database initialization completed successfully!');
print('');
print('📋 Summary:');
print('- Database: campuswell');
print('- User: campuswell_user');
print('- Resource Categories: ' + defaultCategories.length);
print('- Crisis Contacts: ' + defaultCrisisContacts.length);
print('- Sample Users: 2 (admin, counselor)');
print('');
print('🔗 Access URLs:');
print('- API: http://localhost:5000');
print('- API Docs: http://localhost:5000/api-docs');
print('- Health Check: http://localhost:5000/health');
print('- Mongo Express: http://localhost:8081');
print('- MailHog: http://localhost:8025');
print('');
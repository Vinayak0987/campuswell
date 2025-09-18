# CampusWell Backend API 🏥

A comprehensive mental health support platform for universities and educational institutions. Built with Node.js, Express, MongoDB, and Redis.

## 🌟 Features

### 🔐 Authentication & Authorization
- JWT-based authentication with refresh tokens
- Role-based access control (Student, Counselor, Admin)
- Anonymous session support for mood tracking
- Multi-factor authentication support
- Password reset and email verification

### 🧠 Mental Health Features
- **Mood Tracking**: Anonymous daily mood check-ins with trends
- **PHQ-9 Assessment**: Depression screening with risk assessment
- **Appointment Booking**: Schedule counseling sessions with availability management
- **Crisis Support**: 24/7 emergency contacts and crisis intervention
- **Peer Forum**: Moderated community support with voting and reporting
- **Resource Library**: Curated self-help content with personalization

### 📊 Analytics & Insights
- Real-time dashboard analytics for administrators
- Mental health trends and wellness insights
- User engagement metrics and retention analysis
- Feature usage analytics with demographic breakdowns
- Automated crisis alerts and intervention tracking

### 🌐 Multilingual Support
- Native support for English, Hindi, Tamil, and Telugu
- Automatic language detection from headers
- User-preferred language settings
- Localized content and error messages

### 🛡️ Security & Privacy
- GDPR-compliant data handling
- Encrypted sensitive data storage
- Rate limiting and DDoS protection
- Comprehensive audit logging
- Anonymous data collection options

## 🚀 Quick Start

### Prerequisites
- Node.js 18.x or higher
- MongoDB 7.0 or higher
- Redis 7.x (optional, for session storage)
- Docker & Docker Compose (recommended)

### Option 1: Docker Development Setup (Recommended)

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd campuswell-backend
   ```

2. **Start all services with Docker Compose**
   ```bash
   # Start development environment
   docker-compose up -d

   # View logs
   docker-compose logs -f campuswell-api

   # Start with admin tools (MongoDB Express, Redis Commander)
   docker-compose --profile tools up -d
   ```

3. **Access the services**
   - API: http://localhost:5000
   - API Documentation: http://localhost:5000/api-docs
   - Health Check: http://localhost:5000/health
   - MongoDB Express: http://localhost:8081 (admin/campuswell2024)
   - MailHog (Email Testing): http://localhost:8025
   - Redis Commander: http://localhost:8082

### Option 2: Local Development Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Start MongoDB and Redis locally**
   ```bash
   # MongoDB
   mongod --dbpath /path/to/db

   # Redis (optional)
   redis-server
   ```

4. **Initialize the database**
   ```bash
   npm run seed
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

## 📁 Project Structure

```
campuswell-backend/
├── src/
│   ├── controllers/         # Request handlers
│   │   ├── authController.js
│   │   ├── moodController.js
│   │   ├── appointmentController.js
│   │   ├── resourceController.js
│   │   ├── forumController.js
│   │   ├── crisisController.js
│   │   └── analyticsController.js
│   ├── models/              # Database schemas
│   │   ├── User.js
│   │   ├── Mood.js
│   │   ├── Appointment.js
│   │   ├── ResourceLibrary.js
│   │   ├── Forum.js
│   │   ├── Crisis.js
│   │   └── Analytics.js
│   ├── routes/              # API routes
│   ├── middleware/          # Custom middleware
│   ├── utils/               # Utility functions
│   │   ├── catchAsync.js
│   │   ├── appError.js
│   │   └── i18n.js
│   ├── config/              # Configuration files
│   ├── translations/        # Language files
│   └── server.js            # Application entry point
├── scripts/                 # Database and deployment scripts
├── docs/                    # Additional documentation
├── tests/                   # Test files
├── docker-compose.yml       # Docker configuration
├── Dockerfile              # Container definition
└── README.md
```

## 🔧 API Endpoints

### Authentication
```bash
POST /api/auth/register          # User registration
POST /api/auth/login             # User login
POST /api/auth/logout            # User logout
POST /api/auth/refresh-token     # Refresh JWT token
POST /api/auth/forgot-password   # Password reset request
POST /api/auth/reset-password    # Password reset confirmation
GET  /api/auth/verify-email      # Email verification
```

### Mood Tracking
```bash
POST /api/mood/checkin          # Daily mood check-in
GET  /api/mood/history          # Mood history
GET  /api/mood/insights         # Mood insights and trends
POST /api/mood/phq9             # PHQ-9 depression assessment
GET  /api/mood/analytics        # Mood analytics (admin)
```

### Appointments
```bash
GET  /api/appointments          # Get user appointments
POST /api/appointments          # Book new appointment
PUT  /api/appointments/:id      # Update appointment
DELETE /api/appointments/:id    # Cancel appointment
GET  /api/appointments/counselors # Available counselors
GET  /api/appointments/availability # Check availability
```

### Resources
```bash
GET  /api/resources             # Get resources with filters
GET  /api/resources/:id         # Get single resource
POST /api/resources             # Create resource (admin)
PUT  /api/resources/:id         # Update resource
DELETE /api/resources/:id       # Delete resource
GET  /api/resources/categories  # Get resource categories
GET  /api/resources/featured    # Get featured content
GET  /api/resources/search      # Advanced search
```

### Forum
```bash
GET  /api/forum/posts           # Get forum posts
POST /api/forum/posts           # Create post
GET  /api/forum/posts/:id       # Get single post
PUT  /api/forum/posts/:id       # Update post
DELETE /api/forum/posts/:id     # Delete post
POST /api/forum/posts/:id/vote  # Vote on post
GET  /api/forum/posts/:postId/comments # Get comments
POST /api/forum/posts/:postId/comments # Create comment
POST /api/forum/report          # Report content
```

### Crisis Support
```bash
GET  /api/crisis/contacts       # Emergency contacts
POST /api/crisis/report         # Report crisis
GET  /api/crisis/resources      # Crisis resources
GET  /api/crisis/guidelines     # Response guidelines (staff)
```

### Analytics
```bash
POST /api/analytics/track       # Track user activity
GET  /api/analytics/dashboard   # Dashboard overview (admin)
GET  /api/analytics/wellness-trends # Mental health trends
GET  /api/analytics/feature-usage   # Feature usage stats
GET  /api/analytics/engagement      # User engagement metrics
GET  /api/analytics/export          # Export analytics data
```

## 🌍 Internationalization

The platform supports multiple languages with automatic detection:

### Supported Languages
- **English** (en) - Default
- **Hindi** (hi) - हिंदी
- **Tamil** (ta) - தமிழ்
- **Telugu** (te) - తెలుగు

### Language Detection Priority
1. Query parameter: `?lang=hi`
2. User profile preference
3. Accept-Language header
4. Fallback to English

## 📊 Monitoring & Analytics

### Health Monitoring
```bash
# Health check endpoint
GET /health

# Response
{
  "status": "OK",
  "message": "CampusWell API is running",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "version": "1.0.0"
}
```

### Analytics Dashboard
Access comprehensive analytics at `/api/analytics/dashboard` (admin only):
- User engagement metrics
- Mental health trends
- Feature adoption rates
- Crisis intervention statistics
- Multilingual usage patterns

## 🔒 Environment Variables

```bash
# Application
NODE_ENV=development
PORT=5000

# Database
MONGODB_URI=mongodb://localhost:27017/campuswell

# Authentication
JWT_SECRET=your-jwt-secret-key
JWT_EXPIRE=30d
JWT_REFRESH_SECRET=your-refresh-secret
JWT_REFRESH_EXPIRE=7d

# Crisis Support
CRISIS_HOTLINE_NUMBER=988
CRISIS_TEXT_NUMBER=741741
EMERGENCY_EMAIL=crisis@campuswell.com

# Security
BCRYPT_ROUNDS=12
SESSION_SECRET=your-session-secret
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Analytics
ENABLE_ANALYTICS=true
ANALYTICS_RETENTION_DAYS=365
```

## 🚀 Deployment

### Docker Production Deploy
```bash
# Build production image
docker build --target production -t campuswell-api:latest .

# Run with production compose
docker-compose -f docker-compose.prod.yml up -d
```

### Manual Production Deploy
```bash
# Install production dependencies
npm ci --only=production

# Set production environment
export NODE_ENV=production

# Start with PM2
pm2 start src/server.js --name campuswell-api

# Or start directly
npm start
```

## 📚 API Documentation

Interactive API documentation is available at `/api-docs` when the server is running. The documentation includes:

- Complete endpoint documentation
- Request/response schemas
- Authentication examples
- Error response formats
- Rate limiting information

## 🆘 Support

### Default Test Users (Development)
- **Admin**: admin@campuswell.local / admin123
- **Counselor**: counselor@campuswell.local / admin123

### Getting Help
- 📖 Documentation: `/api-docs`
- 🐛 Issues: GitHub Issues
- 💬 Discussions: GitHub Discussions

### Crisis Support Resources
In production, ensure these are configured with real crisis support services:
- National Suicide Prevention Lifeline: 988
- Crisis Text Line: Text HOME to 741741
- Campus counseling services

## 🔄 Recent Updates

### Version 1.0.0
- ✅ Complete authentication system with JWT
- ✅ Mood tracking with PHQ-9 assessments
- ✅ Appointment booking system
- ✅ Crisis support integration
- ✅ Peer support forum with moderation
- ✅ Resource library with recommendations
- ✅ Comprehensive analytics dashboard
- ✅ Multilingual support (4 languages)
- ✅ Docker containerization
- ✅ Production-ready deployment configs

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new features
5. Ensure all tests pass
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

**Built with ❤️ for student mental health and wellbeing**

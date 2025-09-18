const swaggerJSDoc = require('swagger-jsdoc');
const swaggerUI = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'CampusWell API',
      version: '1.0.0',
      description: 'A comprehensive mental health and wellness platform API for students',
      contact: {
        name: 'CampusWell Support',
        email: 'support@campuswell.app',
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT',
      },
    },
    servers: [
      {
        url: process.env.NODE_ENV === 'production' 
          ? 'https://api.campuswell.app' 
          : `http://localhost:${process.env.PORT || 5000}`,
        description: process.env.NODE_ENV === 'production' ? 'Production server' : 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'User ID',
            },
            firstName: {
              type: 'string',
              description: 'User first name',
            },
            lastName: {
              type: 'string',
              description: 'User last name',
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'User email address',
            },
            studentId: {
              type: 'string',
              description: 'Student ID (optional)',
            },
            role: {
              type: 'string',
              enum: ['student', 'counselor', 'admin'],
              description: 'User role',
            },
            isVerified: {
              type: 'boolean',
              description: 'Email verification status',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Account creation date',
            },
          },
        },
        MoodEntry: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'Mood entry ID',
            },
            sessionId: {
              type: 'string',
              description: 'Session ID for anonymous tracking',
            },
            mood: {
              type: 'string',
              enum: [
                'very-happy', 'happy', 'neutral', 'sad', 'very-sad',
                'anxious', 'stressed', 'overwhelmed', 'calm', 'excited',
                'frustrated', 'lonely', 'angry', 'content', 'worried'
              ],
              description: 'Current mood',
            },
            intensity: {
              type: 'number',
              minimum: 1,
              maximum: 10,
              description: 'Mood intensity on 1-10 scale',
            },
            contexts: {
              type: 'array',
              items: {
                type: 'string',
                enum: [
                  'academic-stress', 'financial-pressure', 'relationship-issues',
                  'family-problems', 'health-concerns', 'social-anxiety',
                  'future-uncertainty', 'time-management', 'peer-pressure',
                  'homesickness', 'identity-issues', 'trauma-related',
                  'substance-use', 'eating-concerns', 'sleep-issues',
                  'work-related', 'other'
                ],
              },
              description: 'Contextual factors affecting mood',
            },
            assessment: {
              type: 'object',
              properties: {
                hasAssessment: {
                  type: 'boolean',
                },
                totalScore: {
                  type: 'number',
                  minimum: 0,
                  maximum: 27,
                },
                severity: {
                  type: 'string',
                  enum: ['minimal', 'mild', 'moderate', 'moderately-severe', 'severe'],
                },
              },
              description: 'PHQ-9 assessment results',
            },
            timestamp: {
              type: 'string',
              format: 'date-time',
              description: 'Entry timestamp',
            },
          },
        },
        Appointment: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'Appointment ID',
            },
            student: {
              type: 'string',
              description: 'Student user ID',
            },
            counselor: {
              type: 'string',
              description: 'Counselor user ID',
            },
            appointmentDate: {
              type: 'string',
              format: 'date-time',
              description: 'Appointment date and time',
            },
            duration: {
              type: 'number',
              minimum: 15,
              maximum: 120,
              description: 'Duration in minutes',
            },
            type: {
              type: 'string',
              enum: ['initial-consultation', 'follow-up', 'crisis-support', 'group-session', 'assessment'],
              description: 'Appointment type',
            },
            format: {
              type: 'string',
              enum: ['in-person', 'video-call', 'phone-call'],
              description: 'Meeting format',
            },
            status: {
              type: 'string',
              enum: ['scheduled', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show', 'rescheduled'],
              description: 'Appointment status',
            },
            reason: {
              type: 'object',
              properties: {
                primary: {
                  type: 'string',
                  enum: [
                    'anxiety', 'depression', 'stress-management', 'academic-concerns',
                    'relationship-issues', 'family-problems', 'grief-loss', 'trauma',
                    'eating-concerns', 'substance-use', 'identity-sexuality',
                    'crisis-support', 'general-wellness', 'other'
                  ],
                },
                description: {
                  type: 'string',
                },
                urgency: {
                  type: 'string',
                  enum: ['low', 'medium', 'high', 'urgent'],
                },
              },
              description: 'Reason for appointment',
            },
          },
        },
        Resource: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'Resource ID',
            },
            title: {
              type: 'string',
              description: 'Resource title',
            },
            description: {
              type: 'string',
              description: 'Resource description',
            },
            category: {
              type: 'string',
              enum: [
                'anxiety-management', 'depression-support', 'stress-reduction',
                'academic-success', 'relationship-skills', 'self-care',
                'mindfulness', 'crisis-resources', 'substance-use',
                'eating-wellness', 'sleep-hygiene', 'time-management',
                'financial-wellness', 'identity-development', 'trauma-recovery',
                'grief-loss', 'general-wellness'
              ],
              description: 'Resource category',
            },
            content: {
              type: 'object',
              properties: {
                type: {
                  type: 'string',
                  enum: ['article', 'video', 'audio', 'interactive', 'worksheet', 'assessment', 'external-link'],
                },
                url: {
                  type: 'string',
                },
                duration: {
                  type: 'number',
                },
              },
              description: 'Resource content information',
            },
            analytics: {
              type: 'object',
              properties: {
                views: {
                  type: 'number',
                },
                averageRating: {
                  type: 'number',
                  minimum: 1,
                  maximum: 5,
                },
                totalRatings: {
                  type: 'number',
                },
              },
              description: 'Resource analytics',
            },
            language: {
              type: 'object',
              properties: {
                primary: {
                  type: 'string',
                  enum: ['en', 'hi', 'ta', 'te'],
                },
              },
              description: 'Language information',
            },
          },
        },
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false,
            },
            error: {
              type: 'string',
              description: 'Error message',
            },
            stack: {
              type: 'string',
              description: 'Error stack trace (development only)',
            },
          },
        },
        Success: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true,
            },
            message: {
              type: 'string',
              description: 'Success message',
            },
            data: {
              type: 'object',
              description: 'Response data',
            },
          },
        },
      },
    },
    tags: [
      {
        name: 'Authentication',
        description: 'User authentication and authorization',
      },
      {
        name: 'Mood Tracking',
        description: 'Anonymous mood check-ins and assessments',
      },
      {
        name: 'Appointments',
        description: 'Counselor appointment booking and management',
      },
      {
        name: 'Resources',
        description: 'Self-help library and resource management',
      },
      {
        name: 'Crisis Support',
        description: 'Emergency crisis support features',
      },
      {
        name: 'Forum',
        description: 'Peer support forum functionality',
      },
      {
        name: 'Analytics',
        description: 'Dashboard analytics and insights',
      },
    ],
  },
  apis: ['./routes/*.js', './models/*.js'], // Path to the API docs
};

const specs = swaggerJSDoc(options);

const setupSwagger = (app) => {
  // Swagger Page
  app.use('/api-docs', swaggerUI.serve, swaggerUI.setup(specs, {
    customSiteTitle: 'CampusWell API Documentation',
    customCss: `
      .topbar-wrapper .link {
        content: url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjQwIiB2aWV3Qm94PSIwIDAgMTAwIDQwIiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgo8dGV4dCB4PSI1IiB5PSIyNSIgZm9udC1mYW1pbHk9IkFyaWFsLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjE2IiBmb250LXdlaWdodD0iYm9sZCIgZmlsbD0iIzE2NzY4NSI+Q2FtcHVzV2VsbDwvdGV4dD4KPHN2Zz4=');
        width: 120px;
        height: auto;
      }
      .swagger-ui .topbar { background-color: #047857; }
      .swagger-ui .info .title { color: #065f46; }
    `,
    swaggerOptions: {
      persistAuthorization: true,
      displayRequestDuration: true,
      filter: true,
      tryItOutEnabled: true,
      requestInterceptor: (req) => {
        // Add any custom request modifications here
        return req;
      },
    },
  }));

  // JSON endpoint
  app.get('/api-docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(specs);
  });

  console.log(`📚 Swagger documentation available at /api-docs`);
};

module.exports = {
  setupSwagger,
  specs,
};
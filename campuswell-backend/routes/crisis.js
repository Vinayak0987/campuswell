const express = require('express');
const rateLimit = require('express-rate-limit');
const { body, query, validationResult } = require('express-validator');
const CrisisResource = require('../models/CrisisResource');
const CrisisIncident = require('../models/CrisisIncident');

const router = express.Router();

// Rate limiting for crisis endpoints
const crisisLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // limit each IP to 20 requests per 15 minutes
  message: {
    error: 'Too many crisis requests, please contact emergency services directly if this is urgent.',
  },
});

/**
 * @swagger
 * components:
 *   schemas:
 *     CrisisReport:
 *       type: object
 *       required:
 *         - type
 *         - description
 *       properties:
 *         type:
 *           type: string
 *           enum: [suicidal-thoughts, self-harm, anxiety-panic, domestic-violence, sexual-assault, substance-abuse, academic-crisis, financial-crisis, family-crisis, other]
 *           description: Type of crisis being reported
 *         severity:
 *           type: string
 *           enum: [low, medium, high, critical]
 *           default: medium
 *           description: Severity level of the crisis
 *         description:
 *           type: string
 *           maxLength: 1000
 *           description: Detailed description of the crisis situation
 *         location:
 *           type: string
 *           description: Current location of the person in crisis
 *         isImmediate:
 *           type: boolean
 *           default: false
 *           description: Whether immediate intervention is needed
 *         contactInfo:
 *           type: object
 *           properties:
 *             name:
 *               type: string
 *             phone:
 *               type: string
 *             email:
 *               type: string
 *             preferredContact:
 *               type: string
 *               enum: [phone, email, text]
 *           description: Contact information for follow-up (optional)
 *         involvesSelf:
 *           type: boolean
 *           default: true
 *           description: Whether the crisis involves the reporter
 *         language:
 *           type: string
 *           enum: [en, hi, ta, te]
 *           default: en
 *           description: Preferred language for communication
 */

/**
 * @swagger
 * /api/crisis/contacts:
 *   get:
 *     summary: Get emergency contacts and crisis hotlines
 *     tags: [Crisis Support]
 *     parameters:
 *       - in: query
 *         name: language
 *         schema:
 *           type: string
 *           enum: [en, hi, ta, te]
 *           default: en
 *         description: Language for contact information
 *     responses:
 *       200:
 *         description: Emergency contacts retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     contacts:
 *                       type: object
 *                       properties:
 *                         national:
 *                           type: object
 *                           properties:
 *                             name:
 *                               type: string
 *                             phone:
 *                               type: string
 *                             description:
 *                               type: string
 *                         campus:
 *                           type: object
 *                         emergency:
 *                           type: object
 *                     language:
 *                       type: string
 *                     lastUpdated:
 *                       type: string
 *                       format: date-time
 */
/**
 * Get crisis resources by type and location
 */
router.get('/resources', [
  crisisLimiter,
  query('type').optional().isIn(['hotline', 'text-line', 'chat', 'emergency', 'app', 'website', 'local-service']),
  query('specialty').optional().isIn(['suicide-prevention', 'mental-health', 'substance-abuse', 'domestic-violence', 'sexual-assault', 'lgbtq', 'veterans', 'youth', 'elderly', 'general-crisis', 'eating-disorders', 'grief', 'trauma', 'depression', 'anxiety']),
  query('country').optional().isString(),
  query('state').optional().isString(),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid query parameters',
        errors: errors.array(),
      });
    }

    const { type, specialty, country, state } = req.query;
    
    // If no database connection, return mock data
    if (!res.locals.dbConnected) {
      const mockResources = [
        {
          _id: '1',
          name: '988 Suicide & Crisis Lifeline',
          type: 'hotline',
          description: '24/7 free and confidential support for people in distress',
          contact: { phone: '988' },
          availability: '24/7',
          specialties: ['suicide-prevention', 'mental-health', 'general-crisis'],
          location: { country: 'US' },
          priority: 10
        },
        {
          _id: '2',
          name: 'Crisis Text Line',
          type: 'text-line',
          description: 'Free 24/7 support via text message',
          contact: { text: '741741' },
          availability: '24/7',
          specialties: ['mental-health', 'general-crisis', 'anxiety'],
          location: { country: 'US' },
          priority: 9
        },
        {
          _id: '3',
          name: 'National Domestic Violence Hotline',
          type: 'hotline',
          description: '24/7 confidential support for domestic violence victims',
          contact: { phone: '1-800-799-7233' },
          availability: '24/7',
          specialties: ['domestic-violence'],
          location: { country: 'US' },
          priority: 10
        }
      ];
      
      let filteredResources = mockResources;
      if (type) filteredResources = filteredResources.filter(r => r.type === type);
      if (specialty) filteredResources = filteredResources.filter(r => r.specialties.includes(specialty));
      
      return res.json({
        success: true,
        resources: filteredResources,
        count: filteredResources.length
      });
    }

    const criteria = {};
    if (type) criteria.type = type;
    if (specialty) criteria.specialty = specialty;
    if (country || state) {
      criteria.location = {};
      if (country) criteria.location.country = country;
      if (state) criteria.location.state = state;
    }

    const resources = await CrisisResource.getResourcesByCriteria(criteria);
    
    res.json({
      success: true,
      resources,
      count: resources.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch crisis resources',
      error: error.message,
    });
  }
});

/**
 * @swagger
 * /api/crisis/report:
 *   post:
 *     summary: Report a crisis situation (anonymous or authenticated)
 *     tags: [Crisis Support]
 *     security:
 *       - bearerAuth: []
 *       - {}
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CrisisReport'
 *     responses:
 *       201:
 *         description: Crisis report submitted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     reportId:
 *                       type: string
 *                     immediateActions:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           action:
 *                             type: string
 *                           contact:
 *                             type: string
 *                           message:
 *                             type: string
 *                           priority:
 *                             type: string
 *                     recommendedContacts:
 *                       type: array
 *                     followUpInstructions:
 *                       type: string
 *       400:
 *         description: Invalid crisis report data
 */
/**
 * Report a crisis incident
 */
router.post('/report', [
  crisisLimiter,
  body('sessionId').isString().isLength({ min: 1, max: 100 }),
  body('type').isIn(['suicide-ideation', 'self-harm', 'mental-health-crisis', 'substance-emergency', 'domestic-violence', 'sexual-assault', 'severe-depression', 'panic-attack', 'psychotic-episode', 'eating-disorder-crisis', 'other']),
  body('severity').isIn(['low', 'medium', 'high', 'critical']),
  body('description').isString().isLength({ min: 10, max: 2000 }),
  body('immediateRisk').optional().isBoolean(),
  body('location').optional().isObject(),
  body('demographics').optional().isObject(),
  body('contactPreference').optional().isIn(['phone', 'text', 'chat', 'email', 'none']),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid crisis report data',
        errors: errors.array(),
      });
    }

    const {
      sessionId, type, severity, description, immediateRisk = false,
      location, demographics, contactPreference = 'none', contactInfo
    } = req.body;

    // If no database connection, return mock response
    if (!res.locals.dbConnected) {
      const mockReportId = `crisis_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      const mockResponse = {
        reportId: mockReportId,
        status: 'received',
        immediateActions: immediateRisk || severity === 'critical' ? [
          {
            action: 'Contact emergency services immediately',
            contact: '911',
            priority: 'critical'
          },
          {
            action: 'Call suicide prevention lifeline',
            contact: '988',
            priority: 'high'
          }
        ] : [
          {
            action: 'Crisis support available',
            contact: 'Crisis Text Line: Text HOME to 741741',
            priority: 'medium'
          }
        ],
        recommendedResources: [
          {
            name: '988 Suicide & Crisis Lifeline',
            contact: '988',
            type: 'phone'
          },
          {
            name: 'Crisis Text Line',
            contact: '741741',
            type: 'text'
          }
        ]
      };

      return res.status(201).json({
        success: true,
        message: 'Crisis report received. Help is available.',
        data: mockResponse
      });
    }

    const incident = new CrisisIncident({
      sessionId,
      type,
      severity,
      description,
      immediateRisk,
      location,
      demographics,
      contactPreference,
      contactInfo,
      metadata: {
        userAgent: req.get('User-Agent'),
        ipAddress: req.ip,
        timestamp: new Date(),
      }
    });

    await incident.save();

    // Get appropriate resources based on incident type
    const resources = await CrisisResource.getResourcesByCriteria({
      specialty: type.includes('suicide') ? 'suicide-prevention' : 'mental-health'
    });

    const response = {
      reportId: incident._id,
      status: incident.status,
      immediateActions: incident.needsImmediateAttention() ? [
        {
          action: 'Contact emergency services immediately',
          contact: '911',
          priority: 'critical'
        }
      ] : [],
      recommendedResources: resources.slice(0, 3).map(resource => ({
        name: resource.name,
        contact: resource.contact.phone || resource.contact.text || resource.contact.website,
        type: resource.type
      }))
    };

    res.status(201).json({
      success: true,
      message: 'Crisis report received. Help is available.',
      data: response
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to process crisis report',
      error: error.message,
    });
  }
});

/**
 * @swagger
 * /api/crisis/resources:
 *   get:
 *     summary: Get crisis resources by type
 *     tags: [Crisis Support]
 *     parameters:
 *       - in: query
 *         name: type
 *         required: true
 *         schema:
 *           type: string
 *           enum: [suicidal-thoughts, self-harm, anxiety-panic, domestic-violence, sexual-assault, substance-abuse, academic-crisis, financial-crisis, family-crisis, other]
 *         description: Type of crisis to get resources for
 *       - in: query
 *         name: language
 *         schema:
 *           type: string
 *           enum: [en, hi, ta, te]
 *           default: en
 *         description: Language for resources
 *     responses:
 *       200:
 *         description: Crisis resources retrieved successfully
 *       400:
 *         description: Crisis type is required
 */
/**
 * Get emergency hotlines and immediate contacts
 */
router.get('/hotlines', crisisLimiter, async (req, res) => {
  try {
    const hotlines = [
      {
        name: '988 Suicide & Crisis Lifeline',
        phone: '988',
        description: 'Free, confidential 24/7 support for people in distress',
        availability: '24/7',
        specialty: 'suicide-prevention'
      },
      {
        name: 'Crisis Text Line',
        phone: '741741',
        text: 'Text HOME to 741741',
        description: 'Free 24/7 crisis support via text',
        availability: '24/7',
        specialty: 'general-crisis'
      },
      {
        name: 'National Domestic Violence Hotline',
        phone: '1-800-799-7233',
        description: '24/7 confidential support for domestic violence',
        availability: '24/7',
        specialty: 'domestic-violence'
      },
      {
        name: 'RAINN Sexual Assault Hotline',
        phone: '1-800-656-4673',
        description: '24/7 confidential support for sexual assault survivors',
        availability: '24/7',
        specialty: 'sexual-assault'
      },
      {
        name: 'SAMHSA National Helpline',
        phone: '1-800-662-4357',
        description: '24/7 treatment referral service for substance abuse',
        availability: '24/7',
        specialty: 'substance-abuse'
      }
    ];

    res.json({
      success: true,
      hotlines,
      emergency: {
        name: 'Emergency Services',
        phone: '911',
        description: 'For immediate life-threatening emergencies'
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch hotlines',
      error: error.message,
    });
  }
});

module.exports = router;

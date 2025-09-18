const User = require('../models/User');
const MoodEntry = require('../models/MoodEntry');

// @desc    Get emergency contacts and crisis resources
// @route   GET /api/crisis/contacts
// @access  Public
const getEmergencyContacts = async (req, res, next) => {
  try {
    const { language = 'en' } = req.query;

    // Crisis hotline numbers and resources based on language
    const emergencyContacts = {
      en: {
        national: {
          name: 'National Suicide Prevention Lifeline',
          phone: '988',
          text: '741741',
          description: 'Free and confidential emotional support 24/7',
          website: 'https://suicidepreventionlifeline.org'
        },
        campus: {
          name: 'Campus Counseling Center',
          phone: process.env.CAMPUS_CRISIS_LINE || '(555) 123-4567',
          email: process.env.EMERGENCY_EMAIL || 'crisis@campuswell.local',
          description: 'Campus-based crisis intervention and support',
          location: 'Student Services Building, Room 200',
          hours: 'Monday-Friday: 8AM-8PM, Weekend: 10AM-6PM'
        },
        emergency: {
          name: 'Emergency Services',
          phone: '911',
          description: 'For immediate life-threatening emergencies'
        },
        additional: [
          {
            name: 'Crisis Text Line',
            contact: 'Text HOME to 741741',
            description: 'Free, 24/7 crisis support via text message'
          },
          {
            name: 'National Sexual Assault Hotline',
            phone: '1-800-656-4673',
            description: 'Free, confidential support for sexual assault survivors'
          }
        ]
      },
      hi: {
        national: {
          name: 'राष्ट्रीय आत्महत्या रोकथाम लाइफलाइन',
          phone: '988',
          text: '741741',
          description: '24/7 मुफ्त और गोपनीय भावनात्मक सहायता',
          website: 'https://suicidepreventionlifeline.org'
        },
        campus: {
          name: 'कैंपस परामर्श केंद्र',
          phone: process.env.CAMPUS_CRISIS_LINE || '(555) 123-4567',
          email: process.env.EMERGENCY_EMAIL || 'crisis@campuswell.local',
          description: 'कैंपस-आधारित संकट हस्तक्षेप और सहायता',
          location: 'छात्र सेवा भवन, कमरा 200',
          hours: 'सोमवार-शुक्रवार: सुबह 8 बजे से रात 8 बजे तक'
        },
        emergency: {
          name: 'आपातकालीन सेवाएं',
          phone: '911',
          description: 'तत्काल जीवन-घातक आपातकाल के लिए'
        }
      }
    };

    const contacts = emergencyContacts[language] || emergencyContacts.en;

    res.status(200).json({
      success: true,
      message: 'Emergency contacts retrieved successfully',
      data: {
        contacts,
        language,
        lastUpdated: new Date(),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Report a crisis situation
// @route   POST /api/crisis/report
// @access  Public (with optional authentication)
const reportCrisis = async (req, res, next) => {
  try {
    const {
      type,
      severity = 'medium',
      description,
      location,
      isImmediate = false,
      contactInfo,
      involvesSelf = true,
      language = 'en'
    } = req.body;

    // Validation
    if (!type || !description) {
      return res.status(400).json({
        success: false,
        error: 'Crisis type and description are required',
      });
    }

    // Create crisis report
    const crisisReport = {
      id: `crisis-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      severity,
      description,
      location,
      isImmediate,
      involvesSelf,
      contactInfo,
      reportedBy: req.user ? req.user._id : 'anonymous',
      isAnonymous: !req.user,
      language,
      reportedAt: new Date(),
      status: 'pending',
      ipHash: require('crypto').createHash('sha256').update(req.ip).digest('hex'),
    };

    // Determine immediate response based on severity and type
    let immediateActions = [];
    let recommendedContacts = [];

    if (isImmediate || severity === 'high' || severity === 'critical') {
      immediateActions.push({
        action: 'call-emergency',
        contact: '911',
        message: language === 'hi' ? 'तत्काल 911 पर कॉल करें' : 'Call 911 immediately',
        priority: 'urgent'
      });

      immediateActions.push({
        action: 'campus-security',
        contact: process.env.CAMPUS_SECURITY || '(555) 123-9999',
        message: language === 'hi' ? 'कैंपस सुरक्षा से संपर्क करें' : 'Contact campus security',
        priority: 'high'
      });
    }

    // Add appropriate support contacts
    if (type === 'suicidal-thoughts' || type === 'self-harm') {
      recommendedContacts.push({
        name: language === 'hi' ? 'राष्ट्रीय आत्महत्या रोकथाम लाइफलाइन' : 'National Suicide Prevention Lifeline',
        phone: '988',
        available: '24/7'
      });
    }

    // Campus counseling
    recommendedContacts.push({
      name: language === 'hi' ? 'कैंपस परामर्श केंद्र' : 'Campus Counseling Center',
      phone: process.env.CAMPUS_CRISIS_LINE || '(555) 123-4567',
      email: process.env.EMERGENCY_EMAIL || 'crisis@campuswell.local',
      available: 'Monday-Friday: 8AM-8PM'
    });

    // If user is logged in, create mood entry to track this crisis
    if (req.user) {
      try {
        await MoodEntry.create({
          user: req.user._id,
          sessionId: `crisis-${crisisReport.id}`,
          mood: 'overwhelmed',
          intensity: severity === 'critical' ? 10 : severity === 'high' ? 9 : 8,
          contexts: [type.replace('-', '_'), 'crisis-support'],
          notes: `Crisis reported: ${type}`,
          language,
          isAnonymous: false,
          followUp: {
            crisisSupport: {
              activated: true,
              activatedAt: new Date(),
              supportType: isImmediate ? 'immediate-appointment' : 'hotline'
            }
          },
          timestamp: new Date()
        });
      } catch (moodError) {
        console.error('Error creating crisis mood entry:', moodError);
      }
    }

    res.status(201).json({
      success: true,
      message: language === 'hi' ? 'संकट रिपोर्ट सफलतापूर्वक सबमिट की गई' : 'Crisis report submitted successfully',
      data: {
        reportId: crisisReport.id,
        immediateActions,
        recommendedContacts,
        followUpInstructions: language === 'hi' 
          ? 'एक संकट परामर्शदाता 15 मिनट के भीतर आपसे संपर्क करेगा।'
          : 'A crisis counselor will contact you within 15 minutes.',
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get crisis resources by type
// @route   GET /api/crisis/resources
// @access  Public
const getCrisisResources = async (req, res, next) => {
  try {
    const { type, language = 'en' } = req.query;

    if (!type) {
      return res.status(400).json({
        success: false,
        error: 'Crisis type is required',
      });
    }

    const resources = {
      'suicidal-thoughts': {
        en: [
          {
            title: 'Crisis Text Line',
            description: 'Text HOME to 741741 for immediate support',
            type: 'text',
            contact: '741741'
          },
          {
            title: 'Suicide Prevention Resources',
            description: 'Information and tools for suicide prevention',
            type: 'resource',
            url: 'https://suicidepreventionlifeline.org/help-someone-else/'
          }
        ],
        hi: [
          {
            title: 'संकट टेक्स्ट लाइन',
            description: 'तत्काल सहायता के लिए 741741 पर HOME भेजें',
            type: 'text',
            contact: '741741'
          }
        ]
      },
      'anxiety-panic': {
        en: [
          {
            title: 'Breathing Exercises',
            description: 'Guided breathing techniques for anxiety relief',
            type: 'resource',
            url: '/resources/breathing-exercises'
          }
        ]
      },
      'self-harm': {
        en: [
          {
            title: 'Alternatives to Self-Harm',
            description: 'Healthy coping strategies and alternatives',
            type: 'resource',
            url: '/resources/self-harm-alternatives'
          }
        ]
      }
    };

    const typeResources = resources[type]?.[language] || resources[type]?.['en'] || [];

    res.status(200).json({
      success: true,
      message: 'Crisis resources retrieved successfully',
      data: {
        type,
        language,
        resources: typeResources,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get crisis response guidelines for staff
// @route   GET /api/crisis/guidelines
// @access  Private (counselors and admins only)
const getCrisisGuidelines = async (req, res, next) => {
  try {
    if (req.user.role !== 'counselor' && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Access denied. Counselors and admins only.',
      });
    }

    const guidelines = {
      immediate: {
        title: 'Immediate Crisis Response',
        steps: [
          'Ensure immediate safety of the individual',
          'Contact emergency services (911) if life-threatening',
          'Stay with the person or ensure someone trustworthy does',
          'Contact campus security if on campus',
          'Document the situation briefly'
        ]
      },
      assessment: {
        title: 'Crisis Assessment Protocol',
        factors: [
          'Immediate safety risk',
          'Suicidal ideation or plan',
          'Access to means of harm',
          'Support system availability',
          'Mental health history'
        ]
      },
      followUp: {
        title: 'Follow-up Procedures',
        timeline: {
          immediate: 'Within 15 minutes',
          shortTerm: 'Within 24 hours',
          ongoing: 'Weekly check-ins for 4 weeks'
        }
      }
    };

    res.status(200).json({
      success: true,
      message: 'Crisis guidelines retrieved successfully',
      data: guidelines,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getEmergencyContacts,
  reportCrisis,
  getCrisisResources,
  getCrisisGuidelines,
};
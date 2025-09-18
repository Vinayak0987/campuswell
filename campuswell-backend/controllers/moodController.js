const crypto = require('crypto');
const MoodEntry = require('../models/MoodEntry');
const User = require('../models/User');

// @desc    Submit anonymous mood check-in
// @route   POST /api/mood/checkin
// @access  Public (with optional authentication)
const submitMoodCheckIn = async (req, res, next) => {
  try {
    const {
      mood,
      intensity = 5,
      contexts = [],
      notes,
      assessment,
      location,
      language = 'en'
    } = req.body;

    // Validation
    if (!mood) {
      return res.status(400).json({
        success: false,
        error: 'Mood selection is required',
      });
    }

    // Hash IP address for privacy
    const ipHash = crypto.createHash('sha256').update(req.ip).digest('hex');

    // Create mood entry data
    const moodEntryData = {
      sessionId: req.sessionId,
      mood,
      intensity,
      contexts,
      notes,
      language,
      ipHash,
      userAgent: req.get('User-Agent'),
      timestamp: new Date(),
      isAnonymous: !req.user,
    };

    // Add user if authenticated
    if (req.user) {
      moodEntryData.user = req.user._id;
      moodEntryData.isAnonymous = false;
    }

    // Add location if provided and consent given
    if (location && location.hasLocationConsent) {
      moodEntryData.location = location;
    }

    // Add assessment if provided
    if (assessment && assessment.hasAssessment) {
      moodEntryData.assessment = {
        hasAssessment: true,
        responses: assessment.responses,
        completedAt: new Date(),
      };
    }

    // Create mood entry
    const moodEntry = await MoodEntry.create(moodEntryData);

    // Generate recommendations
    await moodEntry.generateRecommendations();
    await moodEntry.save();

    // Check for crisis indicators
    const isCrisis = moodEntry.assessment?.severity === 'severe' || 
                     moodEntry.assessment?.severity === 'moderately-severe' ||
                     (moodEntry.mood === 'very-sad' && moodEntry.intensity >= 8) ||
                     moodEntry.contexts.includes('trauma-related') ||
                     moodEntry.contexts.includes('substance-use');

    const response = {
      success: true,
      message: 'Mood check-in submitted successfully',
      data: {
        id: moodEntry._id,
        sessionId: moodEntry.sessionId,
        mood: moodEntry.mood,
        intensity: moodEntry.intensity,
        timestamp: moodEntry.timestamp,
        recommendations: moodEntry.recommendations,
        assessment: moodEntry.assessment?.hasAssessment ? {
          totalScore: moodEntry.assessment.totalScore,
          severity: moodEntry.assessment.severity,
        } : null,
        requiresCrisisSupport: isCrisis,
      },
    };

    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
};

// @desc    Get mood history for user or session
// @route   GET /api/mood/history
// @access  Public (with session) / Private (with user)
const getMoodHistory = async (req, res, next) => {
  try {
    const {
      limit = 30,
      skip = 0,
      startDate,
      endDate,
      mood,
      contexts
    } = req.query;

    let filter = {};

    // Authenticated user - get their mood entries
    if (req.user) {
      filter.user = req.user._id;
    } 
    // Anonymous user - get entries for their session
    else if (req.sessionId) {
      filter.sessionId = req.sessionId;
    } else {
      return res.status(400).json({
        success: false,
        error: 'Session ID or authentication required',
      });
    }

    // Date range filter
    if (startDate || endDate) {
      filter.timestamp = {};
      if (startDate) filter.timestamp.$gte = new Date(startDate);
      if (endDate) filter.timestamp.$lte = new Date(endDate);
    }

    // Mood filter
    if (mood) {
      filter.mood = mood;
    }

    // Context filter
    if (contexts) {
      const contextArray = Array.isArray(contexts) ? contexts : [contexts];
      filter.contexts = { $in: contextArray };
    }

    const moodEntries = await MoodEntry.find(filter)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .select('mood intensity contexts timestamp assessment.totalScore assessment.severity recommendations');

    const totalCount = await MoodEntry.countDocuments(filter);

    // Calculate trends
    const moodTrends = await calculateMoodTrends(filter);
    
    res.status(200).json({
      success: true,
      message: 'Mood history retrieved successfully',
      data: {
        entries: moodEntries,
        pagination: {
          current: Math.floor(skip / limit) + 1,
          total: Math.ceil(totalCount / limit),
          totalEntries: totalCount,
          hasNext: skip + limit < totalCount,
          hasPrev: skip > 0,
        },
        trends: moodTrends,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get mood analytics and insights
// @route   GET /api/mood/analytics
// @access  Private (admin/counselor) or own data (student)
const getMoodAnalytics = async (req, res, next) => {
  try {
    const {
      timeframe = 30, // days
      groupBy = 'day', // day, week, month
      includeAnonymous = false
    } = req.query;

    let filter = {
      timestamp: {
        $gte: new Date(Date.now() - timeframe * 24 * 60 * 60 * 1000)
      }
    };

    // Role-based access control
    if (req.user.role === 'student') {
      // Students can only see their own data
      filter.user = req.user._id;
    } else if (req.user.role === 'counselor') {
      // Counselors can see aggregated anonymous data
      if (!includeAnonymous) {
        filter.isAnonymous = false;
      }
    } else if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Insufficient permissions',
      });
    }

    // Get mood distribution
    const moodDistribution = await MoodEntry.getMoodAnalytics(filter);

    // Get trend analysis
    const trendAnalysis = await MoodEntry.getTrendAnalysis(timeframe);

    // Get context analysis
    const contextAnalysis = await getContextAnalysis(filter);

    // Get assessment severity distribution
    const severityDistribution = await getSeverityDistribution(filter);

    // Get crisis indicators
    const crisisIndicators = await getCrisisIndicators(filter);

    res.status(200).json({
      success: true,
      message: 'Mood analytics retrieved successfully',
      data: {
        summary: {
          totalEntries: await MoodEntry.countDocuments(filter),
          timeframe: `${timeframe} days`,
          avgEntriesPerDay: Math.round(await MoodEntry.countDocuments(filter) / timeframe),
        },
        moodDistribution,
        trendAnalysis,
        contextAnalysis,
        severityDistribution,
        crisisIndicators,
        generatedAt: new Date(),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit PHQ-9 assessment
// @route   POST /api/mood/assessment
// @access  Public (with session) / Private (with user)
const submitPHQ9Assessment = async (req, res, next) => {
  try {
    const { responses } = req.body;

    if (!responses || !Array.isArray(responses) || responses.length !== 9) {
      return res.status(400).json({
        success: false,
        error: 'PHQ-9 assessment requires 9 question responses',
      });
    }

    // Validate responses
    for (let i = 0; i < responses.length; i++) {
      const response = responses[i];
      if (!response.question || typeof response.score !== 'number' || response.score < 0 || response.score > 3) {
        return res.status(400).json({
          success: false,
          error: `Invalid response for question ${i + 1}`,
        });
      }
    }

    // Calculate total score
    const totalScore = responses.reduce((sum, response) => sum + response.score, 0);

    // Determine severity
    let severity;
    if (totalScore >= 0 && totalScore <= 4) severity = 'minimal';
    else if (totalScore >= 5 && totalScore <= 9) severity = 'mild';
    else if (totalScore >= 10 && totalScore <= 14) severity = 'moderate';
    else if (totalScore >= 15 && totalScore <= 19) severity = 'moderately-severe';
    else if (totalScore >= 20) severity = 'severe';

    const assessment = {
      hasAssessment: true,
      responses,
      totalScore,
      severity,
      completedAt: new Date(),
    };

    // If this is standalone assessment, create a mood entry
    let moodEntry;
    if (req.body.createMoodEntry !== false) {
      const moodEntryData = {
        sessionId: req.sessionId,
        mood: totalScore >= 15 ? 'very-sad' : totalScore >= 10 ? 'sad' : 'neutral',
        intensity: Math.min(Math.round(totalScore / 3), 10),
        assessment,
        language: req.body.language || 'en',
        ipHash: crypto.createHash('sha256').update(req.ip).digest('hex'),
        userAgent: req.get('User-Agent'),
        timestamp: new Date(),
        isAnonymous: !req.user,
      };

      if (req.user) {
        moodEntryData.user = req.user._id;
        moodEntryData.isAnonymous = false;
      }

      moodEntry = await MoodEntry.create(moodEntryData);
      await moodEntry.generateRecommendations();
      await moodEntry.save();
    }

    // Generate recommendations based on severity
    const recommendations = generateAssessmentRecommendations(severity, totalScore);

    res.status(201).json({
      success: true,
      message: 'PHQ-9 assessment completed successfully',
      data: {
        assessment: {
          totalScore,
          severity,
          completedAt: assessment.completedAt,
        },
        recommendations,
        requiresCrisisSupport: severity === 'severe' || severity === 'moderately-severe',
        moodEntryId: moodEntry?._id,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get mood insights for user
// @route   GET /api/mood/insights
// @access  Private
const getMoodInsights = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const days = parseInt(req.query.days) || 30;

    const filter = {
      user: userId,
      timestamp: {
        $gte: new Date(Date.now() - days * 24 * 60 * 60 * 1000)
      }
    };

    const moodEntries = await MoodEntry.find(filter).sort({ timestamp: -1 });

    if (moodEntries.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No mood entries found for insights',
        data: {
          insights: [],
          recommendations: [],
        },
      });
    }

    const insights = await generatePersonalizedInsights(moodEntries);
    const recommendations = await generatePersonalizedRecommendations(moodEntries);

    res.status(200).json({
      success: true,
      message: 'Mood insights generated successfully',
      data: {
        insights,
        recommendations,
        basedOnEntries: moodEntries.length,
        timeframe: `${days} days`,
        generatedAt: new Date(),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete mood entry
// @route   DELETE /api/mood/:id
// @access  Private (own entries only)
const deleteMoodEntry = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    let filter = { _id: id };
    
    // Users can only delete their own entries
    if (req.user.role === 'student') {
      filter.user = req.user._id;
    } else if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Insufficient permissions',
      });
    }

    const moodEntry = await MoodEntry.findOneAndDelete(filter);

    if (!moodEntry) {
      return res.status(404).json({
        success: false,
        error: 'Mood entry not found or access denied',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Mood entry deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// Helper Functions

const calculateMoodTrends = async (filter) => {
  const pipeline = [
    { $match: filter },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$timestamp' }
        },
        avgIntensity: { $avg: '$intensity' },
        moodCounts: {
          $push: '$mood'
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id': 1 } }
  ];

  return await MoodEntry.aggregate(pipeline);
};

const getContextAnalysis = async (filter) => {
  const pipeline = [
    { $match: filter },
    { $unwind: '$contexts' },
    {
      $group: {
        _id: '$contexts',
        count: { $sum: 1 },
        avgIntensity: { $avg: '$intensity' }
      }
    },
    { $sort: { count: -1 } }
  ];

  return await MoodEntry.aggregate(pipeline);
};

const getSeverityDistribution = async (filter) => {
  const pipeline = [
    {
      $match: {
        ...filter,
        'assessment.hasAssessment': true
      }
    },
    {
      $group: {
        _id: '$assessment.severity',
        count: { $sum: 1 },
        avgScore: { $avg: '$assessment.totalScore' }
      }
    },
    { $sort: { count: -1 } }
  ];

  return await MoodEntry.aggregate(pipeline);
};

const getCrisisIndicators = async (filter) => {
  const crisisEntries = await MoodEntry.detectCrisisEntries();
  
  return {
    totalCrisisEntries: crisisEntries.length,
    unaddressed: crisisEntries.filter(entry => !entry.followUp?.crisisSupport?.activated).length,
    recentCrisis: crisisEntries.filter(entry => 
      entry.timestamp >= new Date(Date.now() - 24 * 60 * 60 * 1000)
    ).length,
  };
};

const generateAssessmentRecommendations = (severity, score) => {
  const recommendations = [];

  switch (severity) {
    case 'minimal':
      recommendations.push({
        type: 'resource',
        title: 'Maintain Your Mental Wellness',
        description: 'Continue with self-care practices and wellness activities',
        priority: 'low'
      });
      break;
    
    case 'mild':
      recommendations.push({
        type: 'resource',
        title: 'Stress Management Resources',
        description: 'Explore mindfulness and stress reduction techniques',
        priority: 'medium'
      });
      break;
    
    case 'moderate':
      recommendations.push({
        type: 'appointment',
        title: 'Consider Professional Support',
        description: 'Speaking with a counselor can provide helpful strategies',
        priority: 'medium'
      });
      break;
    
    case 'moderately-severe':
      recommendations.push({
        type: 'appointment',
        title: 'Professional Support Recommended',
        description: 'We strongly recommend scheduling an appointment with a counselor',
        priority: 'high'
      });
      break;
    
    case 'severe':
      recommendations.push({
        type: 'crisis-support',
        title: 'Immediate Support Available',
        description: 'Please consider reaching out for immediate support',
        priority: 'urgent'
      });
      break;
  }

  return recommendations;
};

const generatePersonalizedInsights = async (moodEntries) => {
  const insights = [];
  
  // Most common mood
  const moodCounts = {};
  moodEntries.forEach(entry => {
    moodCounts[entry.mood] = (moodCounts[entry.mood] || 0) + 1;
  });
  
  const mostCommonMood = Object.keys(moodCounts).reduce((a, b) => 
    moodCounts[a] > moodCounts[b] ? a : b
  );
  
  insights.push({
    type: 'mood-pattern',
    title: 'Your Most Common Mood',
    description: `You've been feeling ${mostCommonMood.replace('-', ' ')} most often recently`,
    value: mostCommonMood,
    frequency: moodCounts[mostCommonMood]
  });

  // Average intensity trend
  const avgIntensity = moodEntries.reduce((sum, entry) => sum + entry.intensity, 0) / moodEntries.length;
  
  insights.push({
    type: 'intensity-trend',
    title: 'Average Intensity Level',
    description: `Your average mood intensity is ${avgIntensity.toFixed(1)} out of 10`,
    value: avgIntensity,
    trend: avgIntensity >= 7 ? 'high' : avgIntensity >= 4 ? 'moderate' : 'low'
  });

  return insights;
};

const generatePersonalizedRecommendations = async (moodEntries) => {
  // This would integrate with the Resource model to provide personalized recommendations
  // For now, return basic recommendations based on mood patterns
  
  const recommendations = [];
  const recentMoods = moodEntries.slice(0, 7).map(e => e.mood);
  const hasNegativeMoods = recentMoods.some(mood => 
    ['sad', 'very-sad', 'anxious', 'overwhelmed', 'frustrated'].includes(mood)
  );
  
  if (hasNegativeMoods) {
    recommendations.push({
      type: 'resource',
      title: 'Mindfulness and Relaxation Techniques',
      description: 'Try some guided meditation or breathing exercises',
      priority: 'medium'
    });
  }

  return recommendations;
};

module.exports = {
  submitMoodCheckIn,
  getMoodHistory,
  getMoodAnalytics,
  submitPHQ9Assessment,
  getMoodInsights,
  deleteMoodEntry,
};
const fs = require('fs');
const path = require('path');

// Supported languages
const SUPPORTED_LANGUAGES = ['en', 'hi', 'ta', 'te'];
const DEFAULT_LANGUAGE = 'en';

// Language mappings
const LANGUAGE_NAMES = {
    en: 'English',
    hi: 'हिंदी', // Hindi
    ta: 'தமிழ்', // Tamil
    te: 'తెలుగు'  // Telugu
};

// Translation cache
let translations = {};

// Initialize translations
const initializeTranslations = () => {
    const translationsDir = path.join(__dirname, '../translations');
    
    // Ensure translations directory exists
    if (!fs.existsSync(translationsDir)) {
        fs.mkdirSync(translationsDir, { recursive: true });
        
        // Create default translation files
        SUPPORTED_LANGUAGES.forEach(lang => {
            const filePath = path.join(translationsDir, `${lang}.json`);
            if (!fs.existsSync(filePath)) {
                fs.writeFileSync(filePath, JSON.stringify(getDefaultTranslations(lang), null, 2));
            }
        });
    }

    // Load translations
    SUPPORTED_LANGUAGES.forEach(lang => {
        try {
            const filePath = path.join(translationsDir, `${lang}.json`);
            if (fs.existsSync(filePath)) {
                const data = fs.readFileSync(filePath, 'utf8');
                translations[lang] = JSON.parse(data);
            } else {
                translations[lang] = getDefaultTranslations(lang);
            }
        } catch (error) {
            console.error(`Error loading translations for ${lang}:`, error);
            translations[lang] = getDefaultTranslations(lang);
        }
    });
};

// Get default translations for a language
const getDefaultTranslations = (lang) => {
    const defaultTranslations = {
        en: {
            // Common terms
            'common.success': 'Success',
            'common.error': 'Error',
            'common.loading': 'Loading...',
            'common.save': 'Save',
            'common.cancel': 'Cancel',
            'common.delete': 'Delete',
            'common.edit': 'Edit',
            'common.create': 'Create',
            'common.update': 'Update',
            'common.search': 'Search',
            'common.filter': 'Filter',
            'common.view': 'View',
            'common.download': 'Download',
            'common.share': 'Share',
            'common.bookmark': 'Bookmark',
            'common.rating': 'Rating',
            'common.review': 'Review',
            'common.anonymous': 'Anonymous',
            'common.public': 'Public',
            'common.private': 'Private',
            
            // Authentication
            'auth.login': 'Login',
            'auth.logout': 'Logout',
            'auth.register': 'Register',
            'auth.email': 'Email',
            'auth.password': 'Password',
            'auth.confirmPassword': 'Confirm Password',
            'auth.forgotPassword': 'Forgot Password?',
            'auth.resetPassword': 'Reset Password',
            'auth.loginSuccess': 'Login successful',
            'auth.loginError': 'Invalid credentials',
            'auth.registrationSuccess': 'Registration successful',
            'auth.passwordResetSent': 'Password reset email sent',
            
            // Mental Health Terms
            'mentalHealth.mood': 'Mood',
            'mentalHealth.anxiety': 'Anxiety',
            'mentalHealth.depression': 'Depression',
            'mentalHealth.stress': 'Stress',
            'mentalHealth.wellbeing': 'Well-being',
            'mentalHealth.mindfulness': 'Mindfulness',
            'mentalHealth.meditation': 'Meditation',
            'mentalHealth.counseling': 'Counseling',
            'mentalHealth.therapy': 'Therapy',
            'mentalHealth.support': 'Support',
            'mentalHealth.crisis': 'Crisis',
            'mentalHealth.emergency': 'Emergency',
            'mentalHealth.selfCare': 'Self Care',
            'mentalHealth.mentalHealth': 'Mental Health',
            
            // Mood Tracking
            'mood.excellent': 'Excellent',
            'mood.good': 'Good',
            'mood.okay': 'Okay',
            'mood.poor': 'Poor',
            'mood.terrible': 'Terrible',
            'mood.trackMood': 'Track Your Mood',
            'mood.howAreYouFeeling': 'How are you feeling today?',
            'mood.moodLogged': 'Mood logged successfully',
            'mood.dailyMood': 'Daily Mood',
            'mood.moodHistory': 'Mood History',
            'mood.moodInsights': 'Mood Insights',
            
            // Appointments
            'appointments.bookAppointment': 'Book Appointment',
            'appointments.appointment': 'Appointment',
            'appointments.counselor': 'Counselor',
            'appointments.dateTime': 'Date & Time',
            'appointments.reason': 'Reason',
            'appointments.status': 'Status',
            'appointments.scheduled': 'Scheduled',
            'appointments.completed': 'Completed',
            'appointments.cancelled': 'Cancelled',
            'appointments.reschedule': 'Reschedule',
            'appointments.appointmentBooked': 'Appointment booked successfully',
            'appointments.upcomingAppointments': 'Upcoming Appointments',
            
            // Resources
            'resources.resources': 'Resources',
            'resources.selfHelp': 'Self-Help',
            'resources.articles': 'Articles',
            'resources.videos': 'Videos',
            'resources.guides': 'Guides',
            'resources.exercises': 'Exercises',
            'resources.worksheets': 'Worksheets',
            'resources.category': 'Category',
            'resources.difficulty': 'Difficulty',
            'resources.beginner': 'Beginner',
            'resources.intermediate': 'Intermediate',
            'resources.advanced': 'Advanced',
            'resources.duration': 'Duration',
            'resources.featured': 'Featured Resources',
            'resources.popular': 'Popular Resources',
            'resources.recent': 'Recent Resources',
            
            // Forum
            'forum.forum': 'Forum',
            'forum.post': 'Post',
            'forum.comment': 'Comment',
            'forum.reply': 'Reply',
            'forum.createPost': 'Create Post',
            'forum.title': 'Title',
            'forum.content': 'Content',
            'forum.category': 'Category',
            'forum.tags': 'Tags',
            'forum.upvote': 'Upvote',
            'forum.downvote': 'Downvote',
            'forum.report': 'Report',
            'forum.trending': 'Trending',
            'forum.supportGroups': 'Support Groups',
            'forum.generalDiscussion': 'General Discussion',
            'forum.anxietySupport': 'Anxiety Support',
            'forum.depressionSupport': 'Depression Support',
            'forum.successStories': 'Success Stories',
            
            // Crisis Support
            'crisis.crisisSupport': 'Crisis Support',
            'crisis.emergencyContacts': 'Emergency Contacts',
            'crisis.hotline': 'Hotline',
            'crisis.textSupport': 'Text Support',
            'crisis.needHelp': 'Need Help Now?',
            'crisis.getHelp': 'Get Help',
            'crisis.callNow': 'Call Now',
            'crisis.textNow': 'Text Now',
            'crisis.chatNow': 'Chat Now',
            
            // Dashboard
            'dashboard.dashboard': 'Dashboard',
            'dashboard.overview': 'Overview',
            'dashboard.recentActivity': 'Recent Activity',
            'dashboard.moodTrend': 'Mood Trend',
            'dashboard.nextAppointment': 'Next Appointment',
            'dashboard.recommendedResources': 'Recommended Resources',
            'dashboard.forumActivity': 'Forum Activity',
            
            // Notifications
            'notifications.appointmentReminder': 'Appointment Reminder',
            'notifications.moodCheckIn': 'Daily Mood Check-in',
            'notifications.newResource': 'New Resource Available',
            'notifications.forumReply': 'Someone replied to your post',
            'notifications.welcomeMessage': 'Welcome to CampusWell',
            
            // Errors
            'error.somethingWentWrong': 'Something went wrong',
            'error.notFound': 'Not found',
            'error.unauthorized': 'Unauthorized',
            'error.forbidden': 'Forbidden',
            'error.validationError': 'Please check your input',
            'error.networkError': 'Network error. Please try again.',
            'error.serverError': 'Server error. Please try again later.',
            
            // Success Messages
            'success.saved': 'Saved successfully',
            'success.updated': 'Updated successfully',
            'success.deleted': 'Deleted successfully',
            'success.created': 'Created successfully',
            'success.sent': 'Sent successfully',
            'success.subscribed': 'Subscribed successfully',
            'success.unsubscribed': 'Unsubscribed successfully'
        },
        
        hi: {
            // Common terms
            'common.success': 'सफलता',
            'common.error': 'त्रुटि',
            'common.loading': 'लोड हो रहा है...',
            'common.save': 'सेव करें',
            'common.cancel': 'रद्द करें',
            'common.delete': 'हटाएं',
            'common.edit': 'संपादित करें',
            'common.create': 'बनाएं',
            'common.update': 'अपडेट करें',
            'common.search': 'खोजें',
            'common.filter': 'फिल्टर',
            'common.view': 'देखें',
            'common.download': 'डाउनलोड',
            'common.share': 'साझा करें',
            'common.bookmark': 'बुकमार्क',
            'common.rating': 'रेटिंग',
            'common.review': 'समीक्षा',
            'common.anonymous': 'गुमनाम',
            'common.public': 'सार्वजनिक',
            'common.private': 'निजी',
            
            // Authentication
            'auth.login': 'लॉगिन',
            'auth.logout': 'लॉगआउट',
            'auth.register': 'रजिस्टर',
            'auth.email': 'ईमेल',
            'auth.password': 'पासवर्ड',
            'auth.confirmPassword': 'पासवर्ड की पुष्टि करें',
            'auth.forgotPassword': 'पासवर्ड भूल गए?',
            'auth.resetPassword': 'पासवर्ड रीसेट करें',
            'auth.loginSuccess': 'लॉगिन सफल',
            'auth.loginError': 'गलत क्रेडेंशियल',
            'auth.registrationSuccess': 'रजिस्ट्रेशन सफल',
            'auth.passwordResetSent': 'पासवर्ड रीसेट ईमेल भेजा गया',
            
            // Mental Health Terms
            'mentalHealth.mood': 'मूड',
            'mentalHealth.anxiety': 'चिंता',
            'mentalHealth.depression': 'अवसाद',
            'mentalHealth.stress': 'तनाव',
            'mentalHealth.wellbeing': 'कल्याण',
            'mentalHealth.mindfulness': 'माइंडफुलनेस',
            'mentalHealth.meditation': 'ध्यान',
            'mentalHealth.counseling': 'परामर्श',
            'mentalHealth.therapy': 'चिकित्सा',
            'mentalHealth.support': 'समर्थन',
            'mentalHealth.crisis': 'संकट',
            'mentalHealth.emergency': 'आपातकाल',
            'mentalHealth.selfCare': 'स्व-देखभाल',
            'mentalHealth.mentalHealth': 'मानसिक स्वास्थ्य',
            
            // Mood Tracking
            'mood.excellent': 'बेहतरीन',
            'mood.good': 'अच्छा',
            'mood.okay': 'ठीक',
            'mood.poor': 'खराब',
            'mood.terrible': 'भयानक',
            'mood.trackMood': 'अपना मूड ट्रैक करें',
            'mood.howAreYouFeeling': 'आज आप कैसा महसूस कर रहे हैं?',
            'mood.moodLogged': 'मूड सफलतापूर्वक दर्ज किया गया',
            'mood.dailyMood': 'दैनिक मूड',
            'mood.moodHistory': 'मूड इतिहास',
            'mood.moodInsights': 'मूड अंतर्दृष्टि',
            
            // Continue with more Hindi translations...
        },
        
        ta: {
            // Common terms (Tamil)
            'common.success': 'வெற்றி',
            'common.error': 'பிழை',
            'common.loading': 'ஏற்றுகிறது...',
            'common.save': 'சேமிக்கவும்',
            'common.cancel': 'ரத்து செய்யவும்',
            'common.delete': 'நீக்கவும்',
            'common.edit': 'திருத்தவும்',
            'common.create': 'உருவாக்கவும்',
            'common.update': 'புதுப்பிக்கவும்',
            'common.search': 'தேடவும்',
            'common.filter': 'வடிகட்டவும்',
            'common.view': 'பார்க்கவும்',
            'common.download': 'பதிவிறக்கவум்',
            'common.share': 'பகிரவும்',
            'common.bookmark': 'புத்தகக்குறி',
            'common.rating': 'மதிப்பீடு',
            'common.review': 'மறுஆய்வு',
            'common.anonymous': 'அநாமதேய',
            'common.public': 'பொது',
            'common.private': 'தனிப்பட்ட',
            
            // Mental Health Terms
            'mentalHealth.mood': 'மனநிலை',
            'mentalHealth.anxiety': 'பதட்டம்',
            'mentalHealth.depression': 'மனச்சோர்வு',
            'mentalHealth.stress': 'மன அழுத்தம்',
            'mentalHealth.wellbeing': 'நல்வாழ்வு',
            'mentalHealth.mindfulness': 'கவனம்',
            'mentalHealth.meditation': 'தியானம்',
            'mentalHealth.counseling': 'ஆலோசனை',
            'mentalHealth.therapy': 'சிகிச்சை',
            'mentalHealth.support': 'ஆதரவு',
            'mentalHealth.crisis': 'நெருக்கடி',
            'mentalHealth.emergency': 'அவசரம்',
            'mentalHealth.selfCare': 'சுய பராமரிப்பு',
            'mentalHealth.mentalHealth': 'மனநலம்',
            
            // Continue with more Tamil translations...
        },
        
        te: {
            // Common terms (Telugu)
            'common.success': 'విజయం',
            'common.error': 'లోపం',
            'common.loading': 'లోడింగ్...',
            'common.save': 'సేవ్ చేయండి',
            'common.cancel': 'రద్దు చేయండి',
            'common.delete': 'తొలగించండి',
            'common.edit': 'మార్చండి',
            'common.create': 'సృష్టించండి',
            'common.update': 'అప్‌డేట్ చేయండి',
            'common.search': 'వెతకండి',
            'common.filter': 'ఫిల్టర్',
            'common.view': 'చూడండి',
            'common.download': 'డౌన్‌లోడ్',
            'common.share': 'భాగస్వామ్యం',
            'common.bookmark': 'బుక్‌మార్క్',
            'common.rating': 'రేటింగ్',
            'common.review': 'సమీక్ష',
            'common.anonymous': 'అజ్ఞాత',
            'common.public': 'పబ్లిక్',
            'common.private': 'ప్రైవేట్',
            
            // Mental Health Terms
            'mentalHealth.mood': 'మూడ్',
            'mentalHealth.anxiety': 'ఆందోళన',
            'mentalHealth.depression': 'మనోవిషాదం',
            'mentalHealth.stress': 'ఒత్తిడి',
            'mentalHealth.wellbeing': 'క్షేమం',
            'mentalHealth.mindfulness': 'మైండ్‌ఫుల్‌నెస్',
            'mentalHealth.meditation': 'ధ్యానం',
            'mentalHealth.counseling': 'కౌన్సెలింగ్',
            'mentalHealth.therapy': 'చికిత్స',
            'mentalHealth.support': 'మద్దతు',
            'mentalHealth.crisis': 'సంక్షోభం',
            'mentalHealth.emergency': 'అత్యవసరం',
            'mentalHealth.selfCare': 'స్వయం సంరక్షణ',
            'mentalHealth.mentalHealth': 'మానసిక ఆరోగ్యం',
            
            // Continue with more Telugu translations...
        }
    };
    
    return defaultTranslations[lang] || defaultTranslations[DEFAULT_LANGUAGE];
};

// Get translation for a key
const translate = (key, lang = DEFAULT_LANGUAGE, params = {}) => {
    if (!SUPPORTED_LANGUAGES.includes(lang)) {
        lang = DEFAULT_LANGUAGE;
    }
    
    let translation = translations[lang]?.[key] || translations[DEFAULT_LANGUAGE]?.[key] || key;
    
    // Replace parameters in translation
    Object.keys(params).forEach(param => {
        translation = translation.replace(new RegExp(`{{${param}}}`, 'g'), params[param]);
    });
    
    return translation;
};

// Middleware to detect user's language preference
const languageMiddleware = (req, res, next) => {
    let lang = DEFAULT_LANGUAGE;
    
    // 1. Check query parameter
    if (req.query.lang && SUPPORTED_LANGUAGES.includes(req.query.lang)) {
        lang = req.query.lang;
    }
    // 2. Check user profile if authenticated
    else if (req.user && req.user.preferredLanguage && SUPPORTED_LANGUAGES.includes(req.user.preferredLanguage)) {
        lang = req.user.preferredLanguage;
    }
    // 3. Check Accept-Language header
    else if (req.headers['accept-language']) {
        const acceptedLanguages = req.headers['accept-language']
            .split(',')
            .map(l => l.split(';')[0].trim().substr(0, 2).toLowerCase());
        
        for (const acceptedLang of acceptedLanguages) {
            if (SUPPORTED_LANGUAGES.includes(acceptedLang)) {
                lang = acceptedLang;
                break;
            }
        }
    }
    
    // Add translation function to request
    req.lang = lang;
    req.t = (key, params = {}) => translate(key, lang, params);
    
    // Add translation function to response locals for views
    res.locals.t = req.t;
    res.locals.lang = lang;
    
    next();
};

// Get all supported languages
const getSupportedLanguages = () => {
    return SUPPORTED_LANGUAGES.map(code => ({
        code,
        name: LANGUAGE_NAMES[code],
        isDefault: code === DEFAULT_LANGUAGE
    }));
};

// Validate language code
const isValidLanguage = (lang) => {
    return SUPPORTED_LANGUAGES.includes(lang);
};

// Get language name
const getLanguageName = (code) => {
    return LANGUAGE_NAMES[code] || code;
};

// Add new translation key
const addTranslation = (key, translations, saveToFile = false) => {
    Object.keys(translations).forEach(lang => {
        if (SUPPORTED_LANGUAGES.includes(lang)) {
            if (!translations[lang]) translations[lang] = {};
            translations[lang][key] = translations[lang];
            
            if (saveToFile) {
                const filePath = path.join(__dirname, '../translations', `${lang}.json`);
                fs.writeFileSync(filePath, JSON.stringify(translations[lang], null, 2));
            }
        }
    });
};

// Reload translations from files
const reloadTranslations = () => {
    translations = {};
    initializeTranslations();
};

// Export functions
module.exports = {
    initializeTranslations,
    translate,
    languageMiddleware,
    getSupportedLanguages,
    isValidLanguage,
    getLanguageName,
    addTranslation,
    reloadTranslations,
    SUPPORTED_LANGUAGES,
    DEFAULT_LANGUAGE,
    LANGUAGE_NAMES
};
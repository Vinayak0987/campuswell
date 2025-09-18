import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import Header from '../../components/ui/Header';
import EmergencyOverlay from '../../components/ui/EmergencyOverlay';
import QRAccessBridge from '../../components/ui/QRAccessBridge';

// Import components
import BreathingVisualizer from './components/BreathingVisualizer';
import { TechniqueSelector, SessionControls, ProgressTracker, GroupSession } from './components';

const BreathingExercise = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // State management
  const [currentLanguage, setCurrentLanguage] = useState('en');
  const [selectedTechnique, setSelectedTechnique] = useState('four-seven-eight');
  const [isActive, setIsActive] = useState(false);
  const [currentPhase, setCurrentPhase] = useState('inhale'); // inhale, hold, exhale, pause
  const [cycleCount, setCycleCount] = useState(0);
  const [sessionDuration, setSessionDuration] = useState(0);
  const [targetCycles, setTargetCycles] = useState(10);
  const [isGroupSession, setIsGroupSession] = useState(false);
  const [groupId, setGroupId] = useState(null);
  const [sessionId] = useState(() => `breathing-${Date.now()}-${Math.random()?.toString(36)?.substr(2, 9)}`);
  
  const timerRef = useRef(null);
  const phaseTimerRef = useRef(null);
  const audioContextRef = useRef(null);

  // Breathing techniques configuration
  const techniques = {
    'four-seven-eight': {
      name: currentLanguage === 'hi' ? '४-७-८ तकनीक' : '4-7-8 Technique',
      description: currentLanguage === 'hi' 
        ? 'चिंता और तनाव कम करने के लिए'
        : 'For reducing anxiety and stress',
      phases: [
        { phase: 'inhale', duration: 4000, instruction: 'Breathe in through nose' },
        { phase: 'hold', duration: 7000, instruction: 'Hold your breath' },
        { phase: 'exhale', duration: 8000, instruction: 'Exhale through mouth' },
        { phase: 'pause', duration: 1000, instruction: 'Brief pause' },
      ],
      benefits: ['Reduces anxiety', 'Improves sleep', 'Lowers stress'],
      color: 'bg-blue-500',
    },
    'box-breathing': {
      name: currentLanguage === 'hi' ? 'बॉक्स ब्रीदिंग' : 'Box Breathing',
      description: currentLanguage === 'hi' 
        ? 'फोकस और शांति के लिए'
        : 'For focus and calmness',
      phases: [
        { phase: 'inhale', duration: 4000, instruction: 'Breathe in' },
        { phase: 'hold', duration: 4000, instruction: 'Hold' },
        { phase: 'exhale', duration: 4000, instruction: 'Breathe out' },
        { phase: 'pause', duration: 4000, instruction: 'Hold empty' },
      ],
      benefits: ['Improves focus', 'Reduces stress', 'Enhances performance'],
      color: 'bg-purple-500',
    },
    'triangle-breathing': {
      name: currentLanguage === 'hi' ? 'त्रिकोण ब्रीदिंग' : 'Triangle Breathing',
      description: currentLanguage === 'hi' 
        ? 'ऊर्जा और संतुलन के लिए'
        : 'For energy and balance',
      phases: [
        { phase: 'inhale', duration: 3000, instruction: 'Breathe in' },
        { phase: 'hold', duration: 3000, instruction: 'Hold' },
        { phase: 'exhale', duration: 3000, instruction: 'Breathe out' },
      ],
      benefits: ['Increases energy', 'Improves balance', 'Quick relief'],
      color: 'bg-green-500',
    },
    'extended-exhale': {
      name: currentLanguage === 'hi' ? 'विस्तारित निःश्वास' : 'Extended Exhale',
      description: currentLanguage === 'hi' 
        ? 'गहरी शांति के लिए'
        : 'For deep relaxation',
      phases: [
        { phase: 'inhale', duration: 4000, instruction: 'Breathe in' },
        { phase: 'exhale', duration: 8000, instruction: 'Long exhale' },
        { phase: 'pause', duration: 2000, instruction: 'Gentle pause' },
      ],
      benefits: ['Deep relaxation', 'Calms nervous system', 'Aids sleep'],
      color: 'bg-indigo-500',
    },
  };

  const currentTechnique = techniques[selectedTechnique];

  // Load language preference
  useEffect(() => {
    const savedLanguage = localStorage.getItem('campuswell-language') || 'en';
    setCurrentLanguage(savedLanguage);
  }, []);

  // Handle QR access for group sessions
  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const qrAccess = urlParams?.get('qr');
    const groupParam = urlParams?.get('group');
    
    if (qrAccess === 'true' && groupParam) {
      setIsGroupSession(true);
      setGroupId(groupParam);
    }
  }, [location]);

  // Session timer
  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setSessionDuration(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }

    return () => clearInterval(timerRef.current);
  }, [isActive]);

  // Phase management
  const executeBreathingCycle = () => {
    let phaseIndex = 0;
    const phases = currentTechnique.phases;

    const runPhase = () => {
      if (!isActive || phaseIndex >= phases.length) {
        if (isActive) {
          setCycleCount(prev => prev + 1);
          phaseIndex = 0;
          setTimeout(runPhase, 500); // Brief pause between cycles
        }
        return;
      }

      const phase = phases[phaseIndex];
      setCurrentPhase(phase.phase);

      // Play breathing sound cue
      playBreathingCue(phase.phase);

      phaseTimerRef.current = setTimeout(() => {
        phaseIndex++;
        runPhase();
      }, phase.duration);
    };

    runPhase();
  };

  const playBreathingCue = (phase) => {
    if (!audioContextRef.current) {
      try {
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        console.warn('Web Audio API not supported');
        return;
      }
    }

    const ctx = audioContextRef.current;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    // Different tones for different phases
    const frequencies = {
      inhale: 220,   // A3
      hold: 329.63,  // E4
      exhale: 174.61, // F3
      pause: 146.83,  // D3
    };

    oscillator.frequency.setValueAtTime(frequencies[phase] || 220, ctx.currentTime);
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.1, ctx.currentTime + 0.1);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.5);
  };

  const startSession = () => {
    setIsActive(true);
    setCycleCount(0);
    setSessionDuration(0);
    executeBreathingCycle();
  };

  const pauseSession = () => {
    setIsActive(false);
    clearTimeout(phaseTimerRef.current);
  };

  const stopSession = () => {
    setIsActive(false);
    clearTimeout(phaseTimerRef.current);
    setCurrentPhase('inhale');
    
    // Save session data
    saveSessionData();
  };

  const saveSessionData = () => {
    const sessionData = {
      id: sessionId,
      technique: selectedTechnique,
      cycles: cycleCount,
      duration: sessionDuration,
      date: new Date().toISOString(),
      isGroupSession,
      groupId,
    };

    // Save to localStorage
    const history = JSON.parse(localStorage.getItem('campuswell-breathing-history') || '[]');
    history.unshift(sessionData);
    localStorage.setItem('campuswell-breathing-history', JSON.stringify(history.slice(0, 50)));
  };

  const handleTechniqueChange = (technique) => {
    if (!isActive) {
      setSelectedTechnique(technique);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getCurrentPhaseInstruction = () => {
    const phase = currentTechnique.phases.find(p => p.phase === currentPhase);
    return phase ? phase.instruction : 'Breathe naturally';
  };

  const isSessionComplete = cycleCount >= targetCycles;

  useEffect(() => {
    if (isSessionComplete && isActive) {
      stopSession();
    }
  }, [cycleCount, targetCycles, isActive]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <QRAccessBridge />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mb-20 lg:mb-0">
        {/* Page Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center">
              <Icon name="Wind" size={24} color="var(--color-accent)" strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="font-heading font-semibold text-3xl text-foreground">
                {currentLanguage === 'hi' ? 'श्वास अभ्यास' : 'Breathing Exercise'}
              </h1>
              <p className="font-body text-text-secondary">
                {currentLanguage === 'hi' 
                  ? 'निर्देशित श्वास तकनीकों के साथ शांत हो जाएं'
                  : 'Find calm with guided breathing techniques'
                }
              </p>
            </div>
          </div>

          {isGroupSession && (
            <div className="bg-accent/10 rounded-xl p-3 max-w-md mx-auto mb-4">
              <div className="flex items-center justify-center space-x-2">
                <Icon name="Users" size={20} color="var(--color-accent)" />
                <span className="font-medium text-accent">
                  {currentLanguage === 'hi' ? 'ग्रुप सेशन' : 'Group Session'}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Breathing Interface */}
          <div className="lg:col-span-2 space-y-6">
            {/* Breathing Visualizer */}
            <BreathingVisualizer
              technique={currentTechnique}
              currentPhase={currentPhase}
              isActive={isActive}
              cycleCount={cycleCount}
              instruction={getCurrentPhaseInstruction()}
              currentLanguage={currentLanguage}
            />

            {/* Session Controls */}
            <SessionControls
              isActive={isActive}
              isSessionComplete={isSessionComplete}
              onStart={startSession}
              onPause={pauseSession}
              onStop={stopSession}
              sessionDuration={formatTime(sessionDuration)}
              cycleCount={cycleCount}
              targetCycles={targetCycles}
              onTargetCyclesChange={setTargetCycles}
              currentLanguage={currentLanguage}
            />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Technique Selector */}
            <TechniqueSelector
              techniques={techniques}
              selectedTechnique={selectedTechnique}
              onTechniqueChange={handleTechniqueChange}
              disabled={isActive}
              currentLanguage={currentLanguage}
            />

            {/* Progress Tracker */}
            <ProgressTracker
              sessionDuration={sessionDuration}
              cycleCount={cycleCount}
              targetCycles={targetCycles}
              currentLanguage={currentLanguage}
            />

            {/* Group Session Component */}
            {isGroupSession && (
              <GroupSession
                groupId={groupId}
                sessionId={sessionId}
                isActive={isActive}
                technique={selectedTechnique}
                currentLanguage={currentLanguage}
              />
            )}

            {/* Quick Actions */}
            <div className="bg-card rounded-xl p-4 border border-border">
              <h3 className="font-heading font-medium text-foreground mb-3">
                {currentLanguage === 'hi' ? 'त्वरित कार्य' : 'Quick Actions'}
              </h3>
              <div className="space-y-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/crisis-support-center')}
                  className="w-full justify-start"
                >
                  <Icon name="Heart" size={16} className="mr-2" />
                  {currentLanguage === 'hi' ? 'संकट सहायता' : 'Crisis Support'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/anonymous-chat')}
                  className="w-full justify-start"
                >
                  <Icon name="MessageCircle" size={16} className="mr-2" />
                  {currentLanguage === 'hi' ? 'चैट सहायता' : 'Chat Support'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default BreathingExercise;
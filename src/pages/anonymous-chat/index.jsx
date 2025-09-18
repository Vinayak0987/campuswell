import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import Header from '../../components/ui/Header';
import EmergencyOverlay from '../../components/ui/EmergencyOverlay';
import QRAccessBridge from '../../components/ui/QRAccessBridge';
import { chatAPI } from '../../services/api';

// Import components
import ChatRoomSelector from './components/ChatRoomSelector';
import ChatInterface from './components/ChatInterface';
import SafetyGuidelines from './components/SafetyGuidelines';
import SupportOptions from './components/SupportOptions';

const AnonymousChat = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // State management
  const [currentLanguage, setCurrentLanguage] = useState('en');
  const [nickname, setNickname] = useState('');
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [chatRooms, setChatRooms] = useState([]);
  const [messages, setMessages] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [showGuidelines, setShowGuidelines] = useState(true);
  const [sessionId] = useState(() => `chat-${Date.now()}-${Math.random()?.toString(36)?.substr(2, 9)}`);
  const [supportLevel, setSupportLevel] = useState('low');
  const [isLoading, setIsLoading] = useState(false);

  // Load language preference
  useEffect(() => {
    const savedLanguage = localStorage.getItem('campuswell-language') || 'en';
    setCurrentLanguage(savedLanguage);
  }, []);

  // Generate nickname on mount
  useEffect(() => {
    generateNickname();
    loadChatRooms();
  }, []);

  // Handle QR access and forum mode
  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const qrAccess = urlParams?.get('qr');
    const roomParam = urlParams?.get('room');
    const modeParam = urlParams?.get('mode');
    
    if (qrAccess === 'true') {
      setShowGuidelines(false);
      if (roomParam) {
        // Auto-join specific room from QR code
        const room = chatRooms.find(r => r.id === roomParam);
        if (room) {
          handleJoinRoom(room);
        }
      }
    }
    
    // Handle forum mode
    if (modeParam === 'forum' && roomParam) {
      const forumChatData = localStorage.getItem('campuswell-forum-chat-data');
      if (forumChatData) {
        try {
          const chatData = JSON.parse(forumChatData);
          if (chatData.roomId === roomParam) {
            console.log('🎯 Loading forum chat data:', chatData);
            
            // Set up forum room data
            const forumRoom = {
              id: chatData.roomId,
              name: chatData.roomName,
              description: chatData.roomDescription,
              type: 'forum',
              category: 'forum'
            };
            
            // Set nickname from forum data
            setNickname(chatData.nickname);
            
            // Load recent messages if available
            if (chatData.recentMessages && chatData.recentMessages.length > 0) {
              setMessages(chatData.recentMessages);
            }
            
            // Join the forum room
            setSelectedRoom(forumRoom);
            setIsConnected(true);
            setShowGuidelines(false);
            
            // Clear the stored data
            localStorage.removeItem('campuswell-forum-chat-data');
          }
        } catch (error) {
          console.error('❌ Error loading forum chat data:', error);
        }
      }
    }
  }, [location, chatRooms]);

  const generateNickname = async () => {
    try {
      const response = await chatAPI.generateNickname();
      if (response.data.success) {
        setNickname(response.data.nickname);
      }
    } catch (error) {
      console.error('Failed to generate nickname:', error);
      // Fallback nickname
      setNickname(`Student${Math.floor(Math.random() * 9999)}`);
    }
  };

  const loadChatRooms = async () => {
    try {
      const response = await chatAPI.getRooms();
      if (response.data.success) {
        setChatRooms(response.data.rooms);
      }
    } catch (error) {
      console.error('Failed to load chat rooms:', error);
    }
  };

  const handleJoinRoom = async (room) => {
    if (!room) return;
    
    setIsLoading(true);
    try {
      // Load recent messages
      const response = await chatAPI.getRoomMessages(room.id, { limit: 50 });
      if (response.data.success) {
        setMessages(response.data.messages);
      }
      
      setSelectedRoom(room);
      setIsConnected(true);
      setShowGuidelines(false);
      
      // Save room preference
      localStorage.setItem('campuswell-last-chat-room', room.id);
      
    } catch (error) {
      console.error('Failed to join room:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (messageText, messageType = 'text') => {
    if (!messageText.trim() || !selectedRoom || !nickname) return;
    
    const messageData = {
      room: selectedRoom.id,
      message: messageText.trim(),
      senderNickname: nickname,
      messageType,
      supportLevel: messageType === 'support-request' ? supportLevel : undefined,
      sessionId,
    };
    
    // Add anonymousId for forum messages
    if (selectedRoom.type === 'forum') {
      messageData.anonymousId = sessionId;
    }

    try {
      let response;
      
      // Use forum message endpoint for forum rooms
      if (selectedRoom.type === 'forum') {
        response = await chatAPI.sendForumMessage(messageData);
      } else {
        response = await chatAPI.sendMessage(messageData);
      }
      
      if (response.data.success) {
        // Add message to local state immediately for better UX
        setMessages(prev => [...prev, response.data.data]);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      // You might want to show an error toast here
    }
  };

  const handleReportMessage = async (messageId, reason) => {
    try {
      await chatAPI.reportMessage(messageId, {
        reason,
        reporterSessionId: sessionId,
      });
      // You might want to show a success toast here
    } catch (error) {
      console.error('Failed to report message:', error);
    }
  };

  const handleLeaveRoom = () => {
    setSelectedRoom(null);
    setMessages([]);
    setIsConnected(false);
    localStorage.removeItem('campuswell-last-chat-room');
  };

  const handleSupportLevelChange = (level) => {
    setSupportLevel(level);
  };

  const handleRequestBreathingSession = () => {
    handleSendMessage(
      `${nickname} is inviting everyone to join a breathing exercise. Click here to join: /breathing-exercise?group=${sessionId}`,
      'breathing-invite'
    );
  };

  if (showGuidelines) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <QRAccessBridge />
        
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mb-20 lg:mb-0">
          <SafetyGuidelines 
            currentLanguage={currentLanguage}
            onAccept={() => setShowGuidelines(false)}
            onDecline={() => navigate('/student-dashboard')}
          />
        </main>
      </div>
    );
  }

  if (!selectedRoom) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <QRAccessBridge />
        
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mb-20 lg:mb-0">
          {/* Page Header */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center">
                <Icon name="MessageCircle" size={24} color="var(--color-accent)" strokeWidth={2.5} />
              </div>
              <div>
                <h1 className="font-heading font-semibold text-3xl text-foreground">
                  {currentLanguage === 'hi' ? 'गुमनाम चैट' : 'Anonymous Chat'}
                </h1>
                <p className="font-body text-text-secondary">
                  {currentLanguage === 'hi' 
                    ? 'साथियों के साथ सुरक्षित और गुमनाम रूप से जुड़ें' 
                    : 'Connect safely and anonymously with peers'
                  }
                </p>
              </div>
            </div>

            {/* Nickname Display */}
            <div className="bg-muted rounded-xl p-4 max-w-md mx-auto mb-6">
              <div className="flex items-center justify-center space-x-3">
                <Icon name="User" size={20} color="var(--color-accent)" />
                <span className="font-medium text-foreground">
                  {currentLanguage === 'hi' ? 'आपका उपनाम:' : 'Your nickname:'} {nickname}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={generateNickname}
                  className="text-accent hover:bg-accent/10"
                >
                  <Icon name="RefreshCw" size={16} />
                </Button>
              </div>
            </div>
          </div>

          {/* Chat Room Selector */}
          <ChatRoomSelector
            rooms={chatRooms}
            currentLanguage={currentLanguage}
            onJoinRoom={handleJoinRoom}
            isLoading={isLoading}
          />

          {/* Support Options */}
          <SupportOptions 
            currentLanguage={currentLanguage}
            onSupportLevelChange={handleSupportLevelChange}
            supportLevel={supportLevel}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <QRAccessBridge />
      
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mb-20 lg:mb-0">
        {/* Chat Interface */}
        <ChatInterface
          room={selectedRoom}
          messages={messages}
          nickname={nickname}
          currentLanguage={currentLanguage}
          sessionId={sessionId}
          supportLevel={supportLevel}
          isConnected={isConnected}
          onSendMessage={handleSendMessage}
          onReportMessage={handleReportMessage}
          onLeaveRoom={handleLeaveRoom}
          onRequestBreathing={handleRequestBreathingSession}
          onSupportLevelChange={handleSupportLevelChange}
        />
      </main>
    </div>
  );
};

export default AnonymousChat;
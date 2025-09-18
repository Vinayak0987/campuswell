import React from 'react';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';

const ChatInterface = ({ 
  room, 
  messages, 
  nickname, 
  currentLanguage, 
  onSendMessage, 
  onLeaveRoom 
}) => {
  return (
    <div className="bg-card rounded-xl border border-border">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Icon name="MessageCircle" size={20} color="var(--color-accent)" />
            <div>
              <h3 className="font-heading font-medium text-foreground">{room?.name}</h3>
              <p className="font-caption text-sm text-text-secondary">{nickname}</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={onLeaveRoom}>
            <Icon name="LogOut" size={16} className="mr-2" />
            {currentLanguage === 'hi' ? 'छोड़ें' : 'Leave'}
          </Button>
        </div>
      </div>
      
      <div className="p-4">
        <div className="mb-4 h-64 bg-muted rounded-lg flex items-center justify-center">
          <p className="text-text-secondary">
            {currentLanguage === 'hi' ? 'चैट इंटरफेस जल्द आ रहा है' : 'Chat interface coming soon'}
          </p>
        </div>
        
        <div className="flex space-x-2">
          <input
            type="text"
            placeholder={currentLanguage === 'hi' ? 'संदेश टाइप करें...' : 'Type a message...'}
            className="flex-1 px-3 py-2 border border-border rounded-lg bg-background text-foreground"
          />
          <Button size="sm">
            <Icon name="Send" size={16} />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
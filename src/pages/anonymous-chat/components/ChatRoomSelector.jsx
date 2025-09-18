import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const ChatRoomSelector = ({ rooms, currentLanguage, onJoinRoom, isLoading }) => {
  const getCategoryIcon = (category) => {
    switch (category) {
      case 'support': return 'Heart';
      case 'mental-health': return 'Brain';
      case 'academic': return 'BookOpen';
      case 'social': return 'Users';
      default: return 'MessageCircle';
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'support': return 'text-red-500';
      case 'mental-health': return 'text-blue-500';
      case 'academic': return 'text-green-500';
      case 'social': return 'text-purple-500';
      default: return 'text-accent';
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="font-heading font-medium text-xl text-foreground mb-2">
          {currentLanguage === 'hi' ? 'चैट रूम चुनें' : 'Choose a Chat Room'}
        </h2>
        <p className="font-body text-text-secondary">
          {currentLanguage === 'hi' 
            ? 'एक सहायक समुदाय खोजें जो आपकी आवश्यकताओं के अनुकूल हो'
            : 'Find a supportive community that fits your needs'
          }
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {rooms.map((room) => (
          <div key={room.id} className="bg-card rounded-xl p-6 border border-border hover:border-accent/50 transition-all">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className={`w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center`}>
                  <Icon 
                    name={getCategoryIcon(room.category)} 
                    size={20} 
                    className={getCategoryColor(room.category)}
                  />
                </div>
                <div>
                  <h3 className="font-heading font-medium text-foreground">{room.name}</h3>
                  <div className="flex items-center space-x-2 mt-1">
                    <div className="flex items-center space-x-1">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="font-caption text-xs text-text-secondary">
                        {room.activeUsers} {currentLanguage === 'hi' ? 'ऑनलाइन' : 'online'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <p className="font-body text-sm text-text-secondary mb-4">
              {room.description}
            </p>
            
            <Button
              onClick={() => onJoinRoom(room)}
              disabled={isLoading}
              className="w-full"
              size="sm"
            >
              {isLoading ? (
                <>
                  <Icon name="Loader2" size={16} className="mr-2 animate-spin" />
                  {currentLanguage === 'hi' ? 'जुड़ रहे हैं...' : 'Joining...'}
                </>
              ) : (
                <>
                  <Icon name="LogIn" size={16} className="mr-2" />
                  {currentLanguage === 'hi' ? 'रूम में जाएं' : 'Join Room'}
                </>
              )}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ChatRoomSelector;
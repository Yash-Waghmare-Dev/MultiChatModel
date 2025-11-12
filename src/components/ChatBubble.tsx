import React from 'react';
import { motion } from 'framer-motion';
import type { Message } from '../types';
import { Volume2 } from 'lucide-react';

interface ChatBubbleProps {
  message: Message;
  onPlayAudio: (message: Message) => void;
  selectedLanguage: string;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ message, onPlayAudio, selectedLanguage }) => {
  const isUser = message.sender === 'user';
  const displayText = message.translatedText || message.text;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`chat-bubble ${isUser ? 'user' : 'bot'}`}
    >
      <div className="bubble-content">
        <p>{displayText}</p>
        {!isUser && (
          <button 
            className="play-audio" 
            onClick={() => onPlayAudio(message)}
            aria-label="Play audio"
          >
            <Volume2 size={16} />
            {selectedLanguage && <span>{selectedLanguage}</span>}
          </button>
        )}
      </div>
    </motion.div>
  );
};

export default ChatBubble;

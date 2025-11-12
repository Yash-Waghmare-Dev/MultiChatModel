import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Send } from 'lucide-react';
import axios from 'axios';
import { translate } from 'google-translate-api-x';
import ChatBubble from './ChatBubble';
import { type Message, type Category } from '../types';

const languages = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'hi', name: 'Hindi' },
];

interface ChatScreenProps {
  category: Category;
  onBack: () => void;
}

const ChatScreen: React.FC<ChatScreenProps> = ({ category, onBack }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const categoryTitles = {
    'share-market': 'Share Market',
    'fitness': 'Fitness & Health Care',
    'astrology': 'Astrology',
  };

  const getWebhookUrl = (category: Category) => {
    const urls = {
      'share-market': import.meta.env.VITE_WEBHOOK_SHAREMARKET,
      'fitness': import.meta.env.VITE_WEBHOOK_FITNESS,
      'astrology': import.meta.env.VITE_WEBHOOK_ASTROLOGY,
    };
    return urls[category];
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      const response = await axios.post(
        getWebhookUrl(category),
        { message: inputText },
        { headers: { 'Content-Type': 'application/json' } }
      );

      const botMessage: Message = {
        id: `bot-${Date.now()}`,
        text: response.data.response || 'I received your message!',
        sender: 'bot',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        id: `error-${Date.now()}`,
        text: 'Sorry, I encountered an error. Please try again later.',
        sender: 'bot',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    }
  };

  const handlePlayAudio = async (message: Message) => {
    if (message.isPlaying) return;

    try {
      // Update message to show loading state
      setMessages(prev =>
        prev.map(msg =>
          msg.id === message.id ? { ...msg, isPlaying: true } : msg
        )
      );

      // Translate the message if needed
      let textToSpeak = message.text;
      if (selectedLanguage !== 'en' && !message.translatedText) {
        const result = await translate(message.text, {
          to: selectedLanguage,
          requestOptions: {
            key: import.meta.env.VITE_GOOGLE_TRANSLATE_API_KEY,
          },
        });
        textToSpeak = result.text;
        
        // Update the message with translated text
        setMessages(prev =>
          prev.map(msg =>
            msg.id === message.id 
              ? { ...msg, translatedText: textToSpeak, isPlaying: true }
              : msg
          )
        );
      } else if (message.translatedText) {
        textToSpeak = message.translatedText;
      }

      // Use the Web Speech API for text-to-speech
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = selectedLanguage;
      utterance.onend = () => {
        setMessages(prev =>
          prev.map(msg =>
            msg.id === message.id ? { ...msg, isPlaying: false } : msg
          )
        );
      };
      speechSynthesis.speak(utterance);
      
    } catch (error) {
      console.error('Error playing audio:', error);
      setMessages(prev =>
        prev.map(msg =>
          msg.id === message.id ? { ...msg, isPlaying: false } : msg
        )
      );
    }
  };

  return (
    <div className="chat-screen">
      <div className="chat-header">
        <button className="back-button" onClick={onBack}>
          <ArrowLeft size={20} />
        </button>
        <h2>{categoryTitles[category]}</h2>
        <div className="language-selector">
          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="language-dropdown"
          >
            {languages.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="messages-container">
        <AnimatePresence>
          {messages.map((message) => (
            <ChatBubble
              key={message.id}
              message={message}
              onPlayAudio={handlePlayAudio}
              selectedLanguage={languages.find(l => l.code === selectedLanguage)?.name || ''}
            />
          ))}
          {isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="typing-indicator"
            >
              <div className="dot"></div>
              <div className="dot"></div>
              <div className="dot"></div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </AnimatePresence>
      </div>

      <form onSubmit={handleSendMessage} className="message-input-container">
        <div className="message-input-wrapper">
          <textarea
            ref={textareaRef}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your message..."
            rows={1}
          />
          <button type="submit" disabled={!inputText.trim() || isLoading}>
            <Send size={20} />
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatScreen;

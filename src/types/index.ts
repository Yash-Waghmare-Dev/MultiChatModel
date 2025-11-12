export type Category = 'share-market' | 'fitness' | 'astrology';

export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  translatedText?: string;
  isPlaying?: boolean;
}

export interface CategoryCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  onClick: () => void;
}

export interface ChatBubbleProps {
  message: Message;
  onPlayAudio: (message: Message) => void;
  selectedLanguage: string;
}

export interface LanguageOption {
  code: string;
  name: string;
}

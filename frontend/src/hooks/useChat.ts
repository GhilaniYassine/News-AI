import { useState, useCallback } from 'react';
import { chatApi, ApiError } from '@/lib/api';

export interface ChatMessage {
  id: string;
  content: string;
  sender: 'user' | 'agent';
  timestamp: Date;
}

const createWelcomeMessage = (): ChatMessage => ({
  id: 'welcome',
  content: "👋 Hi! I'm Vantage AI, your news companion. I can help you summarize articles, find newsletters by topic, or give you brief overviews of what's happening. What would you like to explore?",
  sender: 'agent',
  timestamp: new Date(),
});

export const useChat = () => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [createWelcomeMessage()]);
  const [isTyping, setIsTyping] = useState(false);

  const sendMessage = useCallback(async (content: string) => {
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      content,
      sender: 'user',
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);

    let responseContent: string;
    try {
      const response = await chatApi.send(content);
      responseContent = response.content;
    } catch (error) {
      responseContent = error instanceof ApiError
        ? `Sorry, something went wrong: ${error.message}`
        : "Sorry, I couldn't reach Vantage AI. Please check your connection and try again.";
    }

    const agentMessage: ChatMessage = {
      id: (Date.now() + 1).toString(),
      content: responseContent,
      sender: 'agent',
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, agentMessage]);
    setIsTyping(false);
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([createWelcomeMessage()]);
  }, []);

  return {
    messages,
    isTyping,
    sendMessage,
    clearMessages,
  };
};

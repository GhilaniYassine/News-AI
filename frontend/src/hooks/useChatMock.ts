import { useState, useCallback } from 'react';

export interface ChatMessage {
  id: string;
  content: string;
  sender: 'user' | 'agent';
  timestamp: Date;
}

const generateResponse = (message: string): string => {
  const lowerMessage = message.toLowerCase();
  
  // Tech summary responses
  if (lowerMessage.includes('tech') && (lowerMessage.includes('summary') || lowerMessage.includes('summarize'))) {
    return "Here are today's top tech highlights:\n\n• AI chips surge 340% in data center demand\n• Open-source LLMs gain enterprise adoption\n• Quantum computing reaches new stability milestones";
  }
  
  // Finance/Crypto responses
  if (lowerMessage.includes('crypto') || lowerMessage.includes('finance')) {
    return "You have 2 finance newsletters in your feed:\n\n• 'Crypto Pulse Weekly' - Regulatory clarity drives institutional adoption\n• 'MacroLens FX' - Central bank digital currencies gain momentum globally";
  }
  
  // World politics responses
  if (lowerMessage.includes('world') || lowerMessage.includes('politics')) {
    return "Key global themes today:\n\n• Energy transition accelerates with international cooperation\n• Trade policy shifts reshape supply chains\n• Climate agreements drive new geopolitical alliances";
  }
  
  // Brief mode responses
  if (lowerMessage.includes('brief') || lowerMessage.includes('short')) {
    return "Brief mode activated: All responses will be concise (≤20 words).";
  }
  
  // Health responses
  if (lowerMessage.includes('health')) {
    return "Health newsletter highlight: Digital therapeutics show 80% patient engagement rates in mental health treatment platforms.";
  }
  
  // Sports responses
  if (lowerMessage.includes('sports')) {
    return "Sports update: Carbon-neutral stadiums leading sustainability revolution, with 40% energy reduction through smart building systems.";
  }
  
  // Environment responses
  if (lowerMessage.includes('environment') || lowerMessage.includes('climate')) {
    return "Environmental breakthrough: Ocean cleanup technology removes tons of plastic while AI monitors marine ecosystem health in real-time.";
  }
  
  // Summarize today
  if (lowerMessage.includes('today') && lowerMessage.includes('summar')) {
    return "Today's top stories across categories:\n\n• Tech: AI chip demand surge\n• Finance: Crypto regulation clarity\n• World: Energy cooperation accelerates\n• Health: Digital therapeutics breakthrough";
  }
  
  // Default helpful response
  return "I can help you with summaries and insights on Tech, Finance, World politics, Health, Sports, or Environment. Try asking about specific topics or say 'summarize today' for highlights.";
};

export const useChatMock = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      content: "👋 Hi! I'm Pulse AI, your news companion. I can help you summarize articles, find newsletters by topic, or give you brief overviews of what's happening. What would you like to explore?",
      sender: 'agent',
      timestamp: new Date(),
    }
  ]);
  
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

    // Simulate AI thinking time
    await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 1200));

    const response = generateResponse(content);
    const agentMessage: ChatMessage = {
      id: (Date.now() + 1).toString(),
      content: response,
      sender: 'agent',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, agentMessage]);
    setIsTyping(false);
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([
      {
        id: 'welcome',
        content: "👋 Hi! I'm Pulse AI, your news companion. I can help you summarize articles, find newsletters by topic, or give you brief overviews of what's happening. What would you like to explore?",
        sender: 'agent',
        timestamp: new Date(),
      }
    ]);
  }, []);

  return {
    messages,
    isTyping,
    sendMessage,
    clearMessages,
  };
};
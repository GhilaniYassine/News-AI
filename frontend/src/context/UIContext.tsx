import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

interface UIContextType {
  isChatOpen: boolean;
  setChatOpen: (open: boolean) => void;
  toggleChat: () => void;
  pendingChatMessage: string | null;
  openChatWithMessage: (message: string) => void;
  consumePendingChatMessage: () => void;
}

const UIContext = createContext<UIContextType | undefined>(undefined);

interface UIProviderProps {
  children: ReactNode;
}

export const UIProvider: React.FC<UIProviderProps> = ({ children }) => {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [pendingChatMessage, setPendingChatMessage] = useState<string | null>(null);

  const setChatOpen = useCallback((open: boolean) => {
    setIsChatOpen(open);
  }, []);

  const toggleChat = useCallback(() => {
    setIsChatOpen(prev => !prev);
  }, []);

  // Opens the chat panel with a suggestion pre-filled into the input (not
  // auto-sent) - used by AISidePanel's quick-suggestion buttons.
  const openChatWithMessage = useCallback((message: string) => {
    setPendingChatMessage(message);
    setIsChatOpen(true);
  }, []);

  const consumePendingChatMessage = useCallback(() => {
    setPendingChatMessage(null);
  }, []);

  const value = {
    isChatOpen,
    setChatOpen,
    toggleChat,
    pendingChatMessage,
    openChatWithMessage,
    consumePendingChatMessage,
  };

  return (
    <UIContext.Provider value={value}>
      {children}
    </UIContext.Provider>
  );
};

export const useUI = () => {
  const context = useContext(UIContext);
  if (context === undefined) {
    throw new Error('useUI must be used within a UIProvider');
  }
  return context;
};

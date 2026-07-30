import React, { createContext, useContext, useState, ReactNode } from 'react';

interface UIContextType {
  isChatOpen: boolean;
  setChatOpen: (open: boolean) => void;
  toggleChat: () => void;
}

const UIContext = createContext<UIContextType | undefined>(undefined);

interface UIProviderProps {
  children: ReactNode;
}

export const UIProvider: React.FC<UIProviderProps> = ({ children }) => {
  const [isChatOpen, setIsChatOpen] = useState(false);

  const setChatOpen = (open: boolean) => {
    setIsChatOpen(open);
  };

  const toggleChat = () => {
    setIsChatOpen(prev => !prev);
  };

  const value = {
    isChatOpen,
    setChatOpen,
    toggleChat,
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
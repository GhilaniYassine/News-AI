import React from 'react';
import { MessageSquare, Sparkles, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUI } from '@/context/UIContext';

const AISidePanel: React.FC = () => {
  const { toggleChat } = useUI();

  const suggestions = [
    {
      icon: <Sparkles className="w-4 h-4" />,
      text: "Summarize today's top stories",
      action: () => {
        toggleChat();
        // In a real app, we'd also pre-fill the chat input
      }
    },
    {
      icon: <Zap className="w-4 h-4" />,
      text: "Show me crypto updates",
      action: () => {
        toggleChat();
      }
    },
    {
      icon: <MessageSquare className="w-4 h-4" />,
      text: "What's new in tech?",
      action: () => {
        toggleChat();
      }
    }
  ];

  return (
    <div className="flex flex-col items-center justify-center h-full p-8 text-center">
      {/* AI Avatar */}
      <div className="relative mb-6">
        <div className="w-24 h-24 bg-gradient-to-br from-accent to-accent-2 rounded-full flex items-center justify-center mb-4 animate-float">
          <Sparkles className="w-12 h-12 text-white" />
        </div>
        
        {/* Wave indicator */}
        <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-accent-2 rounded-full flex items-center justify-center animate-pulse-soft">
          <span className="text-white text-xs">👋</span>
        </div>
      </div>

      {/* Welcome Text */}
      <h3 className="text-xl font-semibold text-white mb-2">
        Hi there! I'm Pulse AI
      </h3>
      <p className="text-text-muted mb-6 leading-relaxed">
        I can help you summarize articles, find specific topics, or give you quick insights. What would you like to explore?
      </p>

      {/* Press to Chat Button */}
      <Button 
        variant="pill" 
        size="lg" 
        onClick={toggleChat}
        className="mb-6 hover-glow group"
      >
        <MessageSquare className="w-5 h-5 group-hover:scale-110 transition-transform" />
        Press to Chat
      </Button>

      {/* Quick Suggestions */}
      <div className="space-y-2 w-full max-w-xs">
        <p className="text-xs text-text-muted mb-3">Quick actions:</p>
        {suggestions.map((suggestion, index) => (
          <button
            key={index}
            onClick={suggestion.action}
            className="w-full flex items-center gap-3 p-3 text-left bg-surface/30 hover:bg-surface/60 border border-border/50 hover:border-accent/30 rounded-lg text-text-muted hover:text-white transition-all group"
          >
            <div className="text-accent group-hover:text-accent-2 transition-colors">
              {suggestion.icon}
            </div>
            <span className="text-sm">{suggestion.text}</span>
          </button>
        ))}
      </div>

      {/* Keyboard Shortcut */}
      <div className="mt-8 p-3 bg-surface/20 border border-border/30 rounded-lg">
        <p className="text-xs text-text-muted">
          Press <kbd className="px-1 py-0.5 bg-surface rounded text-xs">Shift + C</kbd> to open chat
        </p>
      </div>
    </div>
  );
};

export default AISidePanel;
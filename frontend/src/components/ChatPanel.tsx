import React, { useState, useRef, useEffect } from 'react';
import { Send, X, MessageSquare, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useChat } from '@/hooks/useChat';
import { useUI } from '@/context/UIContext';

const ChatPanel: React.FC = () => {
  const [inputMessage, setInputMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { messages, isTyping, sendMessage } = useChat();
  const { setChatOpen, pendingChatMessage, consumePendingChatMessage } = useUI();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    // Focus input when chat opens
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    // A quick-suggestion elsewhere in the app (AISidePanel) pre-fills the
    // input rather than auto-sending, so the user can edit before sending.
    if (pendingChatMessage) {
      setInputMessage(pendingChatMessage);
      consumePendingChatMessage();
      inputRef.current?.focus();
    }
  }, [pendingChatMessage, consumePendingChatMessage]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || isTyping) return;

    const message = inputMessage.trim();
    setInputMessage('');
    await sendMessage(message);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInputMessage(suggestion);
  };

  const suggestions = [
    "Summarize today's tech news",
    "Show me finance updates",
    "What's trending in world news?",
    "Enable brief mode"
  ];

  const formatMessage = (content: string) => {
    // Simple formatting for bullet points and line breaks
    return content.split('\n').map((line, index) => (
      <React.Fragment key={index}>
        {line}
        {index < content.split('\n').length - 1 && <br />}
      </React.Fragment>
    ));
  };

  return (
    <div className="flex flex-col h-full bg-card border-l border-border">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-accent/20 rounded-lg flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-accent animate-pulse-soft" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Vantage AI</h3>
              <p className="text-xs text-text-muted">Your news companion</p>
            </div>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setChatOpen(false)}
            className="text-text-muted hover:text-foreground"
            aria-label="Close chat"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div 
            key={message.id}
            className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div 
              className={`max-w-[80%] p-3 rounded-lg ${
                message.sender === 'user'
                  ? 'bg-accent text-white ml-4'
                  : 'bg-surface text-text mr-4'
              }`}
            >
              <div className="text-sm leading-relaxed">
                {formatMessage(message.content)}
              </div>
              <div className="text-xs opacity-70 mt-1">
                {message.timestamp.toLocaleTimeString([], { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </div>
            </div>
          </div>
        ))}
        
        {/* Typing Indicator */}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-surface text-text p-3 rounded-lg mr-4">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Suggestions */}
      {messages.length <= 1 && (
        <div className="px-4 pb-4">
          <p className="text-xs text-text-muted mb-2">Try asking:</p>
          <div className="grid grid-cols-1 gap-2">
            {suggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => handleSuggestionClick(suggestion)}
                className="text-left text-xs p-2 bg-surface/50 hover:bg-surface rounded border border-border hover:border-accent/30 text-text-muted hover:text-accent transition-all"
                disabled={isTyping}
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="p-4 border-t border-border">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Ask about news, topics, or summaries..."
            className="flex-1 px-3 py-2 text-sm bg-surface border border-border rounded-md text-foreground placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
            disabled={isTyping}
          />
          <Button
            type="submit"
            variant="hero"
            size="sm"
            disabled={!inputMessage.trim() || isTyping}
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </Button>
        </form>
        
        {/* Keyboard shortcut hint */}
        <p className="text-xs text-text-muted mt-2 text-center">
          Press <kbd className="px-1 py-0.5 bg-surface rounded text-xs">Shift + C</kbd> to toggle chat
        </p>
      </div>
    </div>
  );
};

export default ChatPanel;
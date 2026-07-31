import React from 'react';
import {
  Zap,
  FileText,
  Search,
  BookOpen,
  MessageSquare,
  Eye,
  Sparkles
} from 'lucide-react';
import { Card } from '@/components/ui/card';

interface Feature {
  icon: React.ReactNode;
  title: string;
  description: string;
  highlights: string[];
}

const features: Feature[] = [
  {
    icon: <Zap className="w-8 h-8" />,
    title: "Personalized Feeds",
    description: "AI curates news based on your interests and reading habits.",
    highlights: ["Smart topic detection", "Learning preferences", "Zero noise"]
  },
  {
    icon: <FileText className="w-8 h-8" />,
    title: "One-click Summaries", 
    description: "Get the essence of any article in seconds with AI-powered summaries.",
    highlights: ["Key points extraction", "Instant insights", "Time-saving"]
  },
  {
    icon: <Search className="w-8 h-8" />,
    title: "Topic Explorer",
    description: "Discover trending topics and dive deep into areas that matter to you.",
    highlights: ["Trending analysis", "Topic clustering", "Deep exploration"]
  },
  {
    icon: <BookOpen className="w-8 h-8" />,
    title: "Save & Collections",
    description: "Organize your reading with smart collections and newsletter subscriptions.",
    highlights: ["Smart organization", "Reading lists", "Cross-device sync"]
  },
  {
    icon: <MessageSquare className="w-8 h-8" />,
    title: "AI Chat Assistant",
    description: "Ask questions about articles, get context, and explore related topics.",
    highlights: ["Contextual Q&A", "Topic connections", "Natural conversation"]
  },
  {
    icon: <Eye className="w-8 h-8" />,
    title: "Distraction-free Reader",
    description: "Clean, focused reading experience optimized for comprehension.",
    highlights: ["Typography focused", "No distractions", "Reading analytics"]
  }
];

const FeatureGrid: React.FC = () => {
  return (
    <section id="features" className="py-24 bg-gradient-subtle">
      <div className="content-width">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-accent/10 border border-accent/20 rounded-full px-4 py-2 mb-6">
            <Sparkles className="w-4 h-4 text-accent animate-pulse-soft" />
            <span className="text-sm font-medium text-accent">AI Features</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            News reading, 
            <span className="text-gradient"> reimagined</span>
          </h2>
          <p className="text-xl text-text-muted max-w-3xl mx-auto">
            Experience the future of news consumption with AI-powered features designed to save time and enhance understanding.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card
              key={index}
              variant="interactive"
              glow
              className="group p-8 animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Icon */}
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-lg bg-accent/10 text-accent mb-6 group-hover:bg-accent/20 transition-colors">
                {feature.icon}
              </div>

              {/* Content */}
              <h3 className="text-xl font-semibold text-foreground mb-4 group-hover:text-accent transition-colors">
                {feature.title}
              </h3>
              <p className="text-text-muted mb-6 leading-relaxed">
                {feature.description}
              </p>

              {/* Highlights */}
              <ul className="space-y-2">
                {feature.highlights.map((highlight, highlightIndex) => (
                  <li key={highlightIndex} className="flex items-center gap-2 text-sm text-text-muted">
                    <div className="w-1 h-1 bg-accent-2 rounded-full"></div>
                    {highlight}
                  </li>
                ))}
              </ul>

              {/* AI Focus Badge */}
              {(index === 1 || index === 4) && (
                <div className="mt-4 inline-flex items-center gap-1 bg-accent-2/10 border border-accent-2/20 rounded-full px-3 py-1">
                  <Sparkles className="w-3 h-3 text-accent-2" />
                  <span className="text-xs font-medium text-accent-2">AI Focus</span>
                </div>
              )}
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeatureGrid;
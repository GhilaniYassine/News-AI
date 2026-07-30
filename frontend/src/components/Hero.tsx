import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { newsApi } from '@/lib/api';
import heroImage from '@/assets/hero-bg.jpg';

const Hero: React.FC = () => {
  const scrollToFeatures = () => {
    const element = document.getElementById('features');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Public landing page, so this hits the AllowAny /api/articles/ endpoint
  // (newest-first) rather than showing static copy labeled "Live". Shares a
  // query key with TrendingCarousel's identical call further down the page,
  // so TanStack Query dedupes it into a single request instead of two.
  const { data } = useQuery({
    queryKey: ['landing-articles'],
    queryFn: () => newsApi.list({}),
    staleTime: 5 * 60 * 1000,
  });
  const headlines = data?.newsletters.slice(0, 6).map((n) => n.title) ?? [];

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-background/80 via-background/60 to-transparent"></div>
      </div>

      {/* Floating Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-accent/30 rounded-full animate-float"></div>
        <div className="absolute top-1/3 right-1/3 w-1 h-1 bg-accent-2/40 rounded-full animate-float" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-1/4 left-1/3 w-1.5 h-1.5 bg-accent/20 rounded-full animate-float" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Content */}
      <div className="relative z-10 content-width text-center">
        <div className="max-w-4xl mx-auto animate-fade-in">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-accent/10 border border-accent/20 rounded-full px-4 py-2 mb-8">
            <Sparkles className="w-4 h-4 text-accent animate-pulse-soft" />
            <span className="text-sm font-medium text-accent">AI-Powered News Platform</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            <span className="text-gradient">Your AI-powered</span>
            <br />
            <span className="text-white">newsroom.</span>
          </h1>

          {/* Subheadline */}
          <p className="text-xl md:text-2xl text-text-muted mb-12 max-w-3xl mx-auto leading-relaxed">
            Follow topics you love, read faster with summaries, and chat with an AI news companion that understands what matters to you.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link to="/signup">
              <Button variant="hero" size="xl" className="group">
                Get Started
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Button 
              variant="hero-outline" 
              size="xl"
              onClick={scrollToFeatures}
            >
              Explore Features
            </Button>
          </div>

          {/* Ticker */}
          {headlines.length > 0 && (
            <div className="relative overflow-hidden rounded-lg glass p-4 max-w-4xl mx-auto">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-2 h-2 bg-accent rounded-full animate-pulse-soft"></div>
                <span className="text-sm font-medium text-accent">Live Headlines</span>
              </div>
              <div className="overflow-hidden">
                <div className="ticker flex gap-8 whitespace-nowrap">
                  {headlines.map((headline, index) => (
                    <span key={index} className="text-text-muted">
                      {headline}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Gradient */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent"></div>
    </section>
  );
};

export default Hero;
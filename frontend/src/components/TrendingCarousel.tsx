import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight, BookmarkPlus, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface TrendingItem {
  id: string;
  title: string;
  category: string;
  source: string;
  image: string;
  trending: boolean;
}

const trendingItems: TrendingItem[] = [
  {
    id: '1',
    title: 'AI Chip Revolution Reshapes Data Centers',
    category: 'Tech',
    source: 'Tech Orbit Daily',
    image: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=400&h=250&fit=crop',
    trending: true,
  },
  {
    id: '2',
    title: 'Crypto Markets Signal Major Policy Shifts',
    category: 'Finance',
    source: 'Crypto Pulse Weekly',
    image: 'https://images.unsplash.com/photo-1621761191319-c6fb62004040?w=400&h=250&fit=crop',
    trending: true,
  },
  {
    id: '3',
    title: 'Global Energy Transition Accelerates',
    category: 'World',
    source: 'Global Brief',
    image: 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=400&h=250&fit=crop',
    trending: true,
  },
  {
    id: '4',
    title: 'Digital Therapeutics Show Breakthrough',
    category: 'Health',
    source: 'Health Matters',
    image: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&h=250&fit=crop',
    trending: false,
  },
  {
    id: '5',
    title: 'Streaming Wars Enter Interactive Phase',
    category: 'Culture',
    source: 'Culture Wire',
    image: 'https://images.unsplash.com/photo-1489599511276-ac2043dd0554?w=400&h=250&fit=crop',
    trending: false,
  }
];

const TrendingCarousel: React.FC = () => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 320;
      const currentScroll = scrollContainerRef.current.scrollLeft;
      const targetScroll = direction === 'left' 
        ? currentScroll - scrollAmount 
        : currentScroll + scrollAmount;
      
      scrollContainerRef.current.scrollTo({
        left: targetScroll,
        behavior: 'smooth'
      });
    }
  };

  return (
    <section id="trending" className="py-24 bg-background">
      <div className="content-width">
        {/* Header */}
        <div className="flex items-center justify-between mb-12">
          <div>
            <div className="inline-flex items-center gap-2 bg-accent/10 border border-accent/20 rounded-full px-4 py-2 mb-4">
              <TrendingUp className="w-4 h-4 text-accent animate-pulse-soft" />
              <span className="text-sm font-medium text-accent">Trending Now</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-white">
              What's <span className="text-gradient">buzzing</span>
            </h2>
          </div>
          
          {/* Navigation Controls */}
          <div className="hidden md:flex gap-2">
            <Button
              variant="glass"
              size="icon"
              onClick={() => scroll('left')}
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <Button
              variant="glass"
              size="icon"
              onClick={() => scroll('right')}
            >
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Carousel Container */}
        <div className="relative">
          <div 
            ref={scrollContainerRef}
            className="flex gap-6 overflow-x-auto pb-4"
            style={{ 
              scrollbarWidth: 'none', 
              msOverflowStyle: 'none'
            }}
          >
            {trendingItems.map((item, index) => (
              <div 
                key={item.id}
                className="flex-shrink-0 w-80 group snap-start"
              >
                <div className="glass-strong rounded-lg overflow-hidden hover-lift hover-glow transition-all duration-300">
                  {/* Image */}
                  <div className="relative overflow-hidden">
                    <img 
                      src={item.image} 
                      alt={item.title}
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                    
                    {/* Trending Badge */}
                    {item.trending && (
                      <div className="absolute top-4 left-4 flex items-center gap-1 bg-accent/90 backdrop-blur-sm rounded-full px-3 py-1">
                        <TrendingUp className="w-3 h-3 text-white" />
                        <span className="text-xs font-medium text-white">Trending</span>
                      </div>
                    )}
                    
                    {/* Save Button */}
                    <button className="absolute top-4 right-4 w-8 h-8 bg-surface/80 backdrop-blur-sm hover:bg-surface rounded-full flex items-center justify-center text-text-muted hover:text-accent transition-colors">
                      <BookmarkPlus className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <div className="flex items-center gap-2 mb-3">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                        item.category === 'Tech' ? 'bg-accent/10 text-accent' :
                        item.category === 'Finance' ? 'bg-accent-2/10 text-accent-2' :
                        item.category === 'World' ? 'bg-orange-500/10 text-orange-400' :
                        item.category === 'Health' ? 'bg-green-500/10 text-green-400' :
                        'bg-purple-500/10 text-purple-400'
                      }`}>
                        {item.category}
                      </span>
                      <span className="text-xs text-text-muted">•</span>
                      <span className="text-xs text-text-muted">{item.source}</span>
                    </div>
                    
                    <h3 className="text-lg font-semibold text-white leading-tight group-hover:text-accent transition-colors">
                      {item.title}
                    </h3>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {/* Peek indication */}
          <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-background to-transparent pointer-events-none"></div>
        </div>

        {/* Mobile Navigation */}
        <div className="flex md:hidden justify-center gap-2 mt-8">
          <Button
            variant="glass"
            size="sm"
            onClick={() => scroll('left')}
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </Button>
          <Button
            variant="glass"
            size="sm"
            onClick={() => scroll('right')}
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </section>
  );
};

export default TrendingCarousel;
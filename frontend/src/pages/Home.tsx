import React from 'react';
import Hero from '@/components/Hero';
import FeatureGrid from '@/components/FeatureGrid';
import TrendingCarousel from '@/components/TrendingCarousel';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

// NavBar and Footer are provided by MarketingLayout, which wraps this page.
const Home: React.FC = () => {
  useDocumentTitle('PulseWave News AI - Your AI-Powered Newsroom');

  return (
    <main>
      <Hero />
      <FeatureGrid />
      <TrendingCarousel />
    </main>
  );
};

export default Home;
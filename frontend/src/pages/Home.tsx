import React from 'react';
import NavBar from '@/components/NavBar';
import Hero from '@/components/Hero';
import FeatureGrid from '@/components/FeatureGrid';
import TrendingCarousel from '@/components/TrendingCarousel';
import Footer from '@/components/Footer';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

const Home: React.FC = () => {
  useDocumentTitle('PulseWave News AI - Your AI-Powered Newsroom');

  return (
    <div className="min-h-screen bg-background">
      <NavBar />
      <main>
        <Hero />
        <FeatureGrid />
        <TrendingCarousel />
      </main>
      <Footer />
    </div>
  );
};

export default Home;
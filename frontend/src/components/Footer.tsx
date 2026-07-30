import React from 'react';
import { Link } from 'react-router-dom';
import { Waves, Github } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer id="contact" className="bg-surface border-t border-border py-16">
      <div className="content-width">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 text-xl font-bold text-white mb-4">
              <Waves className="w-6 h-6 text-accent" />
              PulseWave News AI
            </div>
            <p className="text-text-muted max-w-md leading-relaxed">
              Your AI-powered newsroom. Stay informed with personalized feeds, instant summaries, and intelligent insights.
            </p>
            <div className="flex gap-4 mt-6">
              <a
                href="https://github.com/GhilaniYassine/News-AI"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="View source on GitHub"
                className="w-10 h-10 bg-accent/10 hover:bg-accent/20 rounded-lg flex items-center justify-center text-accent hover:text-accent-2 transition-all"
              >
                <Github className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Product Links */}
          <div>
            <h3 className="font-semibold text-white mb-4">Product</h3>
            <ul className="space-y-3">
              <li><a href="#features" className="text-text-muted hover:text-accent transition-colors">Features</a></li>
              <li><a href="#trending" className="text-text-muted hover:text-accent transition-colors">Trending</a></li>
              <li><a href="#how-it-works" className="text-text-muted hover:text-accent transition-colors">How it Works</a></li>
              <li><Link to="/signup" className="text-text-muted hover:text-accent transition-colors">Get Started</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-border pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-text-muted text-sm">
            © {new Date().getFullYear()} PulseWave News AI. All rights reserved.
          </p>
          <p className="text-text-muted text-sm">
            Built with AI • Powered by Intelligence
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
import React from 'react';
import { Link } from 'react-router-dom';
import { Waves } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  iconClassName?: string;
}

const Logo: React.FC<LogoProps> = ({ className, iconClassName }) => (
  <Link
    to="/"
    className={cn(
      'inline-flex items-center gap-2 text-xl font-bold text-foreground hover:text-accent transition-colors',
      className,
    )}
  >
    <Waves className={cn('w-6 h-6 text-accent', iconClassName)} />
    PulseWave
  </Link>
);

export default Logo;

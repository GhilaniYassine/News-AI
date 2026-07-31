import React from 'react';
import { Outlet } from 'react-router-dom';
import Logo from '@/components/Logo';
import ThemeToggle from '@/components/ThemeToggle';

const AuthLayout: React.FC = () => (
  <div className="min-h-screen bg-background flex flex-col">
    <header className="flex items-center justify-between px-6 py-4 border-b border-border">
      <Logo />
      <ThemeToggle />
    </header>
    <main className="flex-1 flex items-center justify-center p-6">
      <Outlet />
    </main>
  </div>
);

export default AuthLayout;

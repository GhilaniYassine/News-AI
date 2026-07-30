import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from 'next-themes';
import { Home as HomeIcon, LayoutDashboard, LogIn, Moon, Sun, UserPlus } from 'lucide-react';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { useCommandPalette } from '@/context/CommandPaletteContext';
import { useAuth } from '@/hooks/useAuth';

const CommandPalette: React.FC = () => {
  const { isOpen, setOpen, close } = useCommandPalette();
  const { isAuthenticated } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const navigate = useNavigate();

  const go = (path: string) => {
    navigate(path);
    close();
  };

  const toggleTheme = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
    close();
  };

  return (
    <CommandDialog open={isOpen} onOpenChange={setOpen}>
      <CommandInput placeholder="Search pages and actions..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Navigate">
          <CommandItem onSelect={() => go('/')}>
            <HomeIcon />
            <span>Home</span>
          </CommandItem>
          {isAuthenticated ? (
            <CommandItem onSelect={() => go('/dashboard')}>
              <LayoutDashboard />
              <span>Dashboard</span>
            </CommandItem>
          ) : (
            <>
              <CommandItem onSelect={() => go('/login')}>
                <LogIn />
                <span>Login</span>
              </CommandItem>
              <CommandItem onSelect={() => go('/signup')}>
                <UserPlus />
                <span>Sign up</span>
              </CommandItem>
            </>
          )}
        </CommandGroup>
        <CommandGroup heading="Actions">
          <CommandItem onSelect={toggleTheme}>
            {resolvedTheme === 'dark' ? <Sun /> : <Moon />}
            <span>Toggle theme</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
};

export default CommandPalette;

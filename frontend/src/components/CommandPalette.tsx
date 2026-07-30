import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from 'next-themes';
import {
  Bookmark,
  Home as HomeIcon,
  Keyboard,
  LayoutDashboard,
  LogIn,
  LogOut,
  MessageSquare,
  Moon,
  Settings as SettingsIcon,
  Sun,
  UserPlus,
} from 'lucide-react';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command';
import KeyboardShortcutsDialog from '@/components/KeyboardShortcutsDialog';
import { useCommandPalette } from '@/context/CommandPaletteContext';
import { useUI } from '@/context/UIContext';
import { useAuth } from '@/hooks/useAuth';
import { TOPIC_CATEGORIES, SAVED_FILTER } from '@/lib/categories';

const CommandPalette: React.FC = () => {
  const { isOpen, setOpen, close } = useCommandPalette();
  const { setChatOpen } = useUI();
  const { isAuthenticated, logout } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const navigate = useNavigate();
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  const go = (path: string) => {
    navigate(path);
    close();
  };

  const toggleTheme = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
    close();
  };

  const openChat = () => {
    navigate('/dashboard');
    setChatOpen(true);
    close();
  };

  const openShortcuts = () => {
    close();
    setShortcutsOpen(true);
  };

  return (
    <>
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
              <>
                <CommandItem onSelect={() => go('/dashboard')}>
                  <LayoutDashboard />
                  <span>Dashboard</span>
                </CommandItem>
                <CommandItem onSelect={() => go('/settings')}>
                  <SettingsIcon />
                  <span>Settings</span>
                </CommandItem>
              </>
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

          {isAuthenticated && (
            <>
              <CommandSeparator />
              <CommandGroup heading="Filter">
                {TOPIC_CATEGORIES.map((category) => (
                  <CommandItem key={category} onSelect={() => go(`/dashboard?category=${encodeURIComponent(category)}`)}>
                    <LayoutDashboard />
                    <span>Filter: {category}</span>
                  </CommandItem>
                ))}
                <CommandItem onSelect={() => go(`/dashboard?category=${SAVED_FILTER}`)}>
                  <Bookmark />
                  <span>Filter: Saved</span>
                </CommandItem>
              </CommandGroup>
            </>
          )}

          <CommandSeparator />
          <CommandGroup heading="Actions">
            <CommandItem onSelect={toggleTheme}>
              {resolvedTheme === 'dark' ? <Sun /> : <Moon />}
              <span>Toggle theme</span>
            </CommandItem>
            {isAuthenticated && (
              <>
                <CommandItem onSelect={openChat}>
                  <MessageSquare />
                  <span>Open chat</span>
                </CommandItem>
                <CommandItem onSelect={() => { logout(); close(); }}>
                  <LogOut />
                  <span>Sign out</span>
                </CommandItem>
              </>
            )}
          </CommandGroup>

          <CommandSeparator />
          <CommandGroup heading="Help">
            <CommandItem onSelect={openShortcuts}>
              <Keyboard />
              <span>Keyboard shortcuts</span>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>

      <KeyboardShortcutsDialog open={shortcutsOpen} onOpenChange={setShortcutsOpen} />
    </>
  );
};

export default CommandPalette;

import React from 'react';
import { Link, Outlet, useLocation, useSearchParams } from 'react-router-dom';
import { Bookmark, LogOut, Newspaper, Search, Settings as SettingsIcon } from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import Logo from '@/components/Logo';
import ThemeToggle from '@/components/ThemeToggle';
import { useAuth } from '@/hooks/useAuth';
import { useCommandPalette } from '@/context/CommandPaletteContext';
import { SAVED_FILTER, TOPIC_CATEGORIES } from '@/lib/categories';

const AppLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { open: openPalette } = useCommandPalette();

  const isDashboard = location.pathname === '/dashboard';
  const activeCategory = searchParams.get('category') ?? 'All';

  const isActive = (path: string) => location.pathname === path;
  const isCategoryActive = (category: string) => isDashboard && activeCategory === category;

  // Scope the nav to what this user actually cares about - a user who's
  // only picked Sports as a topic of interest shouldn't see Tech/Finance/etc
  // nav items they'll never want. Falls back to every category for users
  // with no preferences saved (or not yet loaded), matching the pre-personalization
  // behavior rather than showing an empty rail.
  const visibleCategories = user?.preferred_categories.length ? user.preferred_categories : TOPIC_CATEGORIES;
  const navCategories = ['All', ...visibleCategories];

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <Logo className="px-2 py-1.5 text-lg font-bold text-foreground" iconClassName="w-5 h-5" />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>News</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {navCategories.map((category) => (
                  <SidebarMenuItem key={category}>
                    <SidebarMenuButton asChild isActive={isCategoryActive(category)}>
                      <Link to={category === 'All' ? '/dashboard' : `/dashboard?category=${encodeURIComponent(category)}`}>
                        <Newspaper />
                        <span>{category}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
                <SidebarMenuItem>
                  <SidebarMenuButton asChild isActive={isCategoryActive(SAVED_FILTER)}>
                    <Link to={`/dashboard?category=${SAVED_FILTER}`}>
                      <Bookmark />
                      <span>Saved</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={isActive('/settings')}>
                <Link to="/settings">
                  <SettingsIcon />
                  <span>Settings</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={() => logout()}>
                <LogOut />
                <span>Sign Out</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex items-center justify-between gap-4 border-b border-border bg-background/80 backdrop-blur-sm px-4 py-3 sticky top-0 z-10">
          <SidebarTrigger />
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={openPalette}
              className="gap-2 text-muted-foreground"
            >
              <Search className="h-4 w-4" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden sm:inline text-xs bg-muted px-1.5 py-0.5 rounded">&#8984;K</kbd>
            </Button>
            <ThemeToggle />
          </div>
        </header>
        <Outlet />
      </SidebarInset>
    </SidebarProvider>
  );
};

export default AppLayout;

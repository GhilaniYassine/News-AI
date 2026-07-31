import React, { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { authApi, ApiError } from '@/lib/api';
import { toast } from '@/hooks/use-toast';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import TopicPicker from '@/components/TopicPicker';
import ThemeToggle from '@/components/ThemeToggle';

// ProtectedRoute guarantees an authenticated user by the time this renders.
const Settings: React.FC = () => {
  useDocumentTitle('Settings | Vantage News AI');

  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [topics, setTopics] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const initializedRef = useRef(false);

  // user is null until the session query resolves, so seed `topics` here
  // rather than as useState's initializer (which would only ever see the
  // pre-load null and never re-run once the real value arrives).
  useEffect(() => {
    if (user && !initializedRef.current) {
      setTopics(user.preferred_categories);
      initializedRef.current = true;
    }
  }, [user]);

  if (!user) return null;

  const isDirty = JSON.stringify([...topics].sort()) !== JSON.stringify([...user.preferred_categories].sort());

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const updated = await authApi.updatePreferences(topics);
      queryClient.setQueryData(['auth', 'me'], updated);
      toast({
        title: 'Preferences saved',
        description: 'Your topics of interest have been updated.',
      });
    } catch (error) {
      toast({
        title: 'Something went wrong',
        description: error instanceof ApiError ? error.message : "Couldn't save your preferences. Please try again.",
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="content-narrow py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-text-muted">Manage your account, preferences, and appearance.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
          <CardDescription>Your account details.</CardDescription>
        </CardHeader>
        <CardContent className="divide-y divide-border">
          <div className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
            <span className="text-sm text-text-muted">Name</span>
            <span className="text-sm font-medium text-foreground">{user.first_name} {user.last_name}</span>
          </div>
          <div className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
            <span className="text-sm text-text-muted">Email</span>
            <span className="text-sm font-medium text-foreground">{user.email}</span>
          </div>
          <div className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
            <span className="text-sm text-text-muted">Plan</span>
            <Badge variant={user.is_vip ? 'default' : 'secondary'}>{user.is_vip ? 'VIP' : 'Free'}</Badge>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Preferred categories</CardTitle>
          <CardDescription>Choose the topics that shape your default feed.</CardDescription>
        </CardHeader>
        <CardContent>
          <TopicPicker value={topics} onChange={setTopics} disabled={isSaving} />
        </CardContent>
        <CardFooter className="justify-end">
          <Button onClick={handleSave} disabled={isSaving || !isDirty}>
            {isSaving ? 'Saving...' : 'Save changes'}
          </Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Switch between light and dark theme.</CardDescription>
        </CardHeader>
        <CardContent className="divide-y divide-border">
          <div className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
            <span className="text-sm text-text-muted">Theme</span>
            <ThemeToggle />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Settings;

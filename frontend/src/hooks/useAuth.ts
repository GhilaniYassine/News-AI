import { useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { authApi, AuthUser } from '@/lib/api';

const ME_QUERY_KEY = ['auth', 'me'];

export const useAuth = () => {
  const queryClient = useQueryClient();

  const { data: user, isLoading } = useQuery<AuthUser | null>({
    queryKey: ME_QUERY_KEY,
    queryFn: async () => {
      try {
        return await authApi.me();
      } catch {
        return null;
      }
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const login = useCallback(async (email: string, password: string, remember = false) => {
    const loggedInUser = await authApi.login(email, password, remember);
    queryClient.setQueryData(ME_QUERY_KEY, loggedInUser);
  }, [queryClient]);

  const signup = useCallback(async (
    firstName: string,
    lastName: string,
    email: string,
    password: string,
    password2: string,
    preferredCategories: string[] = [],
  ) => {
    await authApi.register({
      email, first_name: firstName, last_name: lastName, password, password2,
      preferred_categories: preferredCategories,
    });
    await login(email, password);
  }, [login]);

  const logout = useCallback(async () => {
    await authApi.logout();
    queryClient.setQueryData(ME_QUERY_KEY, null);
  }, [queryClient]);

  return {
    user: user ?? null,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    signup,
  };
};

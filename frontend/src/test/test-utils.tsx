import React, { ReactElement, ReactNode } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { UIProvider } from '@/context/UIContext';
import { CommandPaletteProvider } from '@/context/CommandPaletteContext';

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
}

interface WrapperProps {
  children: ReactNode;
}

interface RenderWithProvidersOptions extends Omit<RenderOptions, 'wrapper'> {
  /** Starting URL for MemoryRouter, e.g. '/dashboard?category=Science'. */
  route?: string;
}

function renderWithProviders(ui: ReactElement, options?: RenderWithProvidersOptions) {
  const { route = '/', ...renderOptions } = options ?? {};
  const queryClient = createTestQueryClient();

  function Wrapper({ children }: WrapperProps) {
    return (
      <QueryClientProvider client={queryClient}>
        <UIProvider>
          <CommandPaletteProvider>
            <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
          </CommandPaletteProvider>
        </UIProvider>
      </QueryClientProvider>
    );
  }

  return render(ui, { wrapper: Wrapper, ...renderOptions });
}

export * from '@testing-library/react';
export { renderWithProviders as render };

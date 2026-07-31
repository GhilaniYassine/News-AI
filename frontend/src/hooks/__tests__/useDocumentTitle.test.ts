import { describe, it, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

describe('useDocumentTitle', () => {
  it('sets document.title on mount and updates it when the title prop changes', () => {
    const { rerender } = renderHook(({ title }) => useDocumentTitle(title), {
      initialProps: { title: 'First | Vantage News AI' },
    });

    expect(document.title).toBe('First | Vantage News AI');

    rerender({ title: 'Second | Vantage News AI' });
    expect(document.title).toBe('Second | Vantage News AI');
  });
});

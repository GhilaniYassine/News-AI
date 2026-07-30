import { describe, it, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

describe('useDocumentTitle', () => {
  it('sets document.title on mount and updates it when the title prop changes', () => {
    const { rerender } = renderHook(({ title }) => useDocumentTitle(title), {
      initialProps: { title: 'First | PulseWave News AI' },
    });

    expect(document.title).toBe('First | PulseWave News AI');

    rerender({ title: 'Second | PulseWave News AI' });
    expect(document.title).toBe('Second | PulseWave News AI');
  });
});

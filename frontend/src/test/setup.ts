import '@testing-library/jest-dom/vitest';

// jsdom doesn't implement scrollIntoView; ChatPanel calls it to keep the
// message list pinned to the bottom.
if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {};
}

// jsdom doesn't implement matchMedia; next-themes' ThemeProvider reads it to
// resolve the "system" theme preference.
if (!window.matchMedia) {
  window.matchMedia = (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  } as unknown as MediaQueryList);
}

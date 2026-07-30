// Shared guard for global keyboard shortcuts: a bare letter shortcut (e.g.
// Shift+C) must not fire while the user is typing that letter into a field.
export const isTypingTarget = (target: EventTarget | null): boolean => {
  const tag = (target as HTMLElement)?.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || (target as HTMLElement)?.isContentEditable;
};

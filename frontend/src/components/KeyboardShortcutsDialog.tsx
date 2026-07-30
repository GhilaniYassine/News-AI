import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

interface KeyboardShortcutsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const SHORTCUTS = [
  { keys: ['Ctrl/⌘', 'K'], description: 'Open the command palette' },
  { keys: ['Shift', 'C'], description: 'Toggle the AI chat panel' },
  { keys: ['Esc'], description: 'Close the topmost panel or dialog' },
];

const KeyboardShortcutsDialog: React.FC<KeyboardShortcutsDialogProps> = ({ open, onOpenChange }) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="max-w-sm">
      <DialogHeader>
        <DialogTitle>Keyboard shortcuts</DialogTitle>
        <DialogDescription>Move faster through PulseWave.</DialogDescription>
      </DialogHeader>
      <ul className="space-y-3">
        {SHORTCUTS.map((shortcut) => (
          <li key={shortcut.description} className="flex items-center justify-between gap-4">
            <span className="text-sm text-text-muted">{shortcut.description}</span>
            <span className="flex gap-1">
              {shortcut.keys.map((key) => (
                <kbd key={key} className="px-1.5 py-0.5 text-xs bg-muted rounded border border-border">
                  {key}
                </kbd>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </DialogContent>
  </Dialog>
);

export default KeyboardShortcutsDialog;

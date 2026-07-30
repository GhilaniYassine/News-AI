// Single source of truth for Dashboard's category filter list, shared
// between AppLayout's nav rail (which links to ?category=X) and Dashboard
// itself (which reads that param to decide what to fetch).
export const CATEGORIES = ['All', 'Tech', 'Finance', 'World', 'Health', 'Culture', 'Sports', 'Environment', 'Science'];
export const SAVED_FILTER = 'Saved';

// Single source of truth for Dashboard's category filter list, shared
// between AppLayout's nav rail (which links to ?category=X) and Dashboard
// itself (which reads that param to decide what to fetch).
export const CATEGORIES = ['All', 'Tech', 'Finance', 'World', 'Health', 'Culture', 'Sports', 'Environment', 'Science'];
export const SAVED_FILTER = 'Saved';

// The 8 real categories, without the "All" pseudo-category - what a user
// actually picks as a topic of interest (Signup, Settings).
export const TOPIC_CATEGORIES = CATEGORIES.filter((c) => c !== 'All');

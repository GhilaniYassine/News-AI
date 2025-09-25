Title: Build a modern, responsive React news platform with AI-assisted reading and summaries

High-level product vision:
- Create “PulseWave News AI” (placeholder name; feel free to refine). It’s a news platform enhanced by an AI agent that helps users discover preferred news, read, summarize, and interact.
- The experience should be fast, modern, and editorial—optimized for newsletters and category-based reading, with an AI companion.

Tech requirements:
- Stack: React + TypeScript, React Router, Tailwind CSS (preferred) or CSS Modules, Framer Motion for micro-animations.
- State: React Context or Zustand for lightweight global state (auth, UI layout split state).
- Forms: React Hook Form + Zod for validation (or built-in validation if needed).
- Icons: React Icons or Lucide.
- Assets: SVGs or Lottie for the AI agent “waving.”
- Performance: Code-splitting per route, lazy-load heavy media, responsive images.
- Accessibility: Semantic HTML, keyboard operability, focus states, color contrast WCAG AA+.

Branding and visual direction:
- Tone: Modern editorial + tech. Professional but friendly.
- Palette: Dark-on-light with a bold accent. Example:
  - Background: #0B0E11 (dark), Surface: #101418, Card: #121821
  - Text: #E6E9EF (primary), #B3BAC5 (secondary)
  - Accent: Electric Blue #3B82F6 and Neon Green #22D3EE (for AI highlights)
  - Links/CTAs use accent with subtle glow on hover.
- Typography: 
  - Headlines: “Inter” or “Sora” bold, clean.
  - Body: “Inter” or “Source Sans 3”.
  - Use generous line-height in articles, typographic scale for hierarchy.
- Motifs: Subtle gradients, soft glassmorphism for cards, thin dividers, micro-shadows, tasteful motion.

New — Design system and tokens:
- CSS variables (or Tailwind theme extension):
  - Colors:
    - --bg: #0B0E11; --surface: #101418; --card: #121821
    - --text: #E6E9EF; --text-muted: #B3BAC5; --accent: #3B82F6; --accent-2: #22D3EE; --danger: #EF4444; --warning: #F59E0B; --success: #10B981
  - Radii: --r-xs: 6px; --r-sm: 10px; --r-md: 14px; --r-lg: 18px; --r-full: 9999px
  - Spacing scale: 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64
  - Shadows:
    - --shadow-sm: 0 1px 2px rgba(0,0,0,.2)
    - --shadow-md: 0 6px 18px rgba(0,0,0,.25), inset 0 1px 0 rgba(255,255,255,.02)
    - --shadow-lg: 0 18px 50px rgba(0,0,0,.35)
  - Blur/backdrop: --blur-sm: 6px; --blur-md: 12px; --blur-lg: 20px
  - Type scale (rem): h1 3.0, h2 2.25, h3 1.75, h4 1.5, body 1.0, small .875
- Grid/layout:
  - Content max-width: 1280px; gutters 24px; section spacing 80–120px
  - Card grid: responsive 1/2/3/4 columns with 24px gap; use container queries where supported
- Motion:
  - Duration 150–250ms, ease cubic-bezier(0.2, 0.8, 0.2, 1); respect prefers-reduced-motion
  - Stagger children 40ms in grids; parallax 2–4px for hero decor (reduced on mobile)

App structure (files/folders):
- src/
  - pages/
    - Home.tsx
    - Login.tsx
    - Signup.tsx
    - Dashboard.tsx
  - components/
    - NavBar.tsx
    - Hero.tsx
    - FeatureGrid.tsx
    - TrendingCarousel.tsx
    - NewsletterCategoryGrid.tsx
    - Footer.tsx
    - NewsletterList.tsx
    - AISidePanel.tsx
    - ChatPanel.tsx
    - Splitter.tsx (handles 2/3 + 1/3 layout on demand)
  - hooks/
    - useAuth.ts
    - useChatMock.ts
  - context/
    - UIContext.tsx (tracks isChatOpen)
  - styles/
    - globals.css
    - theme.css (CSS variables if not using Tailwind)
  - assets/
    - ai-agent-wave.json (Lottie) or ai-wave.svg
    - logos, placeholders
  - utils/
    - fakeApi.ts (hardcoded data for newsletters and chat)

New — Component library (primitives):
- Button: variants (primary, ghost, subtle, danger), sizes (sm, md, lg), loading state with spinner and aria-busy
- Card: header, body, footer slots; hover lift + gradient hairline border
- Tag/Chip: selectable, with optional icon; keyboard navigable
- Input, PasswordInput (with show/hide), Select (topics chips), Checkbox, Switch (theme)
- Modal/Drawer: focus trap, aria-modal, close on Esc; use portals; lazy-loaded
- Tooltip/Toast: for micro-feedback; toasts for “Saved” or “Copied”
- Skeleton: avatar, text lines, card; shimmer 1200ms
- Divider: hairline with subtle gradient
- EmptyState: icon + message + CTA
- Ticker: looping marquee with pause-on-hover

Routing:
  - / -> Home
  - /login
  - /signup
  - /dashboard (protected; redirect to /login if not authenticated)
- Build: Vite preferred; include Lighthouse-friendly defaults.

Navigation (NavBar):
- Layout: Left aligned brand/logo; center cluster for “Login” and “Sign Up” to satisfy “left or middle” request; right aligned anchors to Home sections (Features, Trending, How it works, Contact).
- Sticky on scroll with subtle blur. Mobile: collapsible menu; Login/Sign Up prominent in collapsed sheet.
- Include theme toggle (optional).

New — Navigation creative details:
- Visual:
  - Frosted glass bar with backdrop-blur var(--blur-md), hairline gradient border (accent to transparent), subtle shadow
  - Brand lockup: wordmark with thin pulse underline that animates on hover
- Layout:
  - Center cluster: Login | Sign Up as pill buttons; Sign Up is primary with soft glow ring (accent-2), Login is ghost
  - Right: anchors to #features, #trending, #how-it-works, #contact; underline grows from center on hover
- Mobile:
  - Left brand, right menu icon; sheet slides from right, with quick access row for Login/Sign Up at top
- States:
  - On scroll > 24px: add compact height, increase translucency for readability

Pages and sections:

1) Home page
- Hero:
  - Headline: “Your AI-powered newsroom.” 
  - Sub: “Follow topics you love, read faster with summaries, and chat with an AI news companion.”
  - Primary CTA: “Get Started” -> /signup
  - Secondary CTA: “Explore Features” -> scroll to Features
  - Visual: Editorial background with gradient, subtle ticker bar (mock headlines sliding).
  - Micro-interactions: CTA hover glow; ticker pauses on hover; subtle confetti spark on Sign Up click (once)
- FeatureGrid (3–6 cards):
  - Examples: 
    - Personalized Feeds
    - One-click Summaries
    - Topic Explorer
    - Save & Newsletter Collections
    - AI Chat Assistant
    - Distraction-free Reader
  - Card visuals: minimal icon, short headline, 1–2 bullets; 3D tilt (max 4deg) on hover for lg+, fade-in on scroll
  - Include “AI Focus Highlights” badge that animates with a gentle pulse
- TrendingCarousel:
  - Horizontally scrollable cards of trending newsletters/topics with category tags.
  - Drag momentum with snap points; “peek” of next card visible
  - Cards include category chip, save icon (toggles), and gradient tag bar
- NewsletterCategoryGrid:
  - Categories like World, Tech, Finance, Culture, Sports, Health; each card shows sample newsletter tiles.
  - Category cards with cover image, gradient overlay, and “Top publishers” row (avatars or initials)
  - Hover reveals “Explore” chevron; click scrolls to a filtered list
- How It Works:
  - 3-step: Choose topics -> Read & summarize -> Chat to dive deeper.
  - Vertical timeline on mobile, horizontal 3-step on desktop; each step with micro-illustration
- Social proof/Testimonials (placeholder quotes).
  - 3 quotes with avatar initials; star rating graphic; subtle auto-rotate every 6s
- Newsletter CTA band: “Stay in the loop—Sign up free.”
  - Full-width band with accent gradient and “Sign up free” input/CTA inline on md+ (email capture mock)
- Footer: brand, links, social, disclaimer.

2) Login page
- Objective: Center form both vertically and horizontally; no scrolling required on standard viewports (≥ 768px). Entire form fits within the viewport.
- Design: Editorial card on a soft gradient background; subtle logo; form fields large and accessible.
- Fields: Email/Username, Password; “Remember me”; “Forgot password?” link (stub).
- Validation: Inline errors; disabled submit until valid.
- Behavior: If username === "admin" and password === "admin", authenticate and redirect to /dashboard.
- Mobile: Stacks neatly, still centered; avoid long copy; keep actions visible.

New — Login design details:
- Centered card max-width 420px; stays within 80vh on md+; vertically centered grid
- Card header: tiny brand + “Welcome back” headline; gradient hairline border; shadow-lg
- Fields: large inputs with 44px min height; PasswordInput with visibility toggle
- Actions: primary “Sign in” full-width; secondary “Forgot password?” link; “Remember me” checkbox
- Keyboard:j
  - Enter submits; Tab order: username -> password -> remember -> submit
- Accessibility:
  - aria-invalid on errors; role="form"; labels with htmlFor; error id describedby linkage
- Behavior:
  - If username === admin and password === admin: set isAuthenticated = true; redirect /dashboard

3) Signup page
- Similar centering and no-scroll requirement as Login (for MD+ screens).
- Fields: Name, Email, Password, Confirm Password, Topics of interest (multi-select chips).
- CTA: “Create account”.
- Success leads to /dashboard (mock).

New — Signup design details:
- Max-width 520px; 2-column on lg for “Profile” and “Preferences”
- Fields: Name, Email, Password, Confirm; Topics chips (multi-select) with filterable search
- Password strength meter with color steps; real-time validation with Zod
- Success confetti micro-animation; redirect /dashboard

4) Dashboard page (post-login)
- Layout:
  - Top bar: “Press to Chat” pill/button at top; clicking opens a split layout: content (2/3) + AI agent chat (1/3) sliding in from the right.
  - Right side: AI agent panel shows a waving agent (Lottie or SVG) when idle.
- Left/content area:
  - “Your Newsletters” list (NewsletterList): Cards with title, source, short description, tags, “Read” and “Summarize” buttons.
  - Clicking “Read” opens an in-place article viewer modal or drawer with clean typography.
  - Clicking “Summarize” shows a short abstract (mock generated).
- Right/chat area (when open):
  - ChatPanel with hardcoded Q&A (see below), typing indicator animation, bubble timestamps.
  - Header: Agent name “Pulse AI” with wave animation; Close button to collapse split.
- Motion: Framer Motion slide-in for chat; spring easing; reduced motion respect.

New — Dashboard creative & behavior:
- Top bar:
  - Left: “Your Newsletters” title + topic filter chips (Tech, Finance, World, etc.)
  - Right: “Press to Chat” pill with a waving dot indicator; keyboard shortcut Shift + C
- Splitter:
  - Desktop: 2/3 content + 1/3 chat; drag handle to resize (optional); animate width changes
  - Mobile: Chat slides over as modal drawer; backdrop dim; close with swipe or Esc
- NewsletterList:
  - Card layout: image (16:9), title, source, tags, meta (read time), “Read” and “Summarize”
  - Read modal: distraction-free typography, next/prev arrows, progress bar for scroll
  - Summarize: inline collapse with animated height; copy-to-clipboard for summary
  - Empty state: “No newsletters yet—try another topic.” with “Browse Categories” button
  - Loading: skeletons for image/title/body; shimmer
- AISidePanel (idle):
  - Agent avatar (Lottie/SVG) waving; suggestion chips: “Summarize today”, “Crypto finance”, “World politics”, “Brief mode”
  - Pressing a suggestion opens chat with prefilled question
- ChatPanel:
  - Message bubbles with subtle gradient for agent; timestamps; typing indicator with 3-dot bounce
  - Input with quick actions: “Summarize”, “Filter: Tech”, “Brief mode”
  - Canned mapping: case-insensitive includes; default fallback: “Try asking about Tech, Finance, or World.”
  - aria-live="polite" on agent messages; role="log"; each message has aria-label

Hardcoded data and behaviors (mock):
- Auth:
  - Only special-case admin/admin -> set isAuthenticated = true.
- Newsletters (fakeApi.ts):
  - Provide ~8 newsletters across categories (Tech, Finance, World, Health, Culture).
  - Each has: id, title, source, excerpt, tags, image, content (long), summary (short).
- Summaries:
  - Pre-baked summary strings per newsletter.
- Chat (useChatMock.ts):
  - Seed conversation:
    - Q: “Summarize today’s top tech headlines.”
      A: “Here are 3 highlights: 1) AI chips surge... 2) Open-source LLMs gain adoption... 3) Privacy regs tighten in EU...”
    - Q: “Show me finance newsletters with crypto.”
      A: “You have 2 in your feed: ‘Crypto Pulse Weekly’, ‘MacroLens FX’.”
    - Q: “What’s new in world politics?”
      A: “Key themes: elections in..., energy policy shifts..., trade talks...”
    - Q: “Make it brief.”
      A: “Done: 3 bullets, 20 words total.”
  - if includes('tech') and includes('summary'): return 3 tech bullets
  - if includes('crypto') || includes('finance'): return finance newsletters in feed
  - if includes('world') || includes('politics'): return world politics overview
  - if includes('brief'): return <= 20-word response
  - else: return helpful fallback with examples
- AI agent idle:
  - When chat closed: show a small static card on the right with the waving agent illustration and “Press to Chat” hint.

New — Content model (utils/fakeApi.ts):
- Newsletter:
  - id: string
  - title: string
  - source: string
  - category: 'Tech' | 'Finance' | 'World' | 'Health' | 'Culture' | 'Sports' | 'Environment'
  - tags: string[]
  - image: string
  - excerpt: string
  - content: string (>= 6 paragraphs)
  - summary: string (2–3 sentences)
  - readTime: number (minutes)
- Example entries (expand similarly to reach ~8):
  - Tech Orbit Daily (Tech): tags ['AI','Chips','Startups']; summary “AI chips surge across data centers...”
  - Crypto Pulse Weekly (Finance): tags ['Crypto','Macro']; summary “Two crypto signals to watch...”
  - Global Brief (World): tags ['Geopolitics','Trade']; summary “Three headlines shaping policy...”

Component behavior details:
- NavBar:
  - Left: Logo. Center: Login | Sign Up buttons (primary emphasis). Right: section anchors.
  - On mobile: one menu button opens a sheet; include Login/Sign Up near top.
- Splitter:
  - Closed: content uses full width.
  - Open: content 66.666% width, chat panel 33.333% width. Animate transition.
  - Persist state in UIContext (isChatOpen).
- NewsletterList:
  - Card: image (optional), title, source, 2–3 tags, “Read”, “Summarize”.
  - “Read” -> modal/drawer article with Next/Prev navigation.
  - “Summarize” -> inline expand to reveal summary; collapse on second click.
- ChatPanel:
  - Text input with send; in mock, accept input and map to canned responses (string.includes logic).
  - Render bubbles with distinct styles (user vs agent), support line breaks and code formatting if needed.
  - When first opened, preload a greeting from agent with a waving emoji/animation.

Responsive behavior:
- Breakpoints: sm (640), md (768), lg (1024), xl (1280).
- Home:
  - Grids collapse from 3/4 columns to 1/2 on small screens.
  - Hero centers text and CTAs on small screens; image below.
- Auth pages:
  - Always vertically centered. On small screens, keep form height < 80vh; reduce spacing to avoid scroll.
- Dashboard:
  - Chat panel becomes overlay on small screens (slides over content; close button prominent).
  - Lists use single-column on mobile with touch-friendly targets.

Accessibility and usability:
- All interactive elements keyboard focusable; visible focus ring.
- ARIA roles for nav, dialog modals, and chat (aria-live for agent messages).
- Color contrast WCAG AA minimum; scalable font sizes; respect prefers-reduced-motion.

New — Accessibility specifics:
- Nav: role="navigation"; skip-to-content link visible on focus
- Modals: aria-modal="true", role="dialog", labelledby & describedby
- Chat: role="log", aria-live polite; each message buttonless but copyable with “Copy” having aria-label
- Forms: associate errors with inputs via aria-describedby; announce successful auth
- Focus management: send focus to chat input when opening; return focus to “Press to Chat” when closing

Animations and micro-interactions:
- Hover states on cards and CTAs (lift + subtle glow).
- Chat panel slide-in/out with 200–300ms duration.
- AI agent looping wave at 0.8–1.2s; pause when reduced motion.

New — Additional interactions:
- Save icon toggles with a heart “pop” scale animation
- Hover parallax on hero decor (2–4px offset); disabled on prefers-reduced-motion
- Keyboard shortcut Shift+C toggles chat; ? opens “Shortcuts” tooltip

Best practices:
- File-based organization by domain.
- Reusable primitives (Button, Card, Tag, Modal).
- Theming with CSS variables or Tailwind theme extension.
- Avoid long blocking JS; lazy load modals, Lottie.
- SEO: proper titles, meta, Open Graph for Home.

New — Performance budgets and PWA (optional):
- Performance budgets:
  - JS per route < 160KB gzip; images < 400KB total on Home initial view
  - Lottie lazy-loaded; use prefers-reduced-motion to load static SVG instead
- Images:
  - Use responsive <img srcset> or next/image-equivalent; WebP/AVIF preferred; placeholder blur
- PWA (optional stretch):
  - Installable manifest; offline cache for last-read article; add to home screen prompt

SEO:
- Title/description per route; canonical URL; Open Graph tags for Home and articles
- JSON-LD: Organization and CollectionPage schema
- Social images with brand gradient and headline overlay

Analytics (optional):
- Track: nav clicks, Sign Up, Login success/fail, “Press to Chat” open/close, Read/Summarize clicks, topic filter changes
- Respect Do Not Track; provide cookie banner only if needed (no third-party scripts by default)

Acceptance criteria (must-have):
- Home page with:
  - Sticky NavBar (Login | Sign Up centered cluster).
  - Hero, Features, Trending, Categories, How It Works, Footer present and responsive.
- Login and Signup:
  - Forms fully centered, no scrolling on md+ screens.
  - Validation and clear errors.
  - admin/admin logs in and redirects to /dashboard.
- Dashboard:
  - “Press to Chat” button opens a 2/3 + 1/3 split on desktop, overlay on mobile.
  - Right panel shows a waving AI agent and a working mock chat with canned Q&A.
  - Newsletter list with Read modal and Summarize toggle works with fake data.
- Accessibility: keyboard nav, focus rings, aria labels/roles for chat and modals.
- Performance: Lighthouse 85+ Performance and 90+ Accessibility on Home and Dashboard in dev build.

New — Expanded acceptance tests:
- Auth flows:
  - Login with wrong creds shows inline errors; admin/admin redirects to /dashboard and shows welcome toast
- Chat flows:
  - Opening chat sets focus to input; seeded greeting appears; canned responses return based on mapping
  - Mobile chat overlays content; close returns focus properly
- Newsletter flows:
  - Read modal opens with scroll lock; next/prev navigates; Esc closes
  - Summarize toggles inline; copy-to-clipboard shows toast
- Accessibility:
  - All buttons reachable via keyboard; visible focus rings; color contrast AA+
- Performance:
  - Home and Dashboard pass budgets in dev; images lazy-load; Lottie deferred

Sample content (use as placeholders):
- Newsletters:
  - “Tech Orbit Daily” (Tech), “Crypto Pulse Weekly” (Finance), “Global Brief” (World), “Health Matters” (Health), “Culture Wire” (Culture), “MacroLens FX” (Finance), “Sportline Highlights” (Sports), “EcoWatch” (Environment).
- Summaries:
  - 2–3 sentences per item with concise, neutral tone.

Developer notes:
- Use React Router for routes.
- Guard /dashboard with a simple isAuthenticated flag; set true only on admin/admin.
- Store mock data in fakeApi.ts; ensure deterministic results.
- Provide minimal unit tests for utils (optional).
- Include README with setup steps (npm i, npm run dev).

Deliverables:
- Complete React project with the above structure and behavior.
- All assets and mock data included.
- Clear instructions to run locally.

Stretch (nice-to-have, optional):
- Topic chips filter on Dashboard.
- Save to “Read Later.”
- Theme toggle (dark/light).
- Keyboard shortcut to open/close chat (e.g., Shift + C).
- Onboarding wizard to pick 3+ topics, then lands on personalized Dashboard
- “Brief mode” toggle in Chat to force concise answers

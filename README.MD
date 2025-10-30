
# PulseWave News AI 🌊

> Your AI-powered newsroom for discovering, reading, and understanding newsletters with intelligent assistance.

## 📖 Overview

PulseWave News AI is a modern, responsive news platform that combines editorial excellence with artificial intelligence. It helps users discover preferred news across multiple categories, read with enhanced summaries, and interact with an AI companion that makes news consumption effortless and personalized.

The platform features a sleek, dark-themed interface optimized for distraction-free reading, with an intelligent AI agent that can summarize articles, answer questions about current events, and help users navigate their personalized news feed.

---

## ✨ Current Features (v1.0)

### 🎯 Core Functionality

- **Personalized News Feed**: Curated newsletters across 7+ categories (Tech, Finance, World, Health, Culture, Sports, Environment)
- **AI-Powered Summaries**: One-click article summarization for quick insights
- **Intelligent Chat Assistant**: Interactive AI agent ("Pulse AI") for news exploration and Q&A
- **Category Filtering**: Dynamic topic filters for focused reading
- **Distraction-Free Reader**: Clean, typography-optimized article viewer
- **User Authentication**: Secure login/signup with session management

### 🤖 AI Agent Capabilities

- **Topic Summaries**: "Summarize today's tech headlines" → Instant 3-point briefing
- **Content Discovery**: "Show me finance newsletters with crypto" → Filtered results
- **News Analysis**: "What's new in world politics?" → Thematic overview
- **Brief Mode**: Ultra-concise responses (≤20 words) on demand
- **Contextual Understanding**: Natural language processing for user queries

```
pr1/
├── frontend/                    # React TypeScript application
│   ├── src/
│   │   ├── pages/              # Route components
│   │   │   ├── Home.tsx        # Landing page
│   │   │   ├── Login.tsx       # Authentication
│   │   │   ├── Signup.tsx      # User registration
│   │   │   └── Dashboard.tsx   # Main app (protected)
│   │   ├── components/         # Reusable UI components
│   │   │   ├── NavBar.tsx
│   │   │   ├── Hero.tsx
│   │   │   ├── FeatureGrid.tsx
│   │   │   ├── TrendingCarousel.tsx
│   │   │   ├── NewsletterList.tsx
│   │   │   ├── ChatPanel.tsx
│   │   │   ├── AISidePanel.tsx
│   │   │   └── Footer.tsx
│   │   ├── hooks/              # Custom React hooks
│   │   │   ├── useAuth.ts      # Authentication logic
│   │   │   └── useChatMock.ts  # AI chat simulation
│   │   ├── context/            # React Context providers
│   │   │   └── UIContext.tsx   # Chat panel state
│   │   ├── utils/              # Utility functions
│   │   │   └── fakeApi.ts      # Mock data (8 newsletters)
│   │   └── App.tsx             # Root component
│   └── package.json
│
├── backend/                     # Django REST API
│   └── AI_News/
│       ├── news/               # Newsletter app
│       ├── ai_agent/           # AI logic app
│       ├── accounts/           # User management
│       └── AI_News/            # Project settings
│           └── settings.py     # PostgreSQL config
│
├── requirements.txt            # Python dependencies
└── readme.md                   # This file
```


**Built with ❤️ for news enthusiasts who value both speed and depth.**

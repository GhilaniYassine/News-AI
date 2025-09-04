
# AI News Tracker

A Django-powered intelligent news discovery platform that leverages AI agents to deliver personalized content experiences for users.

## Key Features

• **Secure User Authentication** - Complete registration and login system with user profiles
• **Intelligent AI News Agent** - Smart chatbot that learns and adapts to user content preferences  
• **Personalized Content Discovery** - AI-driven article recommendations based on reading habits, preferred length, visual content, and topics
• **News Collection Management** - Save, categorize, and organize discovered articles
• **Interactive User Dashboard** - Centralized interface for AI interactions and news management

## Technology Stack

• **Backend Framework**: Django 4.x
• **AI/ML Integration**: OpenAI API with custom AI models
• **Database**: SQLite (development) → PostgreSQL (production)
• **Frontend**: HTML5, CSS3, JavaScript with Django templating
• **External APIs**: NewsAPI for content aggregation

## Project Architecture

```
pr1/
├── AI_News/         # Core project configuration
├── accounts/                # User authentication & profiles
├── dashboard/               # User interface & AI chat
├── news/                    # Article management & storage
├── ai_agent/               # AI recommendation engine
├── static/                  # CSS, JavaScript, images
└── templates/               # HTML templates (root level)
    ├── home.html
    └── about.html
```

## Installation & Setup

**1. Environment Setup**
```bash
git clone <repository>
python -m venv venv
source venv/bin/activate  # Linux/Mac
# OR
venv\Scripts\activate     # Windows
```

**2. Dependencies & Database**
```bash
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
```

**3. Create Django Apps**
```bash
python manage.py startapp accounts && \
python manage.py startapp news && \
python manage.py startapp ai_agent && \
python manage.py startapp dashboard
```

**4. Launch Development Server**
```bash
python manage.py runserver
```

## Configuration

**Environment Variables (.env file):**
```env

```

## Application Workflow

1. **User Onboarding** - Register and authenticate through the accounts system
2. **Preference Learning** - Interact with AI agent to establish content preferences
3. **Content Discovery** - AI analyzes preferences and fetches relevant articles
4. **Collection Building** - Save and organize articles in personalized collections
5. **Ongoing Optimization** - AI continuously learns from user interactions

## Design Highlights

• **Modern UI/UX** - Clean, responsive design optimized for content consumption
• **AI-Themed Aesthetics** - Professional blue/purple gradient scheme
• **Accessibility-First** - Semantic HTML with proper focus states
• **Mobile-Responsive** - Tailwind CSS utility-first approach
• **Reading-Optimized** - Typography and spacing designed for comfortable reading
<""""""""""""""""""""""""""""""""""""""""""""""""""""""""""""""""""""""""""""""""""""""""""">

Create Superuser Django
In newer versions of Django, the email field is not required when creating a superuser, but it is often used as the unique identifier if you have configured a custom user model with USERNAME_FIELD = 'email'.
 When using the default User model, the createsuperuser command prompts for a username and an optional email address.
 However, if you have defined a custom user model where the email is the primary identifier, the command will prompt for the email instead of a username.

For automated creation, you can use the --noinput flag to bypass prompts, but you must specify the --username and --email options explicitly.
 If you are using a custom user model with USERNAME_FIELD = 'email', the command will prompt for the email address, and you must ensure your custom manager is correctly defined and assigned to the user model.
 The password for the superuser created with --noinput must be set separately, but you can provide it via the DJANGO_SUPERUSER_PASSWORD environment variable to automate the entire process.

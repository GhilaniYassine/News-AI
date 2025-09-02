# AI News Tracker

A Django-powered website that uses AI agents to help users discover and track personalized news articles.

## Features

- **User Authentication**: Secure login/registration system
- **AI News Agent**: Intelligent chatbot that learns user preferences for news content
- **Personalized News Discovery**: AI finds articles based on user taste (length, visuals, topics)
- **News Management**: Save, organize, and manage discovered articles
- **Interactive Dashboard**: Central hub for AI interaction and news management

## Tech Stack

- **Backend**: Django 4.x
- **AI Integration**: OpenAI API / Custom AI models
- **Database**: SQLite (development) / PostgreSQL (production)
- **Frontend**: HTML, CSS, JavaScript (with Django templates)
- **News API**: NewsAPI or similar service

## Project Structure

```
pr1/
├── manage.py
├── requirements.txt
├── ai_news_tracker/          # Main project settings
├── accounts/                 # User authentication
├── dashboard/               # User dashboard and AI chat
├── news/                    # News articles management
├── ai_agent/               # AI agent functionality
├── static/                 # CSS, JS, images
└── templates/              # HTML templates
```

## Setup Instructions

1. Clone the repository
2. Create virtual environment: `python -m venv venv`
3. Activate virtual environment: `source venv/bin/activate`
4. Install dependencies: `pip install -r requirements.txt`
5. Run migrations: `python manage.py migrate`
6. Create superuser: `python manage.py createsuperuser`
7. Run server: `python manage.py runserver`

## Environment Variables

Create a `.env` file with:
```
SECRET_KEY=your_django_secret_key
OPENAI_API_KEY=your_openai_api_key
NEWS_API_KEY=your_news_api_key
DEBUG=True
```

## Usage

1. Register/Login to access the dashboard
2. Chat with the AI agent to describe your news preferences
3. AI discovers relevant articles based on your criteria
4. Save and organize articles in your personal collection
5. Manage your news feed and preferences

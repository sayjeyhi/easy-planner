# Structured Notes - Production-Ready Note Taking App

A full-featured Expo React Native app for structured note-taking with reusable templates and scheduled reminders.

## Features

### Rich Text Editor
- Support for H1, H2, H3 headings
- Bold text formatting
- Bullet and numbered lists
- Interactive checklists with checkboxes
- Tables with editable cells
- Clean and intuitive interface

### Templates System
- Create, edit, and delete templates
- Templates can include pre-defined rich content
- Create new notes instantly from templates
- Templates are independent from notes created from them
- Category organization for better template management

### Scheduled Reminders
- Schedule templates with daily, weekly, or custom recurrence
- Set specific times for reminders
- Push notifications remind you to fill in templates
- Tapping notification creates a new note from the template
- Full notification permission handling

### Categories & Progress Tracking
- Organize templates and notes by categories (Personal, Work, Health, Learning)
- Dashboard with comprehensive statistics:
  - Total notes and completion count
  - Overall completion rate
  - Best streak tracking
- Category-wise progress visualization
- Template-specific statistics and streaks
- Real-time progress updates

## Technology Stack

- **Framework**: Expo SDK 54 with React Native
- **Language**: TypeScript
- **Database**: Supabase (PostgreSQL)
- **State Management**: Zustand
- **Notifications**: Expo Notifications
- **Date Handling**: date-fns
- **Navigation**: Expo Router with tabs layout

## App Structure

### Screens
1. **Dashboard** - Progress tracking and statistics
2. **Notes** - View and manage all notes with filtering
3. **Templates** - Create and manage templates
4. **Settings** - App settings and category management

### Database Schema
- **Categories**: Organize templates and notes
- **Templates**: Reusable note structures with scheduling
- **Notes**: Individual note instances with completion tracking

## Key Features Details

### Note Creation
- Create notes from scratch or from templates
- Rich content editing with multiple block types
- Category assignment
- Completion tracking

### Template Scheduling
- Daily notifications at specific times
- Weekly notifications on selected days
- Custom scheduling with flexible day selection
- Automatic notification management (create/update/delete)

### Progress Tracking
- Completion streaks calculated per template
- Category-wise completion rates
- Historical data for all notes
- Visual progress indicators

## Running the App

Install dependencies:
```bash
npm install
```

Start the development server:
```bash
npm run dev
```

Build for web:
```bash
npm run build:web
```

## Environment Setup

The app requires Supabase credentials in `.env`:
```
EXPO_PUBLIC_SUPABASE_URL=your-supabase-url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

## Database Setup

The database schema is automatically created through migrations. The following tables are created:
- `categories` - Category definitions
- `templates` - Template configurations with scheduling
- `notes` - Note instances with content and completion status

All tables have Row Level Security (RLS) enabled for data protection.

## Notes

- Push notifications work on iOS and Android (not on web)
- The app uses a clean, production-ready design
- All data is stored in Supabase for persistence
- Notifications are automatically scheduled/cancelled based on template settings

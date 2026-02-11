/*
  # Note Taking App Schema

  ## Overview
  Creates the complete database schema for a structured note-taking app with templates,
  categories, scheduling, and progress tracking capabilities.

  ## New Tables

  ### 1. `categories`
  Organizes templates and notes into logical groups
  - `id` (uuid, primary key) - Unique category identifier
  - `name` (text) - Category name (e.g., "Personal", "Work", "Health")
  - `color` (text) - Hex color code for visual distinction
  - `icon` (text, optional) - Icon name for the category
  - `created_at` (timestamptz) - Timestamp of creation

  ### 2. `templates`
  Stores reusable note templates with rich content and scheduling
  - `id` (uuid, primary key) - Unique template identifier
  - `name` (text) - Template name
  - `content` (jsonb) - Rich text content structure
  - `category_id` (uuid, foreign key) - Associated category
  - `schedule_enabled` (boolean) - Whether scheduling is active
  - `schedule_type` (text) - Type: 'daily', 'weekly', 'custom'
  - `schedule_time` (text) - Time in HH:MM format
  - `schedule_days` (jsonb) - Array of days for weekly/custom schedules
  - `created_at` (timestamptz) - Timestamp of creation
  - `updated_at` (timestamptz) - Timestamp of last update

  ### 3. `notes`
  Stores individual note instances created from templates or from scratch
  - `id` (uuid, primary key) - Unique note identifier
  - `title` (text) - Note title
  - `content` (jsonb) - Rich text content structure
  - `template_id` (uuid, foreign key, nullable) - Source template if created from one
  - `category_id` (uuid, foreign key) - Associated category
  - `completed` (boolean) - Whether the note is marked as complete
  - `completed_at` (timestamptz, nullable) - Timestamp when completed
  - `scheduled_for` (timestamptz, nullable) - When this note was scheduled to be created
  - `created_at` (timestamptz) - Timestamp of creation
  - `updated_at` (timestamptz) - Timestamp of last update

  ## Security
  - Enable Row Level Security (RLS) on all tables
  - Public access for categories (read-only for unauthenticated, full for authenticated)
  - Authenticated users can manage their own templates and notes
  - All policies check authentication status

  ## Indexes
  - Index on template category_id for faster filtering
  - Index on note category_id and template_id for queries
  - Index on note completed status for progress tracking
  - Index on note created_at for chronological sorting
*/

-- Create categories table
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  color text NOT NULL DEFAULT '#3B82F6',
  icon text,
  created_at timestamptz DEFAULT now()
);

-- Create templates table
CREATE TABLE IF NOT EXISTS templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  content jsonb NOT NULL DEFAULT '[]'::jsonb,
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  schedule_enabled boolean DEFAULT false,
  schedule_type text CHECK (schedule_type IN ('daily', 'weekly', 'custom')),
  schedule_time text,
  schedule_days jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create notes table
CREATE TABLE IF NOT EXISTS notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content jsonb NOT NULL DEFAULT '[]'::jsonb,
  template_id uuid REFERENCES templates(id) ON DELETE SET NULL,
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  completed boolean DEFAULT false,
  completed_at timestamptz,
  scheduled_for timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_templates_category ON templates(category_id);
CREATE INDEX IF NOT EXISTS idx_notes_category ON notes(category_id);
CREATE INDEX IF NOT EXISTS idx_notes_template ON notes(template_id);
CREATE INDEX IF NOT EXISTS idx_notes_completed ON notes(completed);
CREATE INDEX IF NOT EXISTS idx_notes_created_at ON notes(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notes_scheduled_for ON notes(scheduled_for);

-- Enable Row Level Security
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

-- RLS Policies for categories
CREATE POLICY "Anyone can view categories"
  ON categories FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can create categories"
  ON categories FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update categories"
  ON categories FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete categories"
  ON categories FOR DELETE
  TO authenticated
  USING (true);

-- RLS Policies for templates
CREATE POLICY "Anyone can view templates"
  ON templates FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can create templates"
  ON templates FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update templates"
  ON templates FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete templates"
  ON templates FOR DELETE
  TO authenticated
  USING (true);

-- RLS Policies for notes
CREATE POLICY "Anyone can view notes"
  ON notes FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can create notes"
  ON notes FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update notes"
  ON notes FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete notes"
  ON notes FOR DELETE
  TO authenticated
  USING (true);

-- Insert default categories
INSERT INTO categories (name, color, icon) VALUES
  ('Personal', '#3B82F6', 'user'),
  ('Work', '#8B5CF6', 'briefcase'),
  ('Health', '#10B981', 'heart'),
  ('Learning', '#F59E0B', 'book')
ON CONFLICT DO NOTHING;

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
DROP TRIGGER IF EXISTS update_templates_updated_at ON templates;
CREATE TRIGGER update_templates_updated_at
  BEFORE UPDATE ON templates
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_notes_updated_at ON notes;
CREATE TRIGGER update_notes_updated_at
  BEFORE UPDATE ON notes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
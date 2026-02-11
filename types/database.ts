export interface Category {
  id: string;
  name: string;
  color: string;
  icon?: string;
  created_at: string;
}

export interface Template {
  id: string;
  name: string;
  content: RichContent[];
  category_id?: string;
  schedule_enabled: boolean;
  schedule_type?: 'daily' | 'weekly' | 'custom';
  schedule_time?: string;
  schedule_days?: number[];
  created_at: string;
  updated_at: string;
}

export interface Note {
  id: string;
  title: string;
  content: RichContent[];
  template_id?: string;
  category_id?: string;
  completed: boolean;
  completed_at?: string;
  scheduled_for?: string;
  created_at: string;
  updated_at: string;
}

export type RichContentType =
  | 'paragraph'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'bulletList'
  | 'numberedList'
  | 'checklist'
  | 'table';

export interface RichContent {
  id: string;
  type: RichContentType;
  content: string;
  checked?: boolean;
  bold?: boolean;
  rows?: string[][];
}

export interface NoteWithRelations extends Note {
  category?: Category;
  template?: Template;
}

export interface TemplateWithRelations extends Template {
  category?: Category;
}

export interface ProgressStats {
  templateId: string;
  templateName: string;
  categoryName?: string;
  totalNotes: number;
  completedNotes: number;
  currentStreak: number;
  lastCompletedDate?: string;
}

export interface CategoryStats {
  categoryId: string;
  categoryName: string;
  color: string;
  totalNotes: number;
  completedNotes: number;
  completionRate: number;
}

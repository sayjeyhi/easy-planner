import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import { Note, NoteWithRelations } from '@/types/database';

interface NotesState {
  notes: NoteWithRelations[];
  loading: boolean;
  error: string | null;
  fetchNotes: () => Promise<void>;
  createNote: (note: Omit<Note, 'id' | 'created_at' | 'updated_at'>) => Promise<Note>;
  updateNote: (id: string, updates: Partial<Note>) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  completeNote: (id: string) => Promise<void>;
  getNoteById: (id: string) => NoteWithRelations | undefined;
}

export const useNotesStore = create<NotesState>((set, get) => ({
  notes: [],
  loading: false,
  error: null,

  fetchNotes: async () => {
    set({ loading: true, error: null });
    try {
      const { data, error } = await supabase
        .from('notes')
        .select(`
          *,
          category:categories(*),
          template:templates(*)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      set({ notes: data || [], loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  createNote: async (note) => {
    try {
      const { data, error } = await supabase
        .from('notes')
        .insert([note])
        .select(`
          *,
          category:categories(*),
          template:templates(*)
        `)
        .single();

      if (error) throw error;
      set({ notes: [data, ...get().notes] });
      return data;
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  updateNote: async (id, updates) => {
    try {
      const { data, error } = await supabase
        .from('notes')
        .update(updates)
        .eq('id', id)
        .select(`
          *,
          category:categories(*),
          template:templates(*)
        `)
        .single();

      if (error) throw error;
      set({
        notes: get().notes.map((note) => (note.id === id ? data : note)),
      });
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  deleteNote: async (id) => {
    try {
      const { error } = await supabase.from('notes').delete().eq('id', id);

      if (error) throw error;
      set({
        notes: get().notes.filter((note) => note.id !== id),
      });
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  completeNote: async (id) => {
    try {
      const now = new Date().toISOString();
      const { data, error } = await supabase
        .from('notes')
        .update({ completed: true, completed_at: now })
        .eq('id', id)
        .select(`
          *,
          category:categories(*),
          template:templates(*)
        `)
        .single();

      if (error) throw error;
      set({
        notes: get().notes.map((note) => (note.id === id ? data : note)),
      });
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  getNoteById: (id) => {
    return get().notes.find((note) => note.id === id);
  },
}));

import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import { Template, TemplateWithRelations } from '@/types/database';
import {
  scheduleTemplateNotifications,
  cancelTemplateNotifications,
} from '@/lib/notifications';

interface TemplatesState {
  templates: TemplateWithRelations[];
  loading: boolean;
  error: string | null;
  fetchTemplates: () => Promise<void>;
  createTemplate: (template: Omit<Template, 'id' | 'created_at' | 'updated_at'>) => Promise<Template>;
  updateTemplate: (id: string, updates: Partial<Template>) => Promise<void>;
  deleteTemplate: (id: string) => Promise<void>;
  getTemplateById: (id: string) => TemplateWithRelations | undefined;
}

export const useTemplatesStore = create<TemplatesState>((set, get) => ({
  templates: [],
  loading: false,
  error: null,

  fetchTemplates: async () => {
    set({ loading: true, error: null });
    try {
      const { data, error } = await supabase
        .from('templates')
        .select(`
          *,
          category:categories(*)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      set({ templates: data || [], loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  createTemplate: async (template) => {
    try {
      const { data, error } = await supabase
        .from('templates')
        .insert([template])
        .select(`
          *,
          category:categories(*)
        `)
        .single();

      if (error) throw error;
      set({ templates: [data, ...get().templates] });

      if (data.schedule_enabled) {
        await scheduleTemplateNotifications(data);
      }

      return data;
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  updateTemplate: async (id, updates) => {
    try {
      const { data, error } = await supabase
        .from('templates')
        .update(updates)
        .eq('id', id)
        .select(`
          *,
          category:categories(*)
        `)
        .single();

      if (error) throw error;
      set({
        templates: get().templates.map((template) =>
          template.id === id ? data : template
        ),
      });

      await cancelTemplateNotifications(id);
      if (data.schedule_enabled) {
        await scheduleTemplateNotifications(data);
      }
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  deleteTemplate: async (id) => {
    try {
      await cancelTemplateNotifications(id);

      const { error } = await supabase
        .from('templates')
        .delete()
        .eq('id', id);

      if (error) throw error;
      set({
        templates: get().templates.filter((template) => template.id !== id),
      });
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  getTemplateById: (id) => {
    return get().templates.find((template) => template.id === id);
  },
}));

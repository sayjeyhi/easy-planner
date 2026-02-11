import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Save, CheckCircle } from 'lucide-react-native';
import { useNotesStore } from '@/store/notesStore';
import { useCategoriesStore } from '@/store/categoriesStore';
import RichTextEditor from '@/components/RichTextEditor';
import CategoryPicker from '@/components/CategoryPicker';
import { RichContent } from '@/types/database';

export default function NoteEditScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { getNoteById, createNote, updateNote } = useNotesStore();
  const { categories, fetchCategories } = useCategoriesStore();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState<RichContent[]>([]);
  const [categoryId, setCategoryId] = useState<string>('');
  const [completed, setCompleted] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchCategories();
    if (id && typeof id === 'string') {
      const note = getNoteById(id);
      if (note) {
        setTitle(note.title);
        setContent(note.content);
        setCategoryId(note.category_id || '');
        setCompleted(note.completed);
      }
    }
  }, [id]);

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a note title');
      return;
    }

    setSaving(true);
    try {
      const noteData = {
        title: title.trim(),
        content,
        category_id: categoryId || undefined,
        completed,
      };

      if (id && typeof id === 'string') {
        await updateNote(id, noteData);
      } else {
        await createNote({
          ...noteData,
          template_id: undefined,
        });
      }

      router.back();
    } catch (error) {
      Alert.alert('Error', 'Failed to save note');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView style={styles.container} behavior="padding">
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <ArrowLeft size={24} color="#007AFF" />
          </TouchableOpacity>
          <Text style={styles.title}>{id ? 'Edit Note' : 'New Note'}</Text>
          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={() => setCompleted(!completed)}
              style={styles.completeButton}
            >
              <CheckCircle
                size={24}
                color={completed ? '#34C759' : '#999'}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSave}
              style={styles.saveButton}
              disabled={saving}
            >
              <Save size={24} color="#007AFF" />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView style={styles.scrollView}>
          <View style={styles.section}>
            <Text style={styles.label}>Note Title</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="Enter note title"
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.section}>
            <CategoryPicker
              categories={categories}
              selectedCategoryId={categoryId}
              onSelect={setCategoryId}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Content</Text>
          </View>
        </ScrollView>

        <RichTextEditor
          content={content}
          onChange={setContent}
          placeholder="Start writing your note..."
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F7',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  backButton: {
    padding: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  completeButton: {
    padding: 4,
  },
  saveButton: {
    padding: 4,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    padding: 16,
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  input: {
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#DDD',
  },
});

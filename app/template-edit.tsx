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
import { ArrowLeft, Save } from 'lucide-react-native';
import { useTemplatesStore } from '@/store/templatesStore';
import { useCategoriesStore } from '@/store/categoriesStore';
import RichTextEditor from '@/components/RichTextEditor';
import CategoryPicker from '@/components/CategoryPicker';
import ScheduleSelector from '@/components/ScheduleSelector';
import { RichContent } from '@/types/database';

export default function TemplateEditScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { getTemplateById, createTemplate, updateTemplate } =
    useTemplatesStore();
  const { categories, fetchCategories } = useCategoriesStore();

  const [name, setName] = useState('');
  const [content, setContent] = useState<RichContent[]>([]);
  const [categoryId, setCategoryId] = useState<string>('');
  const [scheduleEnabled, setScheduleEnabled] = useState(false);
  const [scheduleType, setScheduleType] = useState<
    'daily' | 'weekly' | 'custom'
  >('daily');
  const [scheduleTime, setScheduleTime] = useState('09:00');
  const [scheduleDays, setScheduleDays] = useState<number[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchCategories();
    if (id && typeof id === 'string') {
      const template = getTemplateById(id);
      if (template) {
        setName(template.name);
        setContent(template.content);
        setCategoryId(template.category_id || '');
        setScheduleEnabled(template.schedule_enabled);
        setScheduleType(template.schedule_type || 'daily');
        setScheduleTime(template.schedule_time || '09:00');
        setScheduleDays(template.schedule_days || []);
      }
    }
  }, [id]);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter a template name');
      return;
    }

    setSaving(true);
    try {
      const templateData = {
        name: name.trim(),
        content,
        category_id: categoryId || undefined,
        schedule_enabled: scheduleEnabled,
        schedule_type: scheduleEnabled ? scheduleType : undefined,
        schedule_time: scheduleEnabled ? scheduleTime : undefined,
        schedule_days: scheduleEnabled ? scheduleDays : undefined,
      };

      if (id && typeof id === 'string') {
        await updateTemplate(id, templateData);
      } else {
        await createTemplate(templateData);
      }

      router.back();
    } catch (error) {
      Alert.alert('Error', 'Failed to save template');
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
          <Text style={styles.title}>
            {id ? 'Edit Template' : 'New Template'}
          </Text>
          <TouchableOpacity
            onPress={handleSave}
            style={styles.saveButton}
            disabled={saving}
          >
            <Save size={24} color="#007AFF" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scrollView}>
          <View style={styles.section}>
            <Text style={styles.label}>Template Name</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="e.g., Day End Review and Plan"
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
            <ScheduleSelector
              enabled={scheduleEnabled}
              type={scheduleType}
              time={scheduleTime}
              days={scheduleDays}
              onEnabledChange={setScheduleEnabled}
              onTypeChange={setScheduleType}
              onTimeChange={setScheduleTime}
              onDaysChange={setScheduleDays}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Content</Text>
          </View>
        </ScrollView>

        <RichTextEditor
          content={content}
          onChange={setContent}
          placeholder="Start building your template..."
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

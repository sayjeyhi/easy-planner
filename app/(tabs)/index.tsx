import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCategoriesStore } from '@/store/categoriesStore';
import { useNotesStore } from '@/store/notesStore';
import { useTemplatesStore } from '@/store/templatesStore';
import { TrendingUp, CheckCircle, Flame, Target } from 'lucide-react-native';
import { CategoryStats, ProgressStats } from '@/types/database';
import { differenceInDays, startOfDay } from 'date-fns';

export default function DashboardScreen() {
  const { categories, fetchCategories } = useCategoriesStore();
  const { notes, fetchNotes } = useNotesStore();
  const { templates, fetchTemplates } = useTemplatesStore();
  const [loading, setLoading] = useState(true);
  const [categoryStats, setCategoryStats] = useState<CategoryStats[]>([]);
  const [templateStats, setTemplateStats] = useState<ProgressStats[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    await Promise.all([
      fetchCategories(),
      fetchNotes(),
      fetchTemplates(),
    ]);
    setLoading(false);
  };

  useEffect(() => {
    calculateStats();
  }, [notes, categories, templates]);

  const calculateStats = () => {
    const catStats: CategoryStats[] = categories.map((category) => {
      const categoryNotes = notes.filter((n) => n.category_id === category.id);
      const completed = categoryNotes.filter((n) => n.completed).length;
      return {
        categoryId: category.id,
        categoryName: category.name,
        color: category.color,
        totalNotes: categoryNotes.length,
        completedNotes: completed,
        completionRate:
          categoryNotes.length > 0
            ? (completed / categoryNotes.length) * 100
            : 0,
      };
    });

    const tempStats: ProgressStats[] = templates.map((template) => {
      const templateNotes = notes.filter(
        (n) => n.template_id === template.id
      );
      const completedNotes = templateNotes
        .filter((n) => n.completed)
        .sort(
          (a, b) =>
            new Date(b.completed_at!).getTime() -
            new Date(a.completed_at!).getTime()
        );

      let streak = 0;
      if (completedNotes.length > 0) {
        const today = startOfDay(new Date());
        for (let i = 0; i < completedNotes.length; i++) {
          const noteDate = startOfDay(new Date(completedNotes[i].completed_at!));
          const daysDiff = differenceInDays(today, noteDate);
          if (daysDiff === streak) {
            streak++;
          } else {
            break;
          }
        }
      }

      return {
        templateId: template.id,
        templateName: template.name,
        categoryName: template.category?.name,
        totalNotes: templateNotes.length,
        completedNotes: completedNotes.length,
        currentStreak: streak,
        lastCompletedDate: completedNotes[0]?.completed_at,
      };
    });

    setCategoryStats(catStats);
    setTemplateStats(tempStats);
  };

  const totalNotes = notes.length;
  const completedNotes = notes.filter((n) => n.completed).length;
  const completionRate =
    totalNotes > 0 ? Math.round((completedNotes / totalNotes) * 100) : 0;
  const maxStreak = Math.max(...templateStats.map((t) => t.currentStreak), 0);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#007AFF" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.title}>Dashboard</Text>
          <Text style={styles.subtitle}>Track your progress</Text>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <Target size={24} color="#007AFF" />
            </View>
            <Text style={styles.statValue}>{totalNotes}</Text>
            <Text style={styles.statLabel}>Total Notes</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <CheckCircle size={24} color="#34C759" />
            </View>
            <Text style={styles.statValue}>{completedNotes}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <TrendingUp size={24} color="#FF9500" />
            </View>
            <Text style={styles.statValue}>{completionRate}%</Text>
            <Text style={styles.statLabel}>Completion Rate</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <Flame size={24} color="#FF3B30" />
            </View>
            <Text style={styles.statValue}>{maxStreak}</Text>
            <Text style={styles.statLabel}>Best Streak</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Categories</Text>
          {categoryStats.map((stat) => (
            <View key={stat.categoryId} style={styles.progressCard}>
              <View style={styles.progressHeader}>
                <View
                  style={[styles.colorDot, { backgroundColor: stat.color }]}
                />
                <Text style={styles.progressTitle}>{stat.categoryName}</Text>
                <Text style={styles.progressValue}>
                  {stat.completedNotes}/{stat.totalNotes}
                </Text>
              </View>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${stat.completionRate}%`,
                      backgroundColor: stat.color,
                    },
                  ]}
                />
              </View>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Templates</Text>
          {templateStats.map((stat) => (
            <View key={stat.templateId} style={styles.templateCard}>
              <View style={styles.templateHeader}>
                <Text style={styles.templateName}>{stat.templateName}</Text>
                {stat.currentStreak > 0 && (
                  <View style={styles.streakBadge}>
                    <Flame size={14} color="#FF3B30" />
                    <Text style={styles.streakText}>{stat.currentStreak}</Text>
                  </View>
                )}
              </View>
              <Text style={styles.templateStats}>
                {stat.completedNotes} completed • {stat.totalNotes} total
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F7',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#000',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statIconContainer: {
    marginBottom: 8,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000',
    marginBottom: 12,
  },
  progressCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  progressTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  progressValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#F0F0F0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  templateCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  templateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  templateName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    flex: 1,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  streakText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FF3B30',
  },
  templateStats: {
    fontSize: 14,
    color: '#666',
  },
});

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Clock, Calendar, Edit, Trash2, FileText } from 'lucide-react-native';
import { TemplateWithRelations } from '@/types/database';

interface TemplateCardProps {
  template: TemplateWithRelations;
  onPress: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export default function TemplateCard({
  template,
  onPress,
  onEdit,
  onDelete,
}: TemplateCardProps) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <FileText size={20} color="#007AFF" />
          <Text style={styles.title}>{template.name}</Text>
        </View>
        <View style={styles.actions}>
          <TouchableOpacity onPress={onEdit} style={styles.iconButton}>
            <Edit size={18} color="#007AFF" />
          </TouchableOpacity>
          <TouchableOpacity onPress={onDelete} style={styles.iconButton}>
            <Trash2 size={18} color="#FF3B30" />
          </TouchableOpacity>
        </View>
      </View>

      {template.category && (
        <View
          style={[
            styles.categoryBadge,
            { backgroundColor: template.category.color + '20' },
          ]}
        >
          <Text
            style={[styles.categoryText, { color: template.category.color }]}
          >
            {template.category.name}
          </Text>
        </View>
      )}

      {template.schedule_enabled && (
        <View style={styles.scheduleInfo}>
          <Clock size={14} color="#666" />
          <Text style={styles.scheduleText}>
            {template.schedule_type === 'daily' && 'Daily'}
            {template.schedule_type === 'weekly' && 'Weekly'}
            {template.schedule_type === 'custom' && 'Custom'}
            {template.schedule_time && ` at ${template.schedule_time}`}
          </Text>
        </View>
      )}

      <Text style={styles.contentPreview}>
        {template.content.length > 0
          ? `${template.content.length} block${template.content.length !== 1 ? 's' : ''}`
          : 'No content'}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconButton: {
    padding: 4,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
  },
  scheduleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  scheduleText: {
    fontSize: 14,
    color: '#666',
  },
  contentPreview: {
    fontSize: 14,
    color: '#999',
  },
});

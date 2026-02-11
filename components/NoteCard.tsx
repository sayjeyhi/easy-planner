import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { FileText, CheckCircle, Circle, Trash2 } from 'lucide-react-native';
import { NoteWithRelations } from '@/types/database';
import { format } from 'date-fns';

interface NoteCardProps {
  note: NoteWithRelations;
  onPress: () => void;
  onToggleComplete: () => void;
  onDelete: () => void;
}

export default function NoteCard({
  note,
  onPress,
  onToggleComplete,
  onDelete,
}: NoteCardProps) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={onToggleComplete}
          style={styles.checkButton}
        >
          {note.completed ? (
            <CheckCircle size={24} color="#34C759" />
          ) : (
            <Circle size={24} color="#999" />
          )}
        </TouchableOpacity>

        <View style={styles.content}>
          <Text
            style={[
              styles.title,
              note.completed && styles.titleCompleted,
            ]}
          >
            {note.title}
          </Text>

          {note.category && (
            <View
              style={[
                styles.categoryBadge,
                { backgroundColor: note.category.color + '20' },
              ]}
            >
              <Text
                style={[styles.categoryText, { color: note.category.color }]}
              >
                {note.category.name}
              </Text>
            </View>
          )}

          <Text style={styles.date}>
            {format(new Date(note.created_at), 'MMM d, yyyy h:mm a')}
          </Text>
        </View>

        <TouchableOpacity onPress={onDelete} style={styles.deleteButton}>
          <Trash2 size={18} color="#FF3B30" />
        </TouchableOpacity>
      </View>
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
    alignItems: 'flex-start',
    gap: 12,
  },
  checkButton: {
    paddingTop: 2,
  },
  content: {
    flex: 1,
    gap: 6,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '600',
  },
  date: {
    fontSize: 12,
    color: '#999',
  },
  deleteButton: {
    padding: 4,
  },
});

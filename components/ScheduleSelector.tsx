import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Switch,
} from 'react-native';

interface ScheduleSelectorProps {
  enabled: boolean;
  type?: 'daily' | 'weekly' | 'custom';
  time?: string;
  days?: number[];
  onEnabledChange: (enabled: boolean) => void;
  onTypeChange: (type: 'daily' | 'weekly' | 'custom') => void;
  onTimeChange: (time: string) => void;
  onDaysChange: (days: number[]) => void;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function ScheduleSelector({
  enabled,
  type = 'daily',
  time = '09:00',
  days = [],
  onEnabledChange,
  onTypeChange,
  onTimeChange,
  onDaysChange,
}: ScheduleSelectorProps) {
  const toggleDay = (dayIndex: number) => {
    if (days.includes(dayIndex)) {
      onDaysChange(days.filter((d) => d !== dayIndex));
    } else {
      onDaysChange([...days, dayIndex].sort());
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text style={styles.label}>Enable Schedule</Text>
        <Switch value={enabled} onValueChange={onEnabledChange} />
      </View>

      {enabled && (
        <>
          <View style={styles.typeContainer}>
            <TouchableOpacity
              style={[styles.typeButton, type === 'daily' && styles.typeButtonActive]}
              onPress={() => onTypeChange('daily')}
            >
              <Text
                style={[
                  styles.typeButtonText,
                  type === 'daily' && styles.typeButtonTextActive,
                ]}
              >
                Daily
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.typeButton, type === 'weekly' && styles.typeButtonActive]}
              onPress={() => onTypeChange('weekly')}
            >
              <Text
                style={[
                  styles.typeButtonText,
                  type === 'weekly' && styles.typeButtonTextActive,
                ]}
              >
                Weekly
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.typeButton, type === 'custom' && styles.typeButtonActive]}
              onPress={() => onTypeChange('custom')}
            >
              <Text
                style={[
                  styles.typeButtonText,
                  type === 'custom' && styles.typeButtonTextActive,
                ]}
              >
                Custom
              </Text>
            </TouchableOpacity>
          </View>

          {(type === 'weekly' || type === 'custom') && (
            <View style={styles.daysContainer}>
              <Text style={styles.sectionLabel}>Select Days</Text>
              <View style={styles.daysRow}>
                {DAYS.map((day, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.dayButton,
                      days.includes(index) && styles.dayButtonActive,
                    ]}
                    onPress={() => toggleDay(index)}
                  >
                    <Text
                      style={[
                        styles.dayButtonText,
                        days.includes(index) && styles.dayButtonTextActive,
                      ]}
                    >
                      {day}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          <View style={styles.timeContainer}>
            <Text style={styles.sectionLabel}>Time (HH:MM)</Text>
            <TextInput
              style={styles.timeInput}
              value={time}
              onChangeText={onTimeChange}
              placeholder="09:00"
              keyboardType="numbers-and-punctuation"
              maxLength={5}
            />
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  typeContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
  },
  typeButtonActive: {
    backgroundColor: '#007AFF',
  },
  typeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  typeButtonTextActive: {
    color: '#FFF',
  },
  daysContainer: {
    gap: 8,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  daysRow: {
    flexDirection: 'row',
    gap: 8,
  },
  dayButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
  },
  dayButtonActive: {
    backgroundColor: '#007AFF',
  },
  dayButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  dayButtonTextActive: {
    color: '#FFF',
  },
  timeContainer: {
    gap: 8,
  },
  timeInput: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
});

import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import {
  Type,
  Bold,
  List,
  ListOrdered,
  CheckSquare,
  Table,
  Trash2,
  Plus,
} from 'lucide-react-native';
import { RichContent, RichContentType } from '@/types/database';

interface RichTextEditorProps {
  content: RichContent[];
  onChange: (content: RichContent[]) => void;
  placeholder?: string;
}

export default function RichTextEditor({
  content,
  onChange,
  placeholder = 'Start typing...',
}: RichTextEditorProps) {
  const addBlock = (type: RichContentType) => {
    const newBlock: RichContent = {
      id: Date.now().toString(),
      type,
      content: '',
      checked: type === 'checklist' ? false : undefined,
      bold: false,
      rows: type === 'table' ? [['', ''], ['', '']] : undefined,
    };
    onChange([...content, newBlock]);
  };

  const updateBlock = (id: string, updates: Partial<RichContent>) => {
    onChange(
      content.map((block) =>
        block.id === id ? { ...block, ...updates } : block
      )
    );
  };

  const deleteBlock = (id: string) => {
    onChange(content.filter((block) => block.id !== id));
  };

  const renderBlock = (block: RichContent) => {
    switch (block.type) {
      case 'h1':
      case 'h2':
      case 'h3':
        return (
          <View key={block.id} style={styles.blockContainer}>
            <TextInput
              style={[
                styles.input,
                block.type === 'h1' && styles.h1,
                block.type === 'h2' && styles.h2,
                block.type === 'h3' && styles.h3,
                block.bold && styles.bold,
              ]}
              value={block.content}
              onChangeText={(text) =>
                updateBlock(block.id, { content: text })
              }
              placeholder={`${block.type.toUpperCase()} heading`}
              placeholderTextColor="#999"
              multiline
            />
            <View style={styles.blockActions}>
              <TouchableOpacity
                onPress={() => updateBlock(block.id, { bold: !block.bold })}
                style={[
                  styles.actionButton,
                  block.bold && styles.actionButtonActive,
                ]}
              >
                <Bold size={16} color={block.bold ? '#007AFF' : '#666'} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => deleteBlock(block.id)}
                style={styles.actionButton}
              >
                <Trash2 size={16} color="#FF3B30" />
              </TouchableOpacity>
            </View>
          </View>
        );

      case 'paragraph':
        return (
          <View key={block.id} style={styles.blockContainer}>
            <TextInput
              style={[styles.input, block.bold && styles.bold]}
              value={block.content}
              onChangeText={(text) =>
                updateBlock(block.id, { content: text })
              }
              placeholder={placeholder}
              placeholderTextColor="#999"
              multiline
            />
            <View style={styles.blockActions}>
              <TouchableOpacity
                onPress={() => updateBlock(block.id, { bold: !block.bold })}
                style={[
                  styles.actionButton,
                  block.bold && styles.actionButtonActive,
                ]}
              >
                <Bold size={16} color={block.bold ? '#007AFF' : '#666'} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => deleteBlock(block.id)}
                style={styles.actionButton}
              >
                <Trash2 size={16} color="#FF3B30" />
              </TouchableOpacity>
            </View>
          </View>
        );

      case 'bulletList':
      case 'numberedList':
        return (
          <View key={block.id} style={styles.blockContainer}>
            <View style={styles.listItem}>
              <Text style={styles.listMarker}>
                {block.type === 'bulletList' ? '•' : '1.'}
              </Text>
              <TextInput
                style={[styles.input, styles.listInput, block.bold && styles.bold]}
                value={block.content}
                onChangeText={(text) =>
                  updateBlock(block.id, { content: text })
                }
                placeholder="List item"
                placeholderTextColor="#999"
                multiline
              />
            </View>
            <View style={styles.blockActions}>
              <TouchableOpacity
                onPress={() => updateBlock(block.id, { bold: !block.bold })}
                style={[
                  styles.actionButton,
                  block.bold && styles.actionButtonActive,
                ]}
              >
                <Bold size={16} color={block.bold ? '#007AFF' : '#666'} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => deleteBlock(block.id)}
                style={styles.actionButton}
              >
                <Trash2 size={16} color="#FF3B30" />
              </TouchableOpacity>
            </View>
          </View>
        );

      case 'checklist':
        return (
          <View key={block.id} style={styles.blockContainer}>
            <View style={styles.checklistItem}>
              <TouchableOpacity
                onPress={() =>
                  updateBlock(block.id, { checked: !block.checked })
                }
                style={styles.checkbox}
              >
                {block.checked && <View style={styles.checkboxChecked} />}
              </TouchableOpacity>
              <TextInput
                style={[styles.input, styles.checklistInput]}
                value={block.content}
                onChangeText={(text) =>
                  updateBlock(block.id, { content: text })
                }
                placeholder="Checklist item"
                placeholderTextColor="#999"
                multiline
              />
            </View>
            <TouchableOpacity
              onPress={() => deleteBlock(block.id)}
              style={styles.actionButton}
            >
              <Trash2 size={16} color="#FF3B30" />
            </TouchableOpacity>
          </View>
        );

      case 'table':
        return (
          <View key={block.id} style={styles.blockContainer}>
            <View style={styles.table}>
              {block.rows?.map((row, rowIndex) => (
                <View key={rowIndex} style={styles.tableRow}>
                  {row.map((cell, cellIndex) => (
                    <TextInput
                      key={cellIndex}
                      style={styles.tableCell}
                      value={cell}
                      onChangeText={(text) => {
                        const newRows = [...(block.rows || [])];
                        newRows[rowIndex][cellIndex] = text;
                        updateBlock(block.id, { rows: newRows });
                      }}
                      placeholder="Cell"
                      placeholderTextColor="#999"
                    />
                  ))}
                </View>
              ))}
            </View>
            <TouchableOpacity
              onPress={() => deleteBlock(block.id)}
              style={styles.actionButton}
            >
              <Trash2 size={16} color="#FF3B30" />
            </TouchableOpacity>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.editor}>
        {content.length === 0 ? (
          <Text style={styles.emptyText}>
            Tap the buttons below to start adding content
          </Text>
        ) : (
          content.map(renderBlock)
        )}
      </ScrollView>

      <View style={styles.toolbar}>
        <TouchableOpacity
          onPress={() => addBlock('paragraph')}
          style={styles.toolbarButton}
        >
          <Type size={20} color="#007AFF" />
          <Text style={styles.toolbarButtonText}>Text</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => addBlock('h1')}
          style={styles.toolbarButton}
        >
          <Text style={styles.headingIcon}>H1</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => addBlock('h2')}
          style={styles.toolbarButton}
        >
          <Text style={styles.headingIcon}>H2</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => addBlock('bulletList')}
          style={styles.toolbarButton}
        >
          <List size={20} color="#007AFF" />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => addBlock('numberedList')}
          style={styles.toolbarButton}
        >
          <ListOrdered size={20} color="#007AFF" />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => addBlock('checklist')}
          style={styles.toolbarButton}
        >
          <CheckSquare size={20} color="#007AFF" />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => addBlock('table')}
          style={styles.toolbarButton}
        >
          <Table size={20} color="#007AFF" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  editor: {
    flex: 1,
    padding: 16,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 16,
    marginTop: 40,
  },
  blockContainer: {
    marginBottom: 16,
    backgroundColor: '#F9F9F9',
    borderRadius: 8,
    padding: 12,
  },
  blockActions: {
    flexDirection: 'row',
    marginTop: 8,
    gap: 8,
  },
  actionButton: {
    padding: 8,
    borderRadius: 4,
    backgroundColor: '#FFF',
  },
  actionButtonActive: {
    backgroundColor: '#E3F2FD',
  },
  input: {
    fontSize: 16,
    color: '#000',
    minHeight: 40,
  },
  h1: {
    fontSize: 32,
    fontWeight: '700',
  },
  h2: {
    fontSize: 24,
    fontWeight: '600',
  },
  h3: {
    fontSize: 20,
    fontWeight: '600',
  },
  bold: {
    fontWeight: '700',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  listMarker: {
    fontSize: 16,
    marginRight: 8,
    marginTop: 10,
    width: 20,
  },
  listInput: {
    flex: 1,
  },
  checklistItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: '#007AFF',
    borderRadius: 4,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    width: 14,
    height: 14,
    backgroundColor: '#007AFF',
    borderRadius: 2,
  },
  checklistInput: {
    flex: 1,
  },
  table: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 4,
    overflow: 'hidden',
  },
  tableRow: {
    flexDirection: 'row',
  },
  tableCell: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#DDD',
    padding: 8,
    minHeight: 40,
  },
  toolbar: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    gap: 8,
    flexWrap: 'wrap',
  },
  toolbarButton: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    minWidth: 50,
  },
  toolbarButtonText: {
    fontSize: 10,
    color: '#007AFF',
    marginTop: 2,
  },
  headingIcon: {
    fontSize: 16,
    fontWeight: '700',
    color: '#007AFF',
  },
});

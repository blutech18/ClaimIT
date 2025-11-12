import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type Props = {
  visible: boolean;
  onClose: () => void;
  post: any | null;
  onToggleType: (post: any) => void;
  onEdit: (post: any) => void;
  onDelete: (post: any) => void;
};

export default function PostOptionsModal({ visible, onClose, post, onToggleType, onEdit, onDelete }: Props) {
  if (!post) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.title}>{post.item}</Text>

          <TouchableOpacity style={styles.row} onPress={() => { onToggleType(post); onClose(); }}>
            <Text style={styles.rowText}>{post.type === 'lost' ? 'Mark as Found' : 'Mark as Lost'}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.row} onPress={() => { onEdit(post); onClose(); }}>
            <Text style={styles.rowText}>Edit</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.row, styles.danger]} onPress={() => { onDelete(post); onClose(); }}>
            <Text style={[styles.rowText, styles.dangerText]}>Delete</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelRow} onPress={onClose}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
  },
  title: { fontSize: 18, fontWeight: '700', color: '#154988' },
  subtitle: { fontSize: 12, color: '#666', marginBottom: 12 },
  row: { paddingVertical: 12 },
  rowText: { fontSize: 16, color: '#111' },
  danger: { borderTopWidth: 1, borderTopColor: '#f5f5f5' },
  dangerText: { color: '#d9534f', fontWeight: '700' },
  cancelRow: { marginTop: 8, paddingVertical: 10, alignItems: 'center' },
  cancelText: { color: '#154988', fontWeight: '700' },
});

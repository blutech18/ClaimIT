import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../_layout';
import { BORDER_RADIUS, COLORS, SHADOWS, SPACING } from '../utils/theme';

type Props = {
  visible: boolean;
  onClose: () => void;
  post: any | null;
  onToggleType: (post: any) => void;
  onEdit: (post: any) => void;
  onDelete: (post: any) => void;
};

export default function PostOptionsModal({ visible, onClose, post, onToggleType, onEdit, onDelete }: Props) {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  if (!post) return null;

  const isLost = post.type === 'lost';

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[
            styles.card,
            { backgroundColor: isLight ? COLORS.surface : COLORS.surfaceDark },
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerContent}>
              <View style={[styles.statusBadge, isLost ? styles.lostBadge : styles.foundBadge]}>
                <Text
                  style={[
                    styles.statusText,
                    { color: isLight ? COLORS.textSecondary : COLORS.textDark },
                  ]}
                >
                  {isLost ? 'LOST' : 'FOUND'}
                </Text>
              </View>
              <Text
                style={[
                  styles.title,
                  { color: isLight ? COLORS.primary : COLORS.textLight },
                ]}
                numberOfLines={2}
              >
                {post.item}
              </Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Ionicons
                name="close"
                size={22}
                color={isLight ? COLORS.textSecondary : COLORS.textMuted}
              />
            </TouchableOpacity>
          </View>

          {/* Divider */}
          <View style={styles.divider} />

          {/* Options */}
          <View style={styles.optionsContainer}>
            <TouchableOpacity 
              style={styles.optionRow} 
              onPress={() => { onToggleType(post); onClose(); }}
              activeOpacity={0.7}
            >
              <View style={[styles.iconContainer, { backgroundColor: isLost ? COLORS.found + '20' : COLORS.lost + '20' }]}>
                <Ionicons 
                  name={isLost ? "checkmark-circle" : "search"} 
                  size={20} 
                  color={isLost ? COLORS.found : COLORS.lost} 
                />
              </View>
              <View style={styles.optionContent}>
                <Text
                  style={[
                    styles.optionTitle,
                    { color: isLight ? COLORS.textPrimary : COLORS.textLight },
                  ]}
                >
                  {isLost ? 'Mark as Found' : 'Mark as Lost'}
                </Text>
                <Text
                  style={[
                    styles.optionSubtitle,
                    { color: isLight ? COLORS.textMuted : COLORS.textMuted },
                  ]}
                >
                  Change the status of this item
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={isLight ? COLORS.textMuted : COLORS.textMuted}
              />
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.optionRow} 
              onPress={() => { onEdit(post); onClose(); }}
              activeOpacity={0.7}
            >
              <View style={[styles.iconContainer, { backgroundColor: COLORS.accent + '20' }]}>
                <Ionicons name="pencil" size={20} color={COLORS.accent} />
              </View>
              <View style={styles.optionContent}>
                <Text
                  style={[
                    styles.optionTitle,
                    { color: isLight ? COLORS.textPrimary : COLORS.textLight },
                  ]}
                >
                  Edit Post
                </Text>
                <Text
                  style={[
                    styles.optionSubtitle,
                    { color: isLight ? COLORS.textMuted : COLORS.textMuted },
                  ]}
                >
                  Modify item details
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={isLight ? COLORS.textMuted : COLORS.textMuted}
              />
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.optionRow, styles.dangerRow]} 
              onPress={() => { onDelete(post); onClose(); }}
              activeOpacity={0.7}
            >
              <View style={[styles.iconContainer, { backgroundColor: COLORS.error + '20' }]}>
                <Ionicons name="trash" size={20} color={COLORS.error} />
              </View>
              <View style={styles.optionContent}>
                <Text
                  style={[
                    styles.optionTitle,
                    styles.dangerText,
                    { color: COLORS.error },
                  ]}
                >
                  Delete Post
                </Text>
                <Text
                  style={[
                    styles.optionSubtitle,
                    { color: isLight ? COLORS.textMuted : COLORS.textMuted },
                  ]}
                >
                  Remove this item permanently
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={isLight ? COLORS.textMuted : COLORS.textMuted}
              />
            </TouchableOpacity>
          </View>

          {/* Cancel Button */}
          <TouchableOpacity
            style={[
              styles.cancelBtn,
              {
                backgroundColor: isLight
                  ? COLORS.background
                  : COLORS.backgroundDark,
              },
            ]}
            onPress={onClose}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.cancelText,
                { color: isLight ? COLORS.primary : COLORS.textLight },
              ]}
            >
              Cancel
            </Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
    paddingBottom: 40,
  },
  card: {
    marginHorizontal: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    overflow: 'hidden',
    ...SHADOWS.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  headerContent: {
    flex: 1,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.xs,
  },
  lostBadge: {
    backgroundColor: COLORS.lost + '20',
  },
  foundBadge: {
    backgroundColor: COLORS.found + '20',
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textSecondary,
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: SPACING.xs,
  },
  closeBtn: {
    padding: SPACING.xs,
    marginLeft: SPACING.sm,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginHorizontal: SPACING.lg,
  },
  optionsContainer: {
    paddingVertical: SPACING.sm,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: BORDER_RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  optionSubtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  dangerRow: {
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
    marginTop: SPACING.xs,
    paddingTop: SPACING.lg,
  },
  dangerText: {
    color: COLORS.error,
  },
  cancelBtn: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    marginTop: SPACING.sm,
    backgroundColor: COLORS.background,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
  },
});

import { Image, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { COLORS, SHADOWS } from '../utils/theme';

type AvatarProps = {
  uri?: string | null;
  initials?: string;
  size?: number;
  style?: ViewStyle;
  showBorder?: boolean;
  borderColor?: string;
};

export default function Avatar({ 
  uri, 
  initials, 
  size = 40, 
  style,
  showBorder = false,
  borderColor = COLORS.primary,
}: AvatarProps) {
  const borderStyle = showBorder ? {
    borderWidth: 2,
    borderColor,
  } : {};

  if (uri) {
    return (
      <View style={[styles.container, { width: size, height: size, borderRadius: size / 2 }, borderStyle, style]}>
        <Image 
          source={{ uri }} 
          style={[styles.img, { width: size - (showBorder ? 4 : 0), height: size - (showBorder ? 4 : 0), borderRadius: (size - (showBorder ? 4 : 0)) / 2 }]} 
        />
      </View>
    );
  }
  
  return (
    <View style={[styles.fallback, { width: size, height: size, borderRadius: size / 2 }, borderStyle, style]}>
      <Text style={[styles.initials, { fontSize: Math.floor(size * 0.4) }]}>
        {(initials || '?').toUpperCase().slice(0, 2)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.border,
  },
  img: {
    resizeMode: 'cover',
  },
  fallback: {
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  initials: {
    color: COLORS.textLight,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});

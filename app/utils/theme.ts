// Shared theme constants for ClaimIt app
// Maintains the existing color palette with enhanced design tokens

export const COLORS = {
  // Primary palette - Purple theme
  primary: '#8B7FD9',
  primaryDark: '#6B5FC9',
  primaryLight: '#A599E3',
  
  // Accent colors - Yellow theme
  accent: '#F5D061',
  accentLight: '#F8DD7F',
  accentDark: '#F2C94C',
  
  // Status colors
  lost: '#8B7FD9',
  lostLight: '#A599E3',
  found: '#F5D061',
  foundLight: '#F8DD7F',
  
  // Backgrounds
  background: '#F8F7FC',
  backgroundDark: '#121212',
  surface: '#FFFFFF',
  surfaceDark: '#1E1E1E',
  cardDark: '#2A2A2A',
  
  // Text colors
  textPrimary: '#2D2D2D',
  textSecondary: '#666666',
  textMuted: '#999999',
  textLight: '#FFFFFF',
  textDark: '#E0E0E0',
  
  // Borders & dividers
  border: '#E8E8F0',
  borderDark: '#333333',
  divider: '#F0F0F5',
  
  // Feedback
  success: '#4CAF50',
  error: '#FF5252',
  warning: '#F5D061',
  info: '#8B7FD9',
  
  // Shadows
  shadow: 'rgba(139, 127, 217, 0.1)',
  shadowDark: 'rgba(0, 0, 0, 0.3)',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const FONT_SIZES = {
  xs: 10,
  sm: 12,
  md: 14,
  lg: 16,
  xl: 18,
  xxl: 22,
  xxxl: 28,
  title: 32,
};

export const BORDER_RADIUS = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 18,
  xxl: 24,
  full: 9999,
};

export const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
};

// Helper to get theme-aware colors
export const getThemeColors = (isLight: boolean) => ({
  background: isLight ? COLORS.background : COLORS.backgroundDark,
  surface: isLight ? COLORS.surface : COLORS.surfaceDark,
  card: isLight ? COLORS.surface : COLORS.cardDark,
  text: isLight ? COLORS.textPrimary : COLORS.textDark,
  textSecondary: isLight ? COLORS.textSecondary : COLORS.textMuted,
  border: isLight ? COLORS.border : COLORS.borderDark,
  primary: COLORS.primary,
  primaryLight: COLORS.primaryLight,
  accent: COLORS.accent,
});

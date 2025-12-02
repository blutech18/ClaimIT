import { Ionicons } from "@expo/vector-icons";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../_layout";
import { BORDER_RADIUS, COLORS, FONT_SIZES, SHADOWS, SPACING } from "../utils/theme";

interface HeaderProps {
  // When false, hides the small brand logo and only shows the title text.
  showLogo?: boolean;
  // Text displayed next to the logo; defaults to the app name.
  title?: string;
}

// Reusable top header component used on most screens.
// It also exposes a theme toggle button that flips the global ThemeContext.
export default function Header({ showLogo = true, title = "ClaimIt" }: HeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const insets = useSafeAreaInsets();
  const isLight = theme === "light";

  return (
    <View
      style={[
        styles.container,
        {
          // Respect device safe-area (e.g. notch) and apply theme-aware colors.
          paddingTop: insets.top + SPACING.md,
          backgroundColor: isLight ? "#FFFFFF" : COLORS.surfaceDark,
          borderBottomColor: isLight ? COLORS.border : COLORS.borderDark,
        },
      ]}
    >
      <View style={styles.content}>
        {/* Logo and Title */}
        <View style={styles.leftSection}>
          {showLogo && (
            <View style={[styles.logoContainer, SHADOWS.sm]}>
              <Image
                source={require("../../assets/images/react-logo.jpg")}
                style={styles.logo}
                resizeMode="cover"
              />
            </View>
          )}
          <Text
            style={[
              styles.title,
              { color: isLight ? COLORS.primary : COLORS.textLight },
            ]}
          >
            {title}
          </Text>
        </View>

        {/* Theme Toggle */}
        <TouchableOpacity
          onPress={toggleTheme}
          style={[
            styles.themeToggle,
            { backgroundColor: isLight ? COLORS.surface : COLORS.surfaceDark },
            SHADOWS.sm,
          ]}
          activeOpacity={0.7}
        >
          <Ionicons
            name={isLight ? "sunny" : "moon"}
            size={20}
            color={isLight ? COLORS.warning : COLORS.accent}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: 1,
    zIndex: 10,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  leftSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    flex: 1,
  },
  logoContainer: {
    width: 36,
    height: 36,
    borderRadius: BORDER_RADIUS.md,
    overflow: "hidden",
    backgroundColor: COLORS.surface,
  },
  logo: {
    width: "100%",
    height: "100%",
  },
  title: {
    fontSize: FONT_SIZES.xl,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  themeToggle: {
    width: 40,
    height: 40,
    borderRadius: BORDER_RADIUS.full,
    justifyContent: "center",
    alignItems: "center",
  },
});

import { Ionicons } from "@expo/vector-icons";
import { usePathname, useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../_layout";
import { BORDER_RADIUS, COLORS, FONT_SIZES, SHADOWS, SPACING } from "../utils/theme";

type IconName = "home" | "home-outline" | "add-circle" | "add-circle-outline" | "notifications" | "notifications-outline" | "chatbubbles" | "chatbubbles-outline" | "person" | "person-outline";

// Configuration for the "tabs" shown in the bottom navigation bar.
// Each entry maps a label + icon pair to a /nav/* route.
const NAV_ITEMS: { label: string; icon: IconName; activeIcon: IconName; route: string }[] = [
  { label: "Home", icon: "home-outline", activeIcon: "home", route: "/nav/feed" },
  { label: "Report", icon: "add-circle-outline", activeIcon: "add-circle", route: "/nav/report" },
  { label: "Alerts", icon: "notifications-outline", activeIcon: "notifications", route: "/nav/notifications" },
  { label: "Chats", icon: "chatbubbles-outline", activeIcon: "chatbubbles", route: "/nav/chatsList" },
  { label: "Profile", icon: "person-outline", activeIcon: "person", route: "/nav/profile" },
];

// NavigationBar behaves like a tab bar for all /nav/* screens.
export default function NavigationBar() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const isLight = theme === "light";

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isLight ? COLORS.surface : COLORS.surfaceDark,
          paddingBottom: Math.max(insets.bottom, SPACING.sm),
          borderTopColor: isLight ? COLORS.border : COLORS.borderDark,
        },
        SHADOWS.lg,
      ]}
    >
      {NAV_ITEMS.map((item) => {
        // Consider the tab active if we are exactly on the route or a nested child route.
        const isActive = pathname === item.route || pathname.startsWith(item.route + "/");
        return (
          <TouchableOpacity
            key={item.label}
            style={styles.navItem}
            onPress={() => router.push(item.route as any)}
            activeOpacity={0.7}
          >
            <View style={[styles.iconContainer, isActive && styles.activeIconContainer]}>
              <Ionicons
                name={isActive ? item.activeIcon : item.icon}
                size={24}
                color={isActive ? COLORS.primary : isLight ? COLORS.textMuted : COLORS.textMuted}
              />
            </View>
            <Text
              style={[
                styles.label,
                {
                  color: isActive ? COLORS.primary : isLight ? COLORS.textMuted : COLORS.textMuted,
                  fontWeight: isActive ? "600" : "400",
                },
              ]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "flex-start",
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 100,
  },
  navItem: {
    alignItems: "center",
    flex: 1,
    paddingVertical: SPACING.xs,
  },
  iconContainer: {
    width: 48,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: BORDER_RADIUS.lg,
  },
  activeIconContainer: {
    backgroundColor: COLORS.primary + "15",
  },
  label: {
    fontSize: FONT_SIZES.xs,
    marginTop: SPACING.xs,
  },
});

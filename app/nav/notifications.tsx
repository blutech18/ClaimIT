import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { RefreshControl, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useTheme } from "../_layout";
import Avatar from "../components/Avatar";
import Header from "../components/Header";
import { getUser } from "../user/userStore";
import { getAllPosts, subscribePosts } from "../utils/posts";
import { BORDER_RADIUS, COLORS, FONT_SIZES, SHADOWS, SPACING } from "../utils/theme";

function timeAgo(ts: number) {
  const diff = Date.now() - ts;
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return `${sec}s ago`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const days = Math.floor(hr / 24);
  return `${days}d ago`;
}

// Notifications screen: renders a feed of all posts as notification-style rows,
// and lets the user jump into the Feed focused on a specific post.
export default function Notifications() {
  const router = useRouter();
  const [posts, setPosts] = useState(() => getAllPosts());
  const [refreshing, setRefreshing] = useState(false);
  const { theme } = useTheme();
  const isLight = theme === "light";

  // Subscribe to the shared posts store so this screen stays in sync in real time.
  useEffect(() => {
    const unsub = subscribePosts(() => setPosts(getAllPosts()));
    return unsub;
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise((r) => setTimeout(r, 500));
    setPosts(getAllPosts());
    setRefreshing(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: isLight ? COLORS.background : COLORS.backgroundDark }]}>
      <StatusBar barStyle={isLight ? "dark-content" : "light-content"} />
      <Header title="Notifications" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 120 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
      >
        {posts.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={[styles.emptyIcon, { backgroundColor: COLORS.primary + "15" }]}>
              <Ionicons name="notifications-off-outline" size={48} color={COLORS.primary} />
            </View>
            <Text style={[styles.emptyTitle, { color: isLight ? COLORS.textPrimary : COLORS.textLight }]}>
              No notifications yet
            </Text>
            <Text style={[styles.emptyText, { color: isLight ? COLORS.textSecondary : COLORS.textMuted }]}>
              When someone reports an item, you'll see it here
            </Text>
          </View>
        ) : (
          posts.map((post) => {
            const owner = getUser(post.ownerId);
            const ownerName = owner?.name || post.ownerId;
            const initials = ownerName ? ownerName.split(" ").map((n) => n[0]).join("").toUpperCase() : "?";
            const isLost = post.type === "lost";

            return (
              <TouchableOpacity
                key={post.id}
                style={[styles.notificationCard, { backgroundColor: isLight ? COLORS.surface : COLORS.surfaceDark }, SHADOWS.sm]}
                onPress={() => router.push({ pathname: "/nav/feed", params: { postId: post.id } })}
                activeOpacity={0.7}
              >
                <View style={styles.avatarWrapper}>
                  <Avatar initials={initials} size={44} />
                  <View style={[styles.statusIndicator, { backgroundColor: isLost ? COLORS.lost : COLORS.found }]} />
                </View>
                <View style={styles.notificationContent}>
                  <View style={styles.notificationHeader}>
                    <Text style={[styles.ownerName, { color: isLight ? COLORS.textPrimary : COLORS.textLight }]}>
                      {ownerName}
                    </Text>
                    <Text style={[styles.timeText, { color: COLORS.textMuted }]}>{timeAgo(post.timestamp)}</Text>
                  </View>
                  <Text style={[styles.notificationText, { color: isLight ? COLORS.textSecondary : COLORS.textMuted }]}>
                    Reported a <Text style={{ color: isLost ? COLORS.lost : COLORS.found, fontWeight: "600" }}>{isLost ? "lost" : "found"}</Text> item
                  </Text>
                  <View style={styles.itemPreview}>
                    <Ionicons name={isLost ? "search" : "checkmark-circle"} size={14} color={isLost ? COLORS.lost : COLORS.found} />
                    <Text style={[styles.itemName, { color: isLight ? COLORS.textPrimary : COLORS.textLight }]} numberOfLines={1}>
                      {post.item}
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { alignItems: "center", paddingHorizontal: SPACING.xl, paddingBottom: SPACING.lg },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: BORDER_RADIUS.xl,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: SPACING.md,
  },
  title: { fontSize: FONT_SIZES.xxl, fontWeight: "800", marginBottom: SPACING.xs },
  subtitle: { fontSize: FONT_SIZES.md, textAlign: "center" },
  scrollView: { flex: 1 },
  scrollContent: { paddingHorizontal: SPACING.lg, paddingTop: SPACING.sm },
  emptyState: { alignItems: "center", paddingTop: 60 },
  emptyIcon: {
    width: 96,
    height: 96,
    borderRadius: BORDER_RADIUS.xxl,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: SPACING.lg,
  },
  emptyTitle: { fontSize: FONT_SIZES.xl, fontWeight: "700", marginBottom: SPACING.xs },
  emptyText: { fontSize: FONT_SIZES.md, textAlign: "center" },
  notificationCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.sm,
    gap: SPACING.md,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary,
  },
  avatarWrapper: {
    position: "relative",
  },
  statusIndicator: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: COLORS.surface,
  },
  notificationContent: { flex: 1 },
  notificationHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: SPACING.xs },
  ownerName: { fontSize: FONT_SIZES.md, fontWeight: "600" },
  timeText: { fontSize: FONT_SIZES.xs },
  notificationText: { fontSize: FONT_SIZES.sm, marginBottom: SPACING.xs },
  itemPreview: { flexDirection: "row", alignItems: "center", gap: SPACING.xs },
  itemName: { fontSize: FONT_SIZES.sm, fontWeight: "500", flex: 1 },
});

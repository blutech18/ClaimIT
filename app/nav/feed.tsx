import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
    Animated,
    Dimensions,
    Image,
    RefreshControl,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { useTheme } from "../_layout";
import Header from "../components/Header";
import { getUser } from "../user/userStore";
import { getAllPosts, subscribePosts } from "../utils/posts";
import { BORDER_RADIUS, COLORS, FONT_SIZES, SHADOWS, SPACING } from "../utils/theme";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const TABS = [
  { key: "FEED", label: "All", icon: "grid-outline" },
  { key: "LOST", label: "Lost", icon: "search-outline" },
  { key: "FOUND", label: "Found", icon: "checkmark-circle-outline" },
];

function timeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return `${sec}s ago`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const days = Math.floor(hr / 24);
  return `${days}d ago`;
}

export default function Feed() {
  const { theme } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams();
  const [activeTab, setActiveTab] = useState("FEED");
  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [posts, setPosts] = useState(() => getAllPosts() || []);
  const [refreshing, setRefreshing] = useState(false);
  const isLight = theme === "light";
  const scrollRef = useRef<ScrollView>(null);
  const searchAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const idParam = params?.postId;
    if (!idParam) return;
    setTimeout(() => {
      try {
        const all = getAllPosts();
        const idx = all.findIndex((p) => p.id === (Array.isArray(idParam) ? idParam[0] : idParam));
        if (idx !== -1 && scrollRef.current) {
          scrollRef.current.scrollTo({ y: idx * 280, animated: true });
        }
      } catch (e) {}
    }, 300);
  }, [params]);

  useEffect(() => {
    const unsub = subscribePosts(() => setPosts(getAllPosts()));
    setPosts(getAllPosts());
    return unsub;
  }, []);

  useEffect(() => {
    Animated.timing(searchAnim, {
      toValue: showSearch ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [showSearch]);

  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise((r) => setTimeout(r, 500));
    setPosts(getAllPosts());
    setRefreshing(false);
  };

  const filteredPosts = posts
    .filter((post) => (activeTab === "FEED" ? true : post.type.toUpperCase() === activeTab))
    .filter((post) => (post.item || "").toLowerCase().includes(search.toLowerCase()));

  const searchHeight = searchAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 56],
  });

  return (
    <View style={[styles.container, { backgroundColor: isLight ? COLORS.background : COLORS.backgroundDark }]}>
      <StatusBar barStyle={isLight ? "dark-content" : "light-content"} />
      <Header />

      {/* Search and Tabs Section */}
      <LinearGradient
        colors={isLight ? [COLORS.surface, COLORS.background] : [COLORS.surfaceDark, COLORS.backgroundDark]}
        style={[
          styles.controlsSection,
          {
            borderBottomColor: isLight ? COLORS.border : COLORS.borderDark,
          },
        ]}
      >
        {/* Tabs and Search in Same Row */}
        <View style={styles.tabsRow}>
          <View style={styles.tabsContainer}>
            {TABS.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <TouchableOpacity
                  key={tab.key}
                  style={[
                    styles.tab,
                    {
                      borderColor: isLight ? COLORS.primary : COLORS.textDark,
                    },
                    isActive && { backgroundColor: COLORS.primary },
                  ]}
                  onPress={() => setActiveTab(tab.key)}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={tab.icon as any}
                    size={16}
                    color={
                      isActive
                        ? COLORS.textLight
                        : isLight
                        ? COLORS.primary
                        : COLORS.textLight
                    }
                  />
                  <Text
                    style={[
                      styles.tabText,
                      {
                        color: isActive
                          ? COLORS.textLight
                          : isLight
                          ? COLORS.primary
                          : COLORS.textLight,
                      },
                    ]}
                  >
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          
          <TouchableOpacity
            style={[styles.searchButton, { backgroundColor: isLight ? COLORS.background : COLORS.backgroundDark }]}
            onPress={() => setShowSearch(!showSearch)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={showSearch ? "close" : "search"}
              size={20}
              color={isLight ? COLORS.primary : COLORS.textLight}
            />
          </TouchableOpacity>
        </View>

        {/* Animated Search Bar */}
        <Animated.View style={[styles.searchContainer, { height: searchHeight, opacity: searchAnim }]}>
          <View style={[styles.searchInputContainer, { backgroundColor: isLight ? COLORS.surface : COLORS.surfaceDark }]}>
            <Ionicons name="search" size={18} color={COLORS.textMuted} />
            <TextInput
              style={[styles.searchInput, { color: isLight ? COLORS.textPrimary : COLORS.textLight }]}
              placeholder="Search items..."
              placeholderTextColor={COLORS.textMuted}
              value={search}
              onChangeText={setSearch}
              autoFocus={showSearch}
            />
            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch("")}>
                <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
              </TouchableOpacity>
            )}
          </View>
        </Animated.View>
      </LinearGradient>

      {/* Feed */}
      <ScrollView
        ref={scrollRef}
        style={styles.feedScroll}
        contentContainerStyle={[styles.feedContent, { paddingBottom: 120 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
      >
        {filteredPosts.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconWrapper}>
              <View style={[styles.emptyIconRing, { borderColor: COLORS.primary + "20" }]} />
              <View style={[styles.emptyIcon, { backgroundColor: COLORS.primary + "15" }]}>
                <Ionicons name="document-text-outline" size={48} color={COLORS.primary} />
              </View>
            </View>
            <Text style={[styles.emptyTitle, { color: isLight ? COLORS.textPrimary : COLORS.textLight }]}>
              No items found
            </Text>
            <Text style={[styles.emptyText, { color: isLight ? COLORS.textSecondary : COLORS.textMuted }]}>
              {search ? "Try a different search term" : "Be the first to report an item!"}
            </Text>
            <View style={styles.emptyDecorations}>
              <View style={[styles.emptyDot, { backgroundColor: COLORS.primary }]} />
              <View style={[styles.emptyDot, { backgroundColor: COLORS.accent }]} />
              <View style={[styles.emptyDot, { backgroundColor: COLORS.primary }]} />
            </View>
          </View>
        ) : (
          <View style={styles.gridContainer}>
            {filteredPosts.map((post) => {
              const owner = getUser(post.ownerId);
              const ownerName = owner?.name || post.ownerId;
              const isLost = post.type === "lost";

              return (
                <TouchableOpacity
                  key={post.id}
                  style={[styles.gridCard, { backgroundColor: isLight ? COLORS.surface : COLORS.surfaceDark }, SHADOWS.md]}
                  activeOpacity={0.9}
                  onPress={() =>
                    router.push({ pathname: "/nav/chats", params: { userId: post.ownerId, userName: ownerName } })
                  }
                >
                  {/* Image or Placeholder */}
                  <View style={styles.gridImageContainer}>
                    {post.imageUri ? (
                      <Image source={{ uri: post.imageUri }} style={styles.gridImage} />
                    ) : (
                      <View style={[styles.imagePlaceholder, { backgroundColor: isLost ? COLORS.lost + "20" : COLORS.found + "20" }]}>
                        <Ionicons name={isLost ? "search" : "checkmark-circle"} size={48} color={isLost ? COLORS.lost : COLORS.found} />
                      </View>
                    )}
                    {/* Status Badge */}
                    <View style={[styles.gridStatusBadge, { backgroundColor: isLost ? COLORS.lost : COLORS.found }]}>
                      <Text style={[styles.gridStatusText, { color: COLORS.textLight }]}>
                        {isLost ? "LOST" : "FOUND"}
                      </Text>
                    </View>
                  </View>

                  {/* Content */}
                  <View style={styles.gridContent}>
                    <Text style={[styles.gridItemText, { color: isLight ? COLORS.textPrimary : COLORS.textLight }]} numberOfLines={1}>
                      {post.item}
                    </Text>
                    {post.location && (
                      <View style={styles.gridMetaRow}>
                        <Ionicons name="location-outline" size={12} color={COLORS.textMuted} />
                        <Text style={[styles.gridMetaText, { color: COLORS.textMuted }]} numberOfLines={1}>
                          {post.location}
                        </Text>
                      </View>
                    )}
                    <View style={styles.gridMetaRow}>
                      <Ionicons name="time-outline" size={12} color={COLORS.textMuted} />
                      <Text style={[styles.gridMetaText, { color: COLORS.textMuted }]}>
                        {new Date(post.timestamp).toLocaleDateString()}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  controlsSection: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tabsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  searchButton: {
    width: 44,
    height: 44,
    borderRadius: BORDER_RADIUS.md,
    justifyContent: "center",
    alignItems: "center",
    ...SHADOWS.sm,
  },
  searchContainer: {
    overflow: "hidden",
    marginBottom: SPACING.sm,
  },
  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.md,
    height: 48,
    borderRadius: BORDER_RADIUS.md,
    gap: SPACING.sm,
    ...SHADOWS.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: FONT_SIZES.md,
    height: "100%",
  },
  tabsContainer: {
    flex: 1,
    flexDirection: "row",
    gap: SPACING.sm,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: "transparent",
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    gap: SPACING.xs,
  },
  tabText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: "600",
  },
  feedScroll: {
    flex: 1,
  },
  feedContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  gridCard: {
    width: "48%",
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.md,
    overflow: "hidden",
  },
  gridImageContainer: {
    position: "relative",
    width: "100%",
    height: 160,
  },
  gridImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  imagePlaceholder: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  gridStatusBadge: {
    position: "absolute",
    top: SPACING.xs,
    right: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.sm,
  },
  gridStatusText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  gridContent: {
    padding: SPACING.sm,
  },
  gridItemText: {
    fontSize: FONT_SIZES.md,
    fontWeight: "700",
    marginBottom: SPACING.xs,
  },
  gridMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  gridMetaText: {
    fontSize: FONT_SIZES.xs,
    flex: 1,
  },
  emptyState: {
    alignItems: "center",
    paddingTop: 60,
  },
  emptyIconWrapper: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.lg,
  },
  emptyIconRing: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    borderStyle: "dashed",
  },
  emptyIcon: {
    width: 96,
    height: 96,
    borderRadius: BORDER_RADIUS.xxl,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: "700",
    marginBottom: SPACING.xs,
  },
  emptyText: {
    fontSize: FONT_SIZES.md,
    textAlign: "center",
    marginBottom: SPACING.lg,
  },
  emptyDecorations: {
    flexDirection: "row",
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  emptyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  postCard: {
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  statusBadge: {
    position: "absolute",
    top: SPACING.md,
    right: SPACING.md,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
    gap: 4,
  },
  lostBadge: {
    backgroundColor: COLORS.lost + "15",
  },
  foundBadge: {
    backgroundColor: COLORS.found + "15",
  },
  statusText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  postHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SPACING.md,
    gap: SPACING.md,
  },
  postHeaderInfo: {
    flex: 1,
  },
  ownerName: {
    fontSize: FONT_SIZES.md,
    fontWeight: "600",
  },
  timeText: {
    fontSize: FONT_SIZES.sm,
  },
  itemText: {
    fontSize: FONT_SIZES.xl,
    fontWeight: "700",
    marginBottom: SPACING.xs,
  },
  descText: {
    fontSize: FONT_SIZES.md,
    lineHeight: 22,
    marginBottom: SPACING.md,
  },
  metaContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.lg,
    marginBottom: SPACING.md,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
  },
  metaText: {
    fontSize: FONT_SIZES.sm,
  },
  chatButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    gap: SPACING.sm,
    ...SHADOWS.sm,
  },
  chatButtonText: {
    color: COLORS.textLight,
    fontSize: FONT_SIZES.md,
    fontWeight: "600",
  },
  imageContainer: {
    width: "100%",
    height: 200,
    borderRadius: BORDER_RADIUS.md,
    overflow: "hidden",
    marginBottom: SPACING.md,
    backgroundColor: COLORS.border,
  },
  postImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
});

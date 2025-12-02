import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
    RefreshControl,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import { useTheme } from "../_layout";
import Avatar from "../components/Avatar";
import Header from "../components/Header";
import { getUser } from "../user/userStore";
import { BORDER_RADIUS, COLORS, FONT_SIZES, SHADOWS, SPACING } from "../utils/theme";

// ChatsList screen: reads all stored chat_* keys from AsyncStorage and builds
// a "recent conversations" list that links into the Chats detail screen.
export default function ChatsList() {
  const router = useRouter();
  const { theme } = useTheme();
  const isLight = theme === "light";
  const [convos, setConvos] = useState<Array<{ key: string; lastMsg?: string; time?: string; ownerId: string; avatar?: string | null }>>([]);
  const [refreshing, setRefreshing] = useState(false);

  // Load metadata for each chat (last message, avatar, timestamps) from AsyncStorage.
  const loadChats = useCallback(async () => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const chatKeys = keys.filter((k) => k.startsWith("chat_"));
      const pairs = await AsyncStorage.multiGet(chatKeys);
      
      const items = await Promise.all(pairs.map(async ([key, raw]) => {
        const ownerId = key.replace(/^chat_/, '');
        let avatarUri: string | null = null;
        try {
            avatarUri = await AsyncStorage.getItem(`avatar_${ownerId}`);
        } catch {}

        if (!raw) return { key, ownerId, lastMsg: undefined, time: undefined, ts: 0, avatar: avatarUri };
        
        try {
          const arr = JSON.parse(raw);
          const last = Array.isArray(arr) && arr.length ? arr[arr.length - 1] : undefined;
          const ts = last?.timestamp || last?.time ? (typeof last.timestamp === 'number' ? last.timestamp : Date.now()) : 0;
          return { key, ownerId, lastMsg: last?.text, time: last?.time, ts, avatar: avatarUri };
        } catch (e) {
          return { key, ownerId, lastMsg: undefined, time: undefined, ts: 0, avatar: avatarUri };
        }
      }));

      // sort by most recent message timestamp (descending)
      items.sort((a, b) => (b.ts || 0) - (a.ts || 0));
      setConvos(items);
    } catch (e) {
      console.warn("Failed to load chats list", e);
    }
  }, []);

  useEffect(() => {
    loadChats();
  }, [loadChats]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadChats();
    setRefreshing(false);
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: isLight ? COLORS.background : COLORS.backgroundDark },
      ]}
    >
      <StatusBar barStyle={isLight ? "dark-content" : "light-content"} />
      <Header title="Messages" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
      >
        {convos.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={[styles.emptyIconContainer, { backgroundColor: COLORS.primary + "15" }]}>
              <Ionicons
                name="chatbubbles-outline"
                size={48}
                color={COLORS.primary}
              />
            </View>
            <Text
              style={[
                styles.emptyStateText,
                { color: isLight ? COLORS.textPrimary : COLORS.textLight },
              ]}
            >
              No conversations yet.
            </Text>
            <Text
              style={[
                styles.emptyStateSubtext,
                { color: isLight ? COLORS.textSecondary : COLORS.textMuted },
              ]}
            >
              Start a chat from a post!
            </Text>
            <View style={styles.emptyDots}>
              <View style={[styles.dot, { backgroundColor: COLORS.primary }]} />
              <View style={[styles.dot, { backgroundColor: COLORS.accent }]} />
              <View style={[styles.dot, { backgroundColor: COLORS.primary }]} />
            </View>
          </View>
        ) : (
          convos.map((c) => {
            const owner = getUser(c.ownerId);
            const name = owner?.name || c.ownerId;
            const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
            
            return (
              <TouchableOpacity 
                key={c.key} 
                style={[
                  styles.row,
                  {
                    backgroundColor: isLight
                      ? COLORS.surface
                      : COLORS.surfaceDark,
                  },
                  SHADOWS.sm,
                ]} 
                activeOpacity={0.7}
                onPress={() => router.push({ pathname: '/nav/chats', params: { userId: c.ownerId, userName: name } })}
              >
                <View style={styles.avatarContainer}>
                  <Avatar initials={initials} size={50} uri={c.avatar} />
                  <View style={[styles.onlineIndicator, { backgroundColor: COLORS.success }]} />
                </View>
                
                <View style={styles.contentWrapper}>
                  <View style={styles.topRow}>
                    <Text
                      style={[
                        styles.name,
                        { color: isLight ? COLORS.textPrimary : COLORS.textLight },
                      ]}
                      numberOfLines={1}
                    >
                      {name}
                    </Text>
                    <Text
                      style={[
                        styles.time,
                        { color: isLight ? COLORS.textSecondary : COLORS.textMuted },
                      ]}
                    >
                      {c.time || ""}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.preview,
                      { color: isLight ? COLORS.textSecondary : COLORS.textMuted },
                    ]}
                    numberOfLines={1}
                  >
                    {c.lastMsg || 'No messages yet'}
                  </Text>
                </View>
                
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={isLight ? COLORS.textSecondary : COLORS.textMuted}
                  style={{ marginLeft: 8 }}
                />
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: 120,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 100,
  },
  emptyIconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: SPACING.lg,
  },
  emptyStateText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: "bold",
    marginTop: SPACING.md,
  },
  emptyStateSubtext: {
    fontSize: FONT_SIZES.md,
    marginTop: SPACING.xs,
    marginBottom: SPACING.lg,
  },
  emptyDots: {
    flexDirection: "row",
    gap: SPACING.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderRadius: BORDER_RADIUS.lg,
    gap: SPACING.md,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.accent,
  },
  avatarContainer: {
    position: "relative",
  },
  onlineIndicator: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: COLORS.surface,
  },
  contentWrapper: {
    flex: 1,
    justifyContent: "center",
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  name: {
    fontSize: FONT_SIZES.md,
    fontWeight: "bold",
    flex: 1,
    marginRight: 8,
  },
  time: {
    fontSize: FONT_SIZES.xs,
  },
  preview: {
    fontSize: FONT_SIZES.sm,
  },
});

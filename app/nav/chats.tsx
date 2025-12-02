import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Image,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Avatar from "../components/Avatar";
import { useTheme } from "../_layout";
import { COLORS, FONT_SIZES, SHADOWS, SPACING } from "../utils/theme";

// Chats screen: one-on-one conversation view for a specific user (owner of a post).
// Message history is persisted per-user under chat_{userId} in AsyncStorage.
export default function Chats() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const isLight = theme === "light";

  const userId = Array.isArray(params.userId) ? params.userId[0] : params.userId;
  const userName = Array.isArray(params.userName) ? params.userName[0] : params.userName;

  // Unique key for storing this conversation's history in AsyncStorage.
  const chatKey = userId ? `chat_${userId}` : undefined;
  // Keep a simple in-memory global cache so navigation between chats feels instant.
  // @ts-ignore
  if (!global._chatHistory) global._chatHistory = {};
  // @ts-ignore
  const __globalChat: Record<string, any[]> = global._chatHistory || {};

  const [message, setMessage] = useState("");
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<ScrollView>(null);
  const inputRef = useRef<TextInput>(null);

  // On mount: restore chat history for this user from AsyncStorage or seed a friendly first message.
  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!chatKey) return;
      try {
        const raw = await AsyncStorage.getItem(chatKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          __globalChat[chatKey] = parsed;
          if (mounted) {
            setHistory(parsed);
            setLoading(false);
          }
          return;
        }
      } catch (e) {
        console.warn('Failed to load chat from storage', e);
      }

      if (chatKey && !__globalChat[chatKey]) {
        __globalChat[chatKey] = [
          { text: `Hi ${userName || 'there'}!`, sender: 'other', timestamp: Date.now() - 60000 },
        ];
      }

      if (mounted) {
        const h = __globalChat[chatKey] || [];
        const normalized = (h as any[]).map((m, i) => ({
          text: m.text || '',
          image: m.image || undefined,
          sender: m.sender || 'other',
          timestamp: typeof m.timestamp === 'number' ? m.timestamp : Date.now(),
        }));
        normalized.sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
        setHistory(normalized);
        setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [chatKey, userName]);

  // Whenever the local history array changes, mirror it back to AsyncStorage and
  // into the global cache so ChatsList can pick up fresh previews.
  useEffect(() => {
    if (!chatKey) return;
    AsyncStorage.setItem(chatKey, JSON.stringify(history)).catch(e => console.warn(e));
    // @ts-ignore
    global._chatHistory = { ...(global._chatHistory || {}), [chatKey]: history };
  }, [history, chatKey]);

  // Auto-scroll to the latest message after changes or initial load.
  useEffect(() => {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  }, [history, loading]);

  // Push a new "me" text message into the current chat thread.
  const sendMessage = () => {
    if (!message.trim()) return;
    const newMsg = { text: message.trim(), sender: "me", timestamp: Date.now() };
    setHistory(prev => [...prev, newMsg]);
    setMessage("");
  };

  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewUri, setPreviewUri] = useState<string | null>(null);

  const openPreview = (uri?: string) => {
    if (!uri) return;
    setPreviewUri(uri);
    setPreviewVisible(true);
  };

  const handleImagePick = async (mode: 'camera' | 'gallery') => {
    try {
      const picker = ImagePicker as any;
      const permissionResult = mode === 'camera' 
        ? await picker.requestCameraPermissionsAsync()
        : await picker.requestMediaLibraryPermissionsAsync();
      
      if (permissionResult.status !== 'granted') {
        alert('Permission required to access camera/photos.');
        return;
      }

      const result = mode === 'camera' 
        ? await picker.launchCameraAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.7 })
        : await picker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.7 });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const uri = result.assets[0].uri;
        const newMsg = { image: uri, sender: 'me', timestamp: Date.now() };
        setHistory(prev => [...prev, newMsg]);
      }
    } catch (e) {
      console.warn('Image picker error', e);
    }
  };

  const initials = userName ? userName.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2) : "?";

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top,
          backgroundColor: isLight ? COLORS.background : COLORS.backgroundDark,
        },
      ]}
    >
      <StatusBar barStyle={isLight ? "dark-content" : "light-content"} />
      
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: isLight ? COLORS.surface : COLORS.surfaceDark,
            borderBottomColor: isLight ? COLORS.border : COLORS.borderDark,
          },
        ]}
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons
            name="chevron-back"
            size={24}
            color={isLight ? COLORS.primary : COLORS.textLight}
          />
        </TouchableOpacity>
        
        <View style={styles.headerInfo}>
          <Avatar initials={initials} size={36} style={{ marginRight: 8 }} />
          <Text
            style={[
              styles.headerTitle,
              { color: isLight ? COLORS.textPrimary : COLORS.textLight },
            ]}
            numberOfLines={1}
          >
            {userName || "Chat"}
          </Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
        >
          <ScrollView
            ref={scrollRef}
            style={[
              styles.messagesList,
              {
                backgroundColor: isLight
                  ? COLORS.background
                  : COLORS.backgroundDark,
              },
            ]}
            contentContainerStyle={styles.messagesContent}
            keyboardShouldPersistTaps="handled"
          >
            {history.length === 0 ? (
              <Text style={styles.emptyText}>No messages yet.</Text>
            ) : (
              history.map((msg, idx) => {
                const isMe = msg.sender === 'me';
                return (
                  <View key={idx} style={[styles.bubbleRow, isMe ? styles.rowMe : styles.rowOther]}>
                    {!isMe && <Avatar initials={initials} size={28} style={{ marginRight: 8, alignSelf: 'flex-end' }} />}
                    <View
                      style={[
                        styles.bubble,
                        isMe
                          ? styles.bubbleMe
                          : [
                              styles.bubbleOther,
                              {
                                backgroundColor: isLight
                                  ? COLORS.surface
                                  : COLORS.surfaceDark,
                              },
                            ],
                      ]}
                    >
                      {msg.image ? (
                        <TouchableOpacity onPress={() => openPreview(msg.image)}>
                          <Image source={{ uri: msg.image }} style={styles.msgImage} />
                        </TouchableOpacity>
                      ) : (
                        <Text
                          style={[
                            styles.msgText,
                            isMe
                              ? styles.textMe
                              : [
                                  styles.textOther,
                                  {
                                    color: isLight
                                      ? COLORS.textPrimary
                                      : COLORS.textLight,
                                  },
                                ],
                          ]}
                        >
                          {msg.text}
                        </Text>
                      )}
                      <Text
                        style={[
                          styles.timeText,
                          isMe
                            ? styles.timeMe
                            : [
                                styles.timeOther,
                                {
                                  color: isLight
                                    ? COLORS.textSecondary
                                    : COLORS.textMuted,
                                },
                              ],
                        ]}
                      >
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </Text>
                    </View>
                  </View>
                );
              })
            )}
          </ScrollView>

          <View
            style={[
              styles.inputContainer,
              {
                backgroundColor: isLight ? COLORS.surface : COLORS.surfaceDark,
                borderTopColor: isLight ? COLORS.border : COLORS.borderDark,
              },
            ]}
          >
            <TouchableOpacity onPress={() => handleImagePick('camera')} style={styles.attachBtn}>
              <Ionicons
                name="camera-outline"
                size={24}
                color={isLight ? COLORS.textSecondary : COLORS.textMuted}
              />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleImagePick('gallery')} style={styles.attachBtn}>
              <Ionicons
                name="image-outline"
                size={24}
                color={isLight ? COLORS.textSecondary : COLORS.textMuted}
              />
            </TouchableOpacity>
            
            <TextInput
              ref={inputRef}
              style={[
                styles.input,
                {
                  backgroundColor: isLight
                    ? COLORS.background
                    : COLORS.backgroundDark,
                  color: isLight ? COLORS.textPrimary : COLORS.textLight,
                },
              ]}
              value={message}
              onChangeText={setMessage}
              placeholder="Type a message..."
              placeholderTextColor={isLight ? COLORS.textSecondary : COLORS.textMuted}
              multiline
            />
            
            <TouchableOpacity 
              onPress={sendMessage} 
              style={[styles.sendBtn, !message.trim() && styles.sendBtnDisabled]}
              disabled={!message.trim()}
            >
              <Ionicons name="send" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      )}

      <Modal visible={previewVisible} transparent animationType="fade" onRequestClose={() => setPreviewVisible(false)}>
        <View style={styles.modalOverlay}>
          <TouchableOpacity style={styles.closeModalBtn} onPress={() => setPreviewVisible(false)}>
            <Ionicons name="close-circle" size={36} color="#fff" />
          </TouchableOpacity>
          {previewUri && <Image source={{ uri: previewUri }} style={styles.fullImage} resizeMode="contain" />}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    height: 60,
  },
  backBtn: {
    padding: 4,
    marginRight: SPACING.sm,
  },
  headerInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: "bold",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  messagesList: {
    flex: 1,
  },
  messagesContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.lg,
  },
  emptyText: {
    textAlign: "center",
    marginTop: SPACING.xl,
  },
  bubbleRow: {
    flexDirection: "row",
    marginBottom: SPACING.md,
    alignItems: "flex-end",
  },
  rowMe: {
    justifyContent: "flex-end",
  },
  rowOther: {
    justifyContent: "flex-start",
  },
  bubble: {
    maxWidth: "75%",
    padding: SPACING.md,
    borderRadius: 18,
    ...SHADOWS.sm,
  },
  bubbleMe: {
    backgroundColor: COLORS.primary,
    borderBottomRightRadius: 4,
  },
  bubbleOther: {
    borderBottomLeftRadius: 4,
  },
  msgText: {
    fontSize: FONT_SIZES.md,
    marginBottom: 4,
  },
  textMe: {
    color: "#fff",
  },
  textOther: {
  },
  msgImage: {
    width: 200,
    height: 150,
    borderRadius: 12,
  },
  timeText: {
    fontSize: 10,
    alignSelf: "flex-end",
  },
  timeMe: {
    color: "rgba(255,255,255,0.7)",
  },
  timeOther: {
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: SPACING.sm,
    borderTopWidth: 1,
  },
  attachBtn: {
    padding: 8,
  },
  input: {
    flex: 1,
    borderRadius: 20,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    marginHorizontal: SPACING.sm,
    maxHeight: 100,
  },
  sendBtn: {
    backgroundColor: COLORS.primary,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  sendBtnDisabled: {
    backgroundColor: COLORS.textSecondary,
    opacity: 0.5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.9)",
    justifyContent: "center",
    alignItems: "center",
  },
  closeModalBtn: {
    position: "absolute",
    top: 50,
    right: 20,
    zIndex: 10,
  },
  fullImage: {
    width: "100%",
    height: "80%",
  },
});



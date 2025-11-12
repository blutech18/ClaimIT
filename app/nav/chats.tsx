//chats
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";

export default function Chats() {
  const params = useLocalSearchParams();
  const router = useRouter();

  // Ensure single string type for params
  const userId = Array.isArray(params.userId) ? params.userId[0] : params.userId;
  const userName = Array.isArray(params.userName) ? params.userName[0] : params.userName;

  // Simple in-memory chat history (for demo/testing)
  const chatKey = userId ? `chat_${userId}` : undefined;
  // @ts-ignore
  if (!global._chatHistory) global._chatHistory = {};
  // @ts-ignore
  const chatHistory = chatKey ? global._chatHistory[chatKey] || [] : [];

  // Use a typed local reference to avoid TS index-signature errors on `global`
  // @ts-ignore - demo-only global storage
  const __globalChat: Record<string, any[]> = global._chatHistory || {};

  const [message, setMessage] = React.useState("");
  const [history, setHistory] = React.useState<any[]>([]);
  const scrollRef = useRef<any>(null);
  const inputRef = useRef<any>(null);

  // Load persisted chat from AsyncStorage on mount (or seed if missing)
  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!chatKey) return;
      try {
        const raw = await AsyncStorage.getItem(chatKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          __globalChat[chatKey] = parsed;
          // @ts-ignore
          global._chatHistory = __globalChat;
          if (mounted) setHistory(parsed);
          return;
        }
      } catch (e) {
        console.warn('Failed to load chat from storage', e);
      }

          // If no persisted chat, use or create the in-memory seed (with numeric timestamps)
          if (chatKey && !__globalChat[chatKey]) {
            __globalChat[chatKey] = [
              { text: `Hi ${userName || 'there'}! This is an example chat.`, sender: 'other', timestamp: Date.now() - 60000 },
              { text: 'You can send messages from here. Try typing one!', sender: 'me', timestamp: Date.now() - 30000 },
            ];
        // @ts-ignore
        global._chatHistory = __globalChat;
      }

      if (mounted) {
        const h = chatKey ? (__globalChat[chatKey] || []) : [];
        // normalize items: ensure each message has a numeric timestamp
        const normalized = (h as any[]).map((m, i) => ({
          text: m.text || '',
          image: m.image || undefined,
          sender: m.sender || 'other',
          timestamp: typeof m.timestamp === 'number' ? m.timestamp : (m._ts || (m.time ? Date.now() : Date.now() + i)),
        }));
        // sort oldest -> newest
        normalized.sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
        setHistory(normalized);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [chatKey, userName]);

  // focus the input when opening the chat so the keyboard and send button appear
  useEffect(() => {
    if (!userId) return;
    const t = setTimeout(() => {
      inputRef.current?.focus?.();
      // also ensure scroll to end after focusing
      scrollRef.current?.scrollToEnd?.({ animated: true });
    }, 300);
    return () => clearTimeout(t);
  }, [userId]);

  // Persist chat when history changes
  useEffect(() => {
    if (!chatKey) return;
    (async () => {
      try {
        await AsyncStorage.setItem(chatKey, JSON.stringify(history));
        // @ts-ignore
        global._chatHistory = { ...(global._chatHistory || {}), [chatKey]: history };
      } catch (e) {
        console.warn('Failed to persist chat', e);
      }
    })();
  }, [history, chatKey]);

  // auto-scroll to bottom when history updates
  useEffect(() => {
    scrollRef.current?.scrollToEnd?.({ animated: true });
  }, [history]);

  const sendMessage = () => {
    if (!message.trim() || !chatKey) return;
    const newMsg = { text: message.trim(), sender: "me", timestamp: Date.now() };
    const updatedHistory = [...history, newMsg];
    setHistory(updatedHistory);
    // persisted by useEffect above
    setMessage("");
    // small delay to ensure scroll after render
    setTimeout(() => scrollRef.current?.scrollToEnd?.({ animated: true }), 80);
  };

  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewUri, setPreviewUri] = useState<string | null>(null);

  const openPreview = (uri?: string) => {
    if (!uri) return;
    setPreviewUri(uri);
    setPreviewVisible(true);
  };

  const pickImageFromCamera = async () => {
    if (!chatKey) return;
    try {
      // request camera permission; fall back to media library permission if camera permission API is missing
      const permReq: any = ImagePicker as any;
      const permRes = await (permReq.requestCameraPermissionsAsync ? permReq.requestCameraPermissionsAsync() : permReq.requestMediaLibraryPermissionsAsync());
      const status = permRes?.status;
      if (status !== 'granted') {
        alert('Camera permission is required to take photos.');
        return;
      }
      const launch: any = ImagePicker as any;
      const result = await launch.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.7,
      });
      // older/newer API differences
      const cancelled = (result as any).cancelled ?? (result as any).canceled;
      const uri = (result as any).uri;
      if (!cancelled && uri) {
        const newMsg = { image: uri, sender: 'me', timestamp: Date.now() } as any;
        const updatedHistory = [...history, newMsg];
        setHistory(updatedHistory);
        // small delay to ensure scroll after render
        setTimeout(() => scrollRef.current?.scrollToEnd?.({ animated: true }), 80);
      }
    } catch (e) {
      console.warn('Camera error', e);
    }
  };

  const pickImageFromGallery = async () => {
    if (!chatKey) return;
    try {
      const permReq: any = ImagePicker as any;
      const permRes = await (permReq.requestMediaLibraryPermissionsAsync ? permReq.requestMediaLibraryPermissionsAsync() : permReq.requestCameraPermissionsAsync());
      const status = permRes?.status;
      if (status !== 'granted') {
        alert('Media library permission is required to choose photos.');
        return;
      }
      const launch: any = ImagePicker as any;
      const result = await launch.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.7,
      });
      const cancelled = (result as any).cancelled ?? (result as any).canceled;
      const uri = (result as any).uri;
      if (!cancelled && uri) {
        const newMsg = { image: uri, sender: 'me', timestamp: Date.now() } as any;
        const updatedHistory = [...history, newMsg];
        setHistory(updatedHistory);
        setTimeout(() => scrollRef.current?.scrollToEnd?.({ animated: true }), 80);
      }
    } catch (e) {
      console.warn('Gallery error', e);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.bgContainer}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 80}
    >
      <View style={styles.headerRow}>
        <View style={{ position: "absolute", left: 16, top: 0, zIndex: 10 }}>
          <TouchableOpacity onPress={() => router.push('/nav/feed')}>
            <Image source={require("../../assets/images/react-logo.jpg")} style={{ width: 40, height: 40, borderRadius: 8 }} />
          </TouchableOpacity>
        </View>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <Text style={[styles.title]}>Chats</Text>
        </View>
      </View>

      {userId && userName ? (
        <View style={styles.chatCard}>
          <Text style={styles.userTitle}>Chat with {userName}</Text>
          <Text style={styles.userDetails}>User ID: {userId}</Text>

            <ScrollView
              ref={scrollRef}
              style={styles.chatScroll}
            contentContainerStyle={{ paddingBottom:  260, flexGrow: 1, justifyContent: 'flex-end' }}
            >
            {history.map((msg: { text?: string; image?: string; sender: string; timestamp?: number }, idx: number) => (
              <View
                key={idx}
                style={[
                  styles.msgRow,
                  msg.sender === "me" ? styles.msgMe : styles.msgOther,
                ]}
              >
                {msg.image ? (
                  <TouchableOpacity onPress={() => openPreview(msg.image)}>
                    <Image source={{ uri: msg.image }} style={styles.chatImage} />
                  </TouchableOpacity>
                ) : (
                  <Text style={styles.msgText}>{msg.text}</Text>
                )}
                <Text style={styles.msgTime}>{msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString() : ''}</Text>
              </View>
            ))}
          </ScrollView>
              {/* Floating input pinned to screen bottom so it's not hidden by nav or card */}
              <View
                style={[
                  styles.inputFloating,
                  { bottom: Platform.OS === 'ios' ? 110 : 100, left: '5%', right: '5%' },
                ]}
              >
                <View style={styles.iconGroup}>
                  <TouchableOpacity onPress={pickImageFromCamera} style={[styles.iconBtn, { marginRight: -11 }]}>
                    <Ionicons name="camera" size={22} color="#092f75" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={pickImageFromGallery} style={[styles.iconBtn, { marginLeft: 0 }]}>
                    <MaterialIcons name="insert-drive-file" size={22} color="#092f75" />
                  </TouchableOpacity>
                </View>
                <TextInput
                  style={styles.input}
                  value={message}
                  onChangeText={setMessage}
                  onSubmitEditing={sendMessage}
                  ref={inputRef}
                  placeholder="Type a message..."
                  placeholderTextColor="#999"
                />
                <TouchableOpacity style={styles.sendBtn} onPress={sendMessage}>
                  <Text style={styles.sendText}>Send</Text>
                </TouchableOpacity>
        </View>
      </View>
      ) : (
        <Text style={styles.noChat}>Select a user to start chatting.</Text>
      )}
      <Modal visible={previewVisible} transparent animationType="fade">
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', alignItems: 'center' }}>
          <TouchableOpacity style={{ position: 'absolute', top: 40, right: 20 }} onPress={() => setPreviewVisible(false)}>
            <Text style={{ color: '#fff', fontSize: 18 }}>Close</Text>
          </TouchableOpacity>
          {previewUri ? <Image source={{ uri: previewUri }} style={{ width: '90%', height: '70%', borderRadius: 12 }} /> : null}
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  bgContainer: {
    flex: 1,
    backgroundColor: "#F3F1F8",
    justifyContent: "flex-start",
    alignItems: "center",
    paddingTop: 32,
  },
  headerRow: {
    width: "100%",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#092f75ff",
    textAlign: "center",
  },
  chatCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    marginTop: 20,
    width: "90%",
    alignItems: "stretch",
    justifyContent: "flex-start",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  chatScroll: {
    width: "100%",
    flex: 1,
    marginBottom: 10,
  },
  msgRow: {
    marginBottom: 8,
    padding: 8,
    borderRadius: 8,
    maxWidth: "80%",
  },
  msgMe: {
    backgroundColor: "#E8EAF6",
    alignSelf: "flex-end",
  },
  msgOther: {
    backgroundColor: "#eee",
    alignSelf: "flex-start",
  },
  msgText: {
    fontSize: 16,
    color: "#222",
  },
  msgTime: {
    fontSize: 10,
    color: "#888",
    marginTop: 2,
    textAlign: "right",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
  },
  inputRowPinned: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  inputFloating: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 8,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 6,
  },
  input: {
    flex: 1,
    backgroundColor: "#F3F1F8",
    borderRadius: 8,
    padding: 8,
    fontSize: 16,
    marginRight: 8,
  },
  sendBtn: {
    backgroundColor: "#092f75ff",
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  sendText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  userTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#092f75ff",
    marginBottom: 8,
  },
  userDetails: {
    fontSize: 16,
    marginBottom: 12,
  },
  noChat: {
    fontSize: 16,
    color: "#888",
    marginTop: 40,
  },
  cameraBtn: {
    marginRight: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtn: {
    marginRight: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: -10,
  },
  cameraText: {
    fontSize: 20,
  },
  chatImage: {
    width: 180,
    height: 120,
    borderRadius: 8,
    resizeMode: 'cover',
  },
});



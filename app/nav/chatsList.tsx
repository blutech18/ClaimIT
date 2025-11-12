import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Avatar from "../components/Avatar";
import { getUser } from "../user/userStore";

export default function ChatsList() {
  const router = useRouter();
  const [convos, setConvos] = useState<Array<{ key: string; lastMsg?: string; time?: string }>>([]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const keys = await AsyncStorage.getAllKeys();
        const chatKeys = keys.filter((k) => k.startsWith("chat_"));
        const pairs = await AsyncStorage.multiGet(chatKeys);
        const items = pairs.map(([key, raw]) => {
          if (!raw) return { key, lastMsg: undefined, time: undefined, ts: 0 };
          try {
            const arr = JSON.parse(raw);
            const last = Array.isArray(arr) && arr.length ? arr[arr.length - 1] : undefined;
            const ts = last?.timestamp || last?.time ? (typeof last.timestamp === 'number' ? last.timestamp : Date.now()) : 0;
            return { key, lastMsg: last?.text, time: last?.time, ts };
          } catch (e) {
            return { key, lastMsg: undefined, time: undefined, ts: 0 };
          }
        });
        // sort by most recent message timestamp (descending)
        items.sort((a, b) => (b.ts || 0) - (a.ts || 0));
        if (mounted) setConvos(items);
      } catch (e) {
        console.warn("Failed to load chats list", e);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <View style={styles.bgContainer}>
      <View style={styles.headerRow}>
        <View style={{ position: 'absolute', left: 16, top: 0, zIndex: 10 }}>
          <TouchableOpacity onPress={() => router.push('/nav/feed')}>
            <Image source={require("../../assets/images/react-logo.jpg")} style={{ width: 40, height: 40, borderRadius: 8 }} />
          </TouchableOpacity>
        </View>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={styles.title}>Chats</Text>
        </View>
      </View>

      <ScrollView style={{ width: '100%' }} contentContainerStyle={{ alignItems: 'center', paddingBottom: 40 }}>
        {convos.length === 0 ? (
          <Text style={{ color: '#777', marginTop: 20 }}>No conversations yet.</Text>
        ) : (
          convos.map((c) => {
            // key format: chat_<ownerId>
            const ownerId = c.key.replace(/^chat_/, '');
            const owner = getUser(ownerId);
            const name = owner?.name || ownerId;
            const initials = name.split(' ').map(n => n[0]).join('').toUpperCase();
            return (
              <TouchableOpacity key={c.key} style={styles.row} onPress={() => router.push({ pathname: '/nav/chats', params: { userId: ownerId, userName: name } })}>
                <Avatar initials={initials} size={40} />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.name}>{name}</Text>
                  <Text style={styles.preview}>{c.lastMsg || 'No messages yet'}</Text>
                </View>
                <Text style={styles.time}>{c.time || ''}</Text>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  bgContainer: {
    flex: 1,
    backgroundColor: '#F3F1F8',
    alignItems: 'center',
    paddingTop: 32,
  },
  headerRow: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#092f75ff'
  },
  row: {
    width: '90%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: '#eee'
  },
  name: { fontWeight: '700', fontSize: 16, color: '#092f75ff' },
  preview: { color: '#666', marginTop: 4 },
  time: { color: '#888', marginLeft: 8 }
});

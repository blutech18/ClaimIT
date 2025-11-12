import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Avatar from "../components/Avatar";
import { getUser } from "../user/userStore";
import { getAllPosts, subscribePosts } from "../utils/posts";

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

export default function Notifications() {
  const router = useRouter();
  const [posts, setPosts] = useState(() => getAllPosts());

  useEffect(() => {
    // subscribe to posts for real-time notifications
    const unsub = subscribePosts(() => setPosts(getAllPosts()));
    // initial load done via state initializer
    return unsub;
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
          <Text style={styles.title}>Notifications</Text>
        </View>
      </View>

      <ScrollView style={{ width: '100%' }} contentContainerStyle={{ alignItems: 'center' }}>
        {posts.map((post) => {
          const owner = getUser(post.ownerId);
          const ownerName = owner?.name || post.ownerId;
          const text = `${ownerName} reported a ${post.type === 'lost' ? 'lost' : 'found'} item.`;
          return (
            <TouchableOpacity
              key={post.id}
              style={styles.notificationRow}
              onPress={() => router.push({ pathname: '/nav/feed', params: { postId: post.id } })}
            >
              <Avatar uri={undefined} initials={(ownerName || '?')[0]} size={32} />
              <View style={{ flex: 1 }}>
                <Text style={styles.notificationText}>{text}</Text>
                <Text style={styles.timeText}>{timeAgo(post.timestamp)}</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  reportTitle: {
    color: '#092f75ff',
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 32,
    marginTop: 16,
  },
  logoContainer: {
    position: 'absolute',
    left: 16,
    top: 0,
    zIndex: 10,
  },
  titleContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#092f75ff',
  },
  bgContainer: {
    flex: 1,
    backgroundColor: '#F3F1F8', //bgcolor
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: 32,
  },
  headerRow: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 16,
  },
  notificationsTitle: {
    color: '#092f75ff',
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
    marginTop: 4,
    borderWidth: 2,
    borderColor: '#092f75ff',
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#F3F1F8',
  },
  notificationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '90%',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: '#cccccc',
    marginBottom: 2,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 12,
  },
  notificationText: {
    color: '#092f75ff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  timeText: {
    color: '#888',
    fontSize: 12,
    marginTop: 2,
  },
});

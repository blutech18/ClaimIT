import { faSearch } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useTheme } from "../_layout";
import Avatar from "../components/Avatar";
import { getUser } from "../user/userStore";
import { getAllPosts, subscribePosts } from "../utils/posts";

const TABS = ["FEED", "LOST", "FOUND"];

export default function Feed() {
  const { theme } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams();
  const [activeTab, setActiveTab] = useState("FEED");
  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [showProfile, setShowProfile] = useState<{ user: string; id: string; userImg?: string } | null>(null);
  const [posts, setPosts] = useState(() => getAllPosts() || []);
  const isLight = theme === "light";
  const styles = getStyles(isLight);
  const scrollRef = useRef<any>(null);

  // if a postId param is provided, attempt to scroll to it after posts load
  useEffect(() => {
    const idParam = params?.postId;
    if (!idParam) return;
    // small timeout to allow rendering
    setTimeout(() => {
      try {
        // find index of post
        const all = getAllPosts();
        const idx = all.findIndex(p => p.id === (Array.isArray(idParam) ? idParam[0] : idParam));
        if (idx !== -1 && scrollRef.current) {
          // approximate scroll position based on card height (assume 220px per card)
          scrollRef.current.scrollTo({ y: idx * 260, animated: true });
        }
      } catch (e) {
        // ignore
      }
    }, 300);
  }, [params]);

  useEffect(() => {
    const unsub = subscribePosts(() => setPosts(getAllPosts()));
    setPosts(getAllPosts());
    return unsub;
  }, []);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => setActiveTab("FEED")}> 
          <Image source={require("../../assets/images/react-logo.jpg")} style={styles.logo} />
        </TouchableOpacity>
        <Text style={styles.title}>Claim It</Text>
        <TouchableOpacity style={styles.searchIcon} onPress={() => setShowSearch(!showSearch)}>
          <FontAwesomeIcon icon={faSearch as any} size={22} color={isLight ? "#092f75ff" : "#fff"} />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      {showSearch && (
        <View style={styles.searchBarRow}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search posts..."
            placeholderTextColor={isLight ? "#666" : "#aaa"}
            value={search}
            onChangeText={setSearch}
          />
        </View>
      )}

      {/* Tabs */}
      <View style={styles.tabsRow}>
        {TABS.map((tab) => (
          <TouchableOpacity key={tab} onPress={() => setActiveTab(tab)}>
            <Text style={[styles.tabText, activeTab === tab && styles.activeTab]}>
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Feed */}
  <ScrollView ref={scrollRef} style={styles.feedScroll} showsVerticalScrollIndicator={false}>
        {(posts || [])
          .filter((post) => (activeTab === "FEED" ? true : post.type.toUpperCase() === activeTab))
          .filter((post) => (post.item || "").toLowerCase().includes(search.toLowerCase()))
          .map((post) => {
            const owner = getUser(post.ownerId);
            const ownerName = owner?.name || post.ownerId;
            const initials = ownerName ? ownerName.split(" ").map(n => n[0]).join("").toUpperCase() : "?";
            const relTime = (() => {
              const diff = Date.now() - post.timestamp;
              const sec = Math.floor(diff / 1000);
              if (sec < 60) return `${sec}s ago`;
              const min = Math.floor(sec / 60);
              if (min < 60) return `${min}m ago`;
              const hr = Math.floor(min / 60);
              if (hr < 24) return `${hr}h ago`;
              const days = Math.floor(hr / 24);
              return `${days}d ago`;
            })();

            return (
              <View key={post.id} style={styles.postCard}>
                <View style={styles.postHeader}>
                  <Avatar initials={initials} size={45} />
                  <View style={{ flex: 1 }}>
                    <Text style={post.type === 'lost' ? styles.lostText : styles.foundText}>
                      {ownerName} • {post.type === 'lost' ? 'Lost' : 'Found'}
                    </Text>
                    <Text style={styles.timeText}>{relTime}</Text>
                  </View>
                </View>

                <Text style={styles.itemText}>{post.item}</Text>
                <Text style={styles.descText}>{post.description}</Text>
                <Text style={styles.placeText}>📍 {post.location || '-'}</Text>
                <Text style={styles.timeSmall}>🕒 {new Date(post.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>

                <TouchableOpacity
                  style={styles.chatButton}
                  onPress={() => router.push({ pathname: "/nav/chats", params: { userId: post.ownerId, userName: ownerName } })}
                >
                  <Text style={styles.chatButtonText}>Chat</Text>
                </TouchableOpacity>
              </View>
            );
          })}
      </ScrollView>

      {/* Profile Popup (unused but kept) */}
      {showProfile && (
        <View style={styles.profileModal}>
          {showProfile.userImg ? (
            <Image source={{ uri: showProfile.userImg }} style={styles.modalAvatar} />
          ) : (
            <View style={styles.userPlaceholder}>
              <Text style={styles.initialText}>{showProfile.user[0].toUpperCase()}</Text>
            </View>
          )}
          <Text style={styles.modalName}>{showProfile.user}</Text>
          <TouchableOpacity
            style={styles.modalChatBtn}
            onPress={() => {
              setShowProfile(null);
              router.push({ pathname: "/nav/chats", params: { userId: showProfile.id, userName: showProfile.user } });
            }}
          >
            <Text style={styles.modalChatText}>Message</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setShowProfile(null)}>
            <Text style={styles.closeText}>Close</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

function getStyles(isLight: boolean) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: isLight ? "#F3F1F8" : "#121212",
      paddingTop: 50,
    },
    headerRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 20,
      marginBottom: 10,
    },
    logo: {
      width: 40,
      height: 40,
      borderRadius: 10,
    },
    title: {
      fontSize: 24,
      fontWeight: "bold",
      color: "#092f75ff",
      textAlign: "center",
    },
    searchIcon: {
      backgroundColor: isLight ? "#fff" : "#333",
      borderRadius: 20,
      padding: 8,
      elevation: 3,
    },
    searchBarRow: {
      paddingHorizontal: 20,
      marginBottom: 10,
    },
    searchInput: {
      backgroundColor: isLight ? "#fff" : "#1f1f1f",
      borderRadius: 10,
      padding: 10,
      fontSize: 16,
      color: isLight ? "#222" : "#fff",
    },
    tabsRow: {
      flexDirection: "row",
      justifyContent: "center",
      marginBottom: 10,
    },
    tabText: {
      fontSize: 18,
      marginHorizontal: 10,
      color: "#092f75ff",
      opacity: 0.6,
      fontWeight: "bold",
    },
    activeTab: {
      opacity: 1,
      textDecorationLine: "underline",
    },
    feedScroll: {
      flex: 1,
      paddingHorizontal: 20,
    },
    postCard: {
      backgroundColor: isLight ? "#fff" : "#1f1f1f",
      borderRadius: 16,
      padding: 16,
      marginBottom: 16,
      shadowColor: "#000",
      shadowOpacity: 0.1,
      shadowRadius: 5,
      elevation: 3,
    },
    postHeader: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 10,
    },
    userImg: {
      width: 45,
      height: 45,
      borderRadius: 25,
      marginRight: 10,
    },
    userPlaceholder: {
      width: 45,
      height: 45,
      borderRadius: 25,
      backgroundColor: "#092f75ff",
      justifyContent: "center",
      alignItems: "center",
      marginRight: 10,
    },
    initialText: {
      color: "#fff",
      fontWeight: "bold",
      fontSize: 18,
    },
    lostText: {
      color: "#e63946",
      fontWeight: "bold",
      fontSize: 16,
    },
    foundText: {
      color: "#06d6a0",
      fontWeight: "bold",
      fontSize: 16,
    },
    timeText: {
      color: "#888",
      fontSize: 14,
    },
    itemText: {
      fontSize: 18,
      fontWeight: "bold",
      color: isLight ? "#000" : "#fff",
      marginTop: 5,
    },
    descText: {
      color: isLight ? "#444" : "#ddd",
      marginTop: 4,
    },
    placeText: {
      color: isLight ? "#333" : "#ccc",
      marginTop: 4,
    },
    timeSmall: {
      color: "#888",
      fontSize: 13,
      marginTop: 2,
    },
    chatButton: {
      marginTop: 10,
      backgroundColor: "#092f75ff",
      borderRadius: 8,
      paddingVertical: 8,
      alignItems: "center",
    },
    chatButtonText: {
      color: "#fff",
      fontWeight: "bold",
      fontSize: 16,
    },
    profileModal: {
      position: "absolute",
      top: "35%",
      left: 20,
      right: 20,
      backgroundColor: isLight ? "#fff" : "#1f1f1f",
      borderRadius: 16,
      padding: 20,
      alignItems: "center",
      shadowColor: "#000",
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 10,
    },
    modalAvatar: {
      width: 90,
      height: 90,
      borderRadius: 45,
      marginBottom: 10,
    },
    modalName: {
      fontSize: 20,
      fontWeight: "bold",
      color: isLight ? "#000" : "#fff",
      marginBottom: 10,
    },
    modalChatBtn: {
      backgroundColor: "#092f75ff",
      paddingVertical: 8,
      borderRadius: 8,
      width: 120,
      alignItems: "center",
      marginBottom: 10,
    },
    modalChatText: {
      color: "#fff",
      fontWeight: "bold",
      fontSize: 16,
    },
    closeText: {
      color: "#092f75ff",
      fontWeight: "bold",
      fontSize: 16,
    },
  });
}

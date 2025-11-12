import { faBell, faCommentDots, faHome, faPlusSquare, faUser } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { useRouter } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

const NAV_ITEMS = [
  { label: "Home", icon: faHome, route: "/nav/feed" },
  { label: "Report", icon: faPlusSquare, route: "/nav/report" },
  { label: "Notifications", icon: faBell, route: "/nav/notifications" },
  { label: "Chats", icon: faCommentDots, route: "/nav/chatsList" },
  { label: "Profile", icon: faUser, route: "/nav/profile" },
];

export default function NavigationBar() {
  const router = useRouter();
  return (
    <View style={styles.container}>
      {NAV_ITEMS.map(item => (
  <TouchableOpacity key={item.label} style={styles.navItem} onPress={() => router.push(item.route as any)}>
          <FontAwesomeIcon icon={item.icon as any} size={24} color="#222" />
          <Text style={styles.label}>{item.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: "#eee",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderColor: "#ccc",
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 100,
  },
  navItem: {
    alignItems: "center",
    flex: 1,
  },
  label: {
    fontSize: 12,
    color: "#222",
    marginTop: 2,
  },
});

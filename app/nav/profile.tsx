import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import PostOptionsModal from "../components/PostOptionsModal";
import { useUser } from "../user/userContext";
import { accounts, logout, setCurrentUser } from "../user/userStore";
import { deletePost, getPostsByOwner, subscribePosts, updatePost } from "../utils/posts";

export default function Profile() {
  const router = useRouter();
  const { user: ctxUser, setUser: setCtxUser, loading } = useUser();

  const [localUser, setLocalUser] = useState(ctxUser || null);
  const [editing, setEditing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: ctxUser?.name || "",
    username: ctxUser?.username || "",
    studentId: ctxUser?.studentId || "",
    course: (ctxUser as any)?.course || "",
    password: ctxUser?.password || "",
  });
  const [success, setSuccess] = useState("");

  // posts state and editing helpers
  const [userPosts, setUserPosts] = useState<any[]>([]);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [postForm, setPostForm] = useState({ item: "", description: "", location: "" });
  const [optionsPost, setOptionsPost] = useState<any | null>(null);

  useEffect(() => {
    if (!loading && !ctxUser) router.replace("/login");
  }, [ctxUser, loading, router]);

  const primaryUser = localUser || ctxUser || null;
  const studentIdForPosts = primaryUser?.studentId || "";

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const id = primaryUser?.studentId;
        if (!id) return;
        const uri = await AsyncStorage.getItem(`avatar_${id}`);
        if (uri && mounted) setAvatar(uri);
      } catch (e) {
        console.warn("Failed to load avatar", e);
      }
    })();

    // subscribe to posts and load initial posts for this user
    const unsub = subscribePosts(() => {
      if (!mounted) return;
      setUserPosts(getPostsByOwner(primaryUser?.studentId || ""));
    });
    // initial load
    setUserPosts(getPostsByOwner(primaryUser?.studentId || ""));

    return () => {
      mounted = false;
      unsub();
    };
  }, [primaryUser?.studentId]);

  if (loading)
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#154988" />
        <Text style={{ marginTop: 12 }}>Loading profile...</Text>
      </View>
    );

  if (!primaryUser) return null;

  // Post action handlers
  const onPostPress = (post: any) => {
    // open the visible options modal
    setOptionsPost(post);
  };

  const togglePostType = async (post: any) => {
    try {
      await updatePost(post.id, { type: post.type === 'lost' ? 'found' : 'lost' });
      setUserPosts(getPostsByOwner(primaryUser?.studentId || ""));
    } catch (e) {
      console.warn('Failed to toggle post type', e);
    }
  };

  const startEditPost = (post: any) => {
    setEditingPostId(post.id);
    setPostForm({ item: post.item || '', description: post.description || '', location: post.location || '' });
  };

  const savePostEdits = async (id: string) => {
    try {
      await updatePost(id, { item: postForm.item, description: postForm.description, location: postForm.location });
      setEditingPostId(null);
      setUserPosts(getPostsByOwner(primaryUser?.studentId || ""));
    } catch (e) {
      console.warn('Failed to save post edits', e);
      Alert.alert('Error', 'Could not save post edits.');
    }
  };

  const confirmDelete = (id: string) => {
    Alert.alert('Delete post', 'Are you sure you want to delete this post?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try {
          await deletePost(id);
          setUserPosts(getPostsByOwner(primaryUser?.studentId || ""));
        } catch (e) {
          console.warn('Failed to delete post', e);
        }
      } },
    ]);
  };

  const pickImageFromGallery = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission required", "Permission to access the photo library is required.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      // compatibility: older expo versions use `cancelled`
      // newer versions use `canceled`. Check both.
      const cancelled = (result as any).cancelled ?? (result as any).canceled;
      const uri = (result as any).uri;

      if (!cancelled && uri) {
        setUploading(true);
        await AsyncStorage.setItem(`avatar_${primaryUser.studentId}`, uri);
        setAvatar(uri);
        setUploading(false);
      }
    } catch (e) {
      console.warn("Image pick failed", e);
      Alert.alert("Error", "Could not pick the image.");
    }
  };

  const handleSave = async () => {
    setSuccess("");
    const oldId = primaryUser.studentId;
    const newId = form.studentId?.trim?.() || "";

    if (newId !== oldId && accounts.find((a) => a.studentId === newId)) {
      Alert.alert("Student ID taken", "Another account already uses that Student ID.");
      return;
    }

    const idx = accounts.findIndex((acc) => acc.studentId === oldId);
    if (idx === -1) {
      Alert.alert("Error", "Current user not found.");
      return;
    }

    const updated = {
      name: form.name,
      username: form.username,
      course: form.course,
      studentId: newId,
      password: form.password,
    };

    try {
      if (oldId !== newId) {
        const oldKey = `avatar_${oldId}`;
        const newKey = `avatar_${newId}`;
        const existing = await AsyncStorage.getItem(oldKey);
        if (existing) {
          await AsyncStorage.setItem(newKey, existing);
          await AsyncStorage.removeItem(oldKey);
          setAvatar(existing);
        }
      }
    } catch (e) {
      console.warn("Failed to migrate avatar key", e);
    }

    accounts[idx] = updated as any;
    try {
      await setCurrentUser(updated as any);
      setCtxUser(updated as any);
      setLocalUser(updated as any);
      setSuccess("Profile updated!");
      setEditing(false);
    } catch (e) {
      console.warn("Failed to persist user", e);
      Alert.alert("Error", "Could not save profile.");
    }
  };

  const handleLogout = async () => {
    await logout();
    await setCurrentUser(null);
    router.replace("/login");
  };

  const initials = primaryUser.name
    ? primaryUser.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
    : "?";

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TouchableOpacity style={styles.avatarContainer} onPress={pickImageFromGallery}>
        {avatar ? <Image source={{ uri: avatar }} style={styles.avatarImg} /> : <Text style={styles.avatarText}>{initials}</Text>}
        <View style={styles.cameraIcon}>
          <Ionicons name="camera" size={18} color="#fff" />
        </View>
        {uploading && (
          <View style={styles.uploadingOverlay}>
            <ActivityIndicator size="small" color="#fff" />
          </View>
        )}
      </TouchableOpacity>

      <Text style={styles.name}>{primaryUser.name}</Text>
      <Text style={styles.username}>@{primaryUser.username}</Text>

      <View style={styles.infoBox}>
        {editing ? (
          <>
            <Text style={styles.fieldLabel}>Student ID</Text>
            <TextInput style={styles.input} value={form.studentId} onChangeText={(t) => setForm({ ...form, studentId: t })} />

            <Text style={styles.fieldLabel}>Full name</Text>
            <TextInput style={styles.input} value={form.name} onChangeText={(t) => setForm({ ...form, name: t })} />

            <Text style={styles.fieldLabel}>Username</Text>
            <TextInput style={styles.input} value={form.username} onChangeText={(t) => setForm({ ...form, username: t })} autoCapitalize="none" />

            <Text style={styles.fieldLabel}>Course</Text>
            <TextInput style={styles.input} value={form.course} onChangeText={(t) => setForm({ ...form, course: t })} />

            <Text style={styles.fieldLabel}>Password</Text>
            <TextInput style={styles.input} value={form.password} onChangeText={(t) => setForm({ ...form, password: t })} secureTextEntry />

            <View style={styles.rowButtons}>
              <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.saveText}>Save</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setEditing(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <>
            <Text style={styles.fieldLabel}>Student ID</Text>
            <Text style={styles.value}>{primaryUser.studentId}</Text>

            <Text style={styles.fieldLabel}>Name</Text>
            <Text style={styles.value}>{primaryUser.name}</Text>

            <Text style={styles.fieldLabel}>Username</Text>
            <Text style={styles.value}>{primaryUser.username}</Text>

            <Text style={styles.fieldLabel}>Course</Text>
            <Text style={styles.value}>{(primaryUser as any).course || "-"}</Text>

            <Text style={styles.fieldLabel}>Password</Text>
            <Text style={styles.value}>{primaryUser.password}</Text>

            <TouchableOpacity style={styles.editButton} onPress={() => setEditing(true)}>
              <Text style={styles.editText}>Edit Profile</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {success ? <Text style={styles.successMsg}>{success}</Text> : null}

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      <Text style={[styles.sectionTitle, { marginTop: 24 }]}>My Posts</Text>
      <TouchableOpacity style={styles.refreshBtn} onPress={() => setUserPosts(getPostsByOwner(primaryUser?.studentId || ""))}>
        <Text style={styles.refreshText}>Refresh posts</Text>
      </TouchableOpacity>
      <View style={{ width: "100%", alignItems: "center" }}>
        {userPosts.length === 0 ? (
          <Text style={{ color: "#777", marginTop: 10 }}>No posts yet.</Text>
        ) : (
          userPosts.map((post) => (
            <View key={post.id} style={styles.postBox}>
            
              <View style={{ marginTop: 6 }}>
              {editingPostId === post.id ? (
                <>
                  <Text style={styles.fieldLabel}>Item</Text>
                  <TextInput style={styles.input} value={postForm.item} onChangeText={(t) => setPostForm((f) => ({ ...f, item: t }))} />

                  <Text style={styles.fieldLabel}>Description</Text>
                  <TextInput style={[styles.input, { marginTop: 8 }]} value={postForm.description} onChangeText={(t) => setPostForm((f) => ({ ...f, description: t }))} />

                  <Text style={styles.fieldLabel}>Location</Text>
                  <TextInput style={[styles.input, { marginTop: 8 }]} value={postForm.location} onChangeText={(t) => setPostForm((f) => ({ ...f, location: t }))} />
                  <View style={styles.rowButtons}>
                    <TouchableOpacity style={styles.saveButton} onPress={() => savePostEdits(post.id)}>
                      <Text style={styles.saveText}>Save</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.cancelButton} onPress={() => setEditingPostId(null)}>
                      <Text style={styles.cancelText}>Cancel</Text>
                    </TouchableOpacity>
                  </View>
                </>
              ) : (
                <>
                  <Text style={styles.postTitle}>{post.item} ({post.type})</Text>
                  <Text style={styles.postDesc}>{post.description}</Text>
                </>
              )}
              </View>
              <TouchableOpacity
                style={styles.optionsFullBtn}
                onPress={() => onPostPress(post)}
                accessibilityLabel="Post options"
                accessibilityRole="button"
              >
                <Text style={styles.optionsText}>Options</Text>
              </TouchableOpacity>
           </View>
          ))
        )}
      </View>

      <PostOptionsModal
        visible={!!optionsPost}
        onClose={() => setOptionsPost(null)}
        post={optionsPost}
        onToggleType={(p) => { togglePostType(p); setOptionsPost(null); }}
        onEdit={(p) => { startEditPost(p); setOptionsPost(null); }}
        onDelete={(p) => { confirmDelete(p.id); setOptionsPost(null); }}
      />

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    padding: 20,
    paddingBottom: 80,
    backgroundColor: "#f6f7fb",
  },
  avatarContainer: {
    width: 110,
    height: 110,
    borderRadius: 110,
    backgroundColor: "#cfe1ff",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },
  avatarImg: {
    width: 110,
    height: 110,
    borderRadius: 110,
  },
  avatarText: {
    fontSize: 32,
    color: "#154988",
    fontWeight: "700",
  },
  cameraIcon: {
    position: "absolute",
    right: -6,
    bottom: -6,
    backgroundColor: "#154988",
    borderRadius: 18,
    padding: 6,
  },
  uploadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 110,
  },
  name: {
    fontSize: 20,
    fontWeight: "700",
    marginTop: 12,
  },
  username: {
    color: "#666",
    marginBottom: 12,
  },
  infoBox: {
    width: "100%",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginTop: 12,
  },
  fieldLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 8,
  },
  input: {
    backgroundColor: "#f2f4f8",
    padding: 10,
    borderRadius: 8,
    marginTop: 6,
  },
  value: {
    fontSize: 16,
    color: "#111",
    marginTop: 6,
  },
  editButton: {
    marginTop: 16,
    backgroundColor: "#154988",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  editText: { color: "#fff", fontWeight: "700" },
  rowButtons: { flexDirection: "row", justifyContent: "space-between", marginTop: 12 },
  saveButton: { backgroundColor: "#28a745", padding: 10, borderRadius: 8, flex: 1, marginRight: 6, alignItems: "center" },
  cancelButton: { backgroundColor: "#6c757d", padding: 10, borderRadius: 8, flex: 1, marginLeft: 6, alignItems: "center" },
  saveText: { color: "#fff", fontWeight: "700" },
  cancelText: { color: "#fff", fontWeight: "700" },
  successMsg: { color: "#1b7a1b", marginTop: 8 },
  logoutButton: {
    backgroundColor: "#d9534f",
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 24,
    width: "80%",
    alignItems: "center",
  },
  logoutText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 10,
  },
  postBox: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginTop: 10,
    width: "90%",
    elevation: 2,
  },
  postTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#154988",
    marginBottom: 4,
  },
  postDesc: {
    color: "#444",
  },
  refreshBtn: {
    alignSelf: 'center',
    marginTop: 8,
    backgroundColor: '#eef6ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  refreshText: { color: '#154988', fontWeight: '700' },
  postHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  optionsFullBtn: { marginTop: 10, backgroundColor: '#eef6ff', paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  optionsText: { color: '#154988', fontWeight: '700' },
});

import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import Header from "../components/Header";
import PostOptionsModal from "../components/PostOptionsModal";
import { useTheme } from "../_layout";
import { useUser } from "../user/userContext";
import { accounts, logout, setCurrentUser } from "../user/userStore";
import { deletePost, getPostsByOwner, subscribePosts, updatePost } from "../utils/posts";
import { BORDER_RADIUS, COLORS, FONT_SIZES, SHADOWS, SPACING } from "../utils/theme";

// Profile screen: guarded by auth; lets the user view/update their info,
// manage their avatar, and see/edit all of their own posts ("My Activity").
export default function Profile() {
  const router = useRouter();
  const { user: ctxUser, setUser: setCtxUser, loading } = useUser();
  const { theme } = useTheme();
  const isDark = theme === "dark";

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

  // Simple route-guard: once we've finished loading and there is no user,
  // send the visitor back to the Login screen.
  useEffect(() => {
    if (!loading && !ctxUser) router.replace("/login");
  }, [ctxUser, loading, router]);

  const primaryUser = localUser || ctxUser || null;

  // Load avatar + subscribe to the user's posts whenever the active studentId changes.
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

    const unsub = subscribePosts(() => {
      if (!mounted) return;
      setUserPosts(getPostsByOwner(primaryUser?.studentId || ""));
    });
    
    setUserPosts(getPostsByOwner(primaryUser?.studentId || ""));

    return () => {
      mounted = false;
      unsub();
    };
  }, [primaryUser?.studentId]);

  if (loading)
    return (
      <View
        style={[
          styles.loadingContainer,
          { backgroundColor: isDark ? COLORS.backgroundDark : COLORS.background },
        ]}
      >
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text
          style={[
            styles.loadingText,
            { color: isDark ? COLORS.textDark : COLORS.textSecondary },
          ]}
        >
          Loading profile...
        </Text>
      </View>
    );

  if (!primaryUser) return null;

  // Post action handlers
  const onPostPress = (post: any) => {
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
    ? primaryUser.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: isDark ? COLORS.backgroundDark : COLORS.background,
      }}
    >
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <Header title="Profile" />
      <ScrollView contentContainerStyle={styles.container}>
        
        {/* Avatar Section */}
        <View style={styles.headerSection}>
          <TouchableOpacity style={styles.avatarContainer} onPress={pickImageFromGallery} activeOpacity={0.8}>
            {avatar ? (
              <Image source={{ uri: avatar }} style={styles.avatarImg} />
            ) : (
              <View
                style={[
                  styles.avatarPlaceholder,
                  { backgroundColor: isDark ? COLORS.surfaceDark : COLORS.primaryLight },
                ]}
              >
                <Text
                  style={[
                    styles.avatarText,
                    { color: isDark ? COLORS.textLight : COLORS.primary },
                  ]}
                >
                  {initials}
                </Text>
              </View>
            )}
            <View style={styles.cameraIcon}>
              <Ionicons name="camera" size={16} color="#fff" />
            </View>
            {uploading && (
              <View style={styles.uploadingOverlay}>
                <ActivityIndicator size="small" color="#fff" />
              </View>
            )}
          </TouchableOpacity>
          
          <Text
            style={[
              styles.name,
              { color: isDark ? COLORS.textLight : COLORS.textPrimary },
            ]}
          >
            {primaryUser.name}
          </Text>
          <Text
            style={[
              styles.username,
              { color: isDark ? COLORS.textMuted : COLORS.textSecondary },
            ]}
          >
            @{primaryUser.username}
          </Text>
        </View>

        {/* Profile Info / Edit Form */}
        <View
          style={[
            styles.card,
            { backgroundColor: isDark ? COLORS.surfaceDark : COLORS.surface },
          ]}
        >
          {editing ? (
            <View>
              <View style={styles.inputGroup}>
                <Text
                  style={[
                    styles.label,
                    { color: isDark ? COLORS.textMuted : COLORS.textSecondary },
                  ]}
                >
                  Student ID
                </Text>
                <TextInput 
                  style={[
                    styles.input,
                    {
                      backgroundColor: isDark ? COLORS.surfaceDark : COLORS.background,
                      borderColor: isDark ? COLORS.borderDark : COLORS.border,
                      color: isDark ? COLORS.textLight : COLORS.textPrimary,
                    },
                  ]}
                  value={form.studentId} 
                  onChangeText={(t) => setForm({ ...form, studentId: t })}
                  placeholderTextColor={isDark ? COLORS.textDark : COLORS.textSecondary}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text
                  style={[
                    styles.label,
                    { color: isDark ? COLORS.textMuted : COLORS.textSecondary },
                  ]}
                >
                  Full Name
                </Text>
                <TextInput 
                  style={[
                    styles.input,
                    {
                      backgroundColor: isDark ? COLORS.surfaceDark : COLORS.background,
                      borderColor: isDark ? COLORS.borderDark : COLORS.border,
                      color: isDark ? COLORS.textLight : COLORS.textPrimary,
                    },
                  ]}
                  value={form.name} 
                  onChangeText={(t) => setForm({ ...form, name: t })}
                  placeholderTextColor={isDark ? COLORS.textDark : COLORS.textSecondary}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text
                  style={[
                    styles.label,
                    { color: isDark ? COLORS.textMuted : COLORS.textSecondary },
                  ]}
                >
                  Username
                </Text>
                <TextInput 
                  style={[
                    styles.input,
                    {
                      backgroundColor: isDark ? COLORS.surfaceDark : COLORS.background,
                      borderColor: isDark ? COLORS.borderDark : COLORS.border,
                      color: isDark ? COLORS.textLight : COLORS.textPrimary,
                    },
                  ]}
                  value={form.username} 
                  onChangeText={(t) => setForm({ ...form, username: t })} 
                  autoCapitalize="none"
                  placeholderTextColor={isDark ? COLORS.textDark : COLORS.textSecondary}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text
                  style={[
                    styles.label,
                    { color: isDark ? COLORS.textMuted : COLORS.textSecondary },
                  ]}
                >
                  Course
                </Text>
                <TextInput 
                  style={[
                    styles.input,
                    {
                      backgroundColor: isDark ? COLORS.surfaceDark : COLORS.background,
                      borderColor: isDark ? COLORS.borderDark : COLORS.border,
                      color: isDark ? COLORS.textLight : COLORS.textPrimary,
                    },
                  ]}
                  value={form.course} 
                  onChangeText={(t) => setForm({ ...form, course: t })}
                  placeholderTextColor={isDark ? COLORS.textDark : COLORS.textSecondary}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text
                  style={[
                    styles.label,
                    { color: isDark ? COLORS.textMuted : COLORS.textSecondary },
                  ]}
                >
                  Password
                </Text>
                <TextInput 
                  style={[
                    styles.input,
                    {
                      backgroundColor: isDark ? COLORS.surfaceDark : COLORS.background,
                      borderColor: isDark ? COLORS.borderDark : COLORS.border,
                      color: isDark ? COLORS.textLight : COLORS.textPrimary,
                    },
                  ]}
                  value={form.password} 
                  onChangeText={(t) => setForm({ ...form, password: t })} 
                  secureTextEntry
                  placeholderTextColor={isDark ? COLORS.textDark : COLORS.textSecondary}
                />
              </View>

              <View style={styles.actionButtons}>
                <TouchableOpacity
                  style={[
                    styles.button,
                    styles.saveButton,
                    { backgroundColor: COLORS.primary },
                  ]}
                  onPress={handleSave}
                >
                  <Text style={[styles.buttonText, { color: COLORS.textLight }]}>
                    Save Changes
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.button,
                    styles.cancelButton,
                    { backgroundColor: isDark ? COLORS.borderDark : COLORS.textSecondary },
                  ]}
                  onPress={() => setEditing(false)}
                >
                  <Text style={[styles.buttonText, { color: COLORS.textLight }]}>
                    Cancel
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View>
              <View style={styles.infoRow}>
                <View style={styles.infoIcon}>
                  <Ionicons name="card-outline" size={20} color={COLORS.primary} />
                </View>
                <View>
                  <Text
                    style={[
                      styles.infoLabel,
                      { color: isDark ? COLORS.textMuted : COLORS.textSecondary },
                    ]}
                  >
                    Student ID
                  </Text>
                  <Text
                    style={[
                      styles.infoValue,
                      { color: isDark ? COLORS.textLight : COLORS.textPrimary },
                    ]}
                  >
                    {primaryUser.studentId}
                  </Text>
                </View>
              </View>

              <View
                style={[
                  styles.divider,
                  { backgroundColor: isDark ? COLORS.borderDark : COLORS.border },
                ]}
              />

              <View style={styles.infoRow}>
                <View style={styles.infoIcon}>
                  <Ionicons name="school-outline" size={20} color={COLORS.primary} />
                </View>
                <View>
                  <Text
                    style={[
                      styles.infoLabel,
                      { color: isDark ? COLORS.textMuted : COLORS.textSecondary },
                    ]}
                  >
                    Course
                  </Text>
                  <Text
                    style={[
                      styles.infoValue,
                      { color: isDark ? COLORS.textLight : COLORS.textPrimary },
                    ]}
                  >
                    {(primaryUser as any).course || "Not set"}
                  </Text>
                </View>
              </View>

              <View
                style={[
                  styles.divider,
                  { backgroundColor: isDark ? COLORS.borderDark : COLORS.border },
                ]}
              />

              <View style={styles.infoRow}>
                <View style={styles.infoIcon}>
                  <Ionicons name="lock-closed-outline" size={20} color={COLORS.primary} />
                </View>
                <View>
                  <Text
                    style={[
                      styles.infoLabel,
                      { color: isDark ? COLORS.textMuted : COLORS.textSecondary },
                    ]}
                  >
                    Password
                  </Text>
                  <Text
                    style={[
                      styles.infoValue,
                      { color: isDark ? COLORS.textLight : COLORS.textPrimary },
                    ]}
                  >
                    ••••••••
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.editProfileBtn}
                onPress={() => setEditing(true)}
              >
                <Text
                  style={[
                    styles.editProfileText,
                    { color: COLORS.primary },
                  ]}
                >
                  Edit Profile
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {success ? (
          <View
            style={[
              styles.successBanner,
              {
                backgroundColor: isDark ? "#173320" : "#e6f4ea",
                borderColor: isDark ? "#3a5e3f" : "#b7dfb9",
              },
            ]}
          >
            <Ionicons name="checkmark-circle" size={20} color="#1b7a1b" />
            <Text
              style={[
                styles.successText,
                { color: isDark ? COLORS.textDark : "#1b7a1b" },
              ]}
            >
              {success}
            </Text>
          </View>
        ) : null}

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          activeOpacity={0.85}
        >
          <Ionicons name="log-out-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>

        {/* User Posts Section */}
          <View style={styles.postsSection}>
          <View style={styles.sectionHeader}>
            <Text
              style={[
                styles.sectionTitle,
                { color: isDark ? COLORS.textLight : COLORS.textPrimary },
              ]}
            >
              My Activity
            </Text>
            <TouchableOpacity onPress={() => setUserPosts(getPostsByOwner(primaryUser?.studentId || ""))}>
              <Ionicons name="refresh" size={20} color={COLORS.primary} />
            </TouchableOpacity>
          </View>

          {userPosts.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons
                name="documents-outline"
                size={48}
                color={isDark ? COLORS.textDark : COLORS.textSecondary}
              />
              <Text
                style={[
                  styles.emptyStateText,
                  { color: isDark ? COLORS.textDark : COLORS.textSecondary },
                ]}
              >
                You haven't posted anything yet.
              </Text>
            </View>
          ) : (
            userPosts.map((post) => (
              <View
                key={post.id}
                style={[
                  styles.postCard,
                  { backgroundColor: isDark ? COLORS.surfaceDark : COLORS.surface },
                ]}
              >
                {editingPostId === post.id ? (
                  <View style={styles.editPostForm}>
                    <Text
                      style={[
                        styles.label,
                        { color: isDark ? COLORS.textMuted : COLORS.textSecondary },
                      ]}
                    >
                      Item Name
                    </Text>
                    <TextInput 
                      style={[
                        styles.input,
                        {
                          backgroundColor: isDark ? COLORS.surfaceDark : COLORS.background,
                          borderColor: isDark ? COLORS.borderDark : COLORS.border,
                          color: isDark ? COLORS.textLight : COLORS.textPrimary,
                        },
                      ]}
                      value={postForm.item} 
                      onChangeText={(t) => setPostForm((f) => ({ ...f, item: t }))} 
                    />
                    
                    <Text
                      style={[
                        styles.label,
                        { color: isDark ? COLORS.textMuted : COLORS.textSecondary },
                      ]}
                    >
                      Description
                    </Text>
                    <TextInput 
                      style={[
                        styles.input,
                        {
                          height: 80,
                          backgroundColor: isDark ? COLORS.surfaceDark : COLORS.background,
                          borderColor: isDark ? COLORS.borderDark : COLORS.border,
                          color: isDark ? COLORS.textLight : COLORS.textPrimary,
                        },
                      ]} 
                      multiline
                      value={postForm.description} 
                      onChangeText={(t) => setPostForm((f) => ({ ...f, description: t }))} 
                    />
                    
                    <Text
                      style={[
                        styles.label,
                        { color: isDark ? COLORS.textMuted : COLORS.textSecondary },
                      ]}
                    >
                      Location
                    </Text>
                    <TextInput 
                      style={[
                        styles.input,
                        {
                          backgroundColor: isDark ? COLORS.surfaceDark : COLORS.background,
                          borderColor: isDark ? COLORS.borderDark : COLORS.border,
                          color: isDark ? COLORS.textLight : COLORS.textPrimary,
                        },
                      ]} 
                      value={postForm.location} 
                      onChangeText={(t) => setPostForm((f) => ({ ...f, location: t }))} 
                    />

                    <View style={styles.actionButtons}>
                      <TouchableOpacity
                        style={[
                          styles.button,
                          styles.saveButton,
                          { backgroundColor: COLORS.primary },
                        ]}
                        onPress={() => savePostEdits(post.id)}
                      >
                        <Text style={[styles.buttonText, { color: COLORS.textLight }]}>
                          Update Post
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[
                          styles.button,
                          styles.cancelButton,
                          {
                            backgroundColor: isDark
                              ? COLORS.borderDark
                              : COLORS.textSecondary,
                          },
                        ]}
                        onPress={() => setEditingPostId(null)}
                      >
                        <Text style={[styles.buttonText, { color: COLORS.textLight }]}>
                          Cancel
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : (
                  <View>
                    <View style={styles.postHeader}>
                      <View style={[styles.badge, post.type === 'lost' ? styles.badgeLost : styles.badgeFound]}>
                        <Text style={[styles.badgeText, post.type === 'lost' ? styles.textLost : styles.textFound]}>
                          {post.type.toUpperCase()}
                        </Text>
                      </View>
                      <Text
                        style={[
                          styles.postDate,
                          { color: isDark ? COLORS.textDark : COLORS.textSecondary },
                        ]}
                      >
                        {new Date(post.timestamp).toLocaleDateString()}
                      </Text>
                    </View>
                    
                    <Text
                      style={[
                        styles.postItem,
                        { color: isDark ? COLORS.textLight : COLORS.textPrimary },
                      ]}
                    >
                      {post.item}
                    </Text>
                    <Text
                      style={[
                        styles.postLocation,
                        { color: isDark ? COLORS.textDark : COLORS.textSecondary },
                      ]}
                    >
                      <Ionicons
                        name="location-outline"
                        size={14}
                        color={isDark ? COLORS.textDark : COLORS.textSecondary}
                      />{" "}
                      {post.location || "No location"}
                    </Text>
                    
                    <View style={styles.postActions}>
                       <TouchableOpacity 
                         style={styles.actionBtn}
                         onPress={() => onPostPress(post)}
                       >
                         <Ionicons
                           name="ellipsis-horizontal"
                           size={20}
                           color={isDark ? COLORS.textDark : COLORS.textSecondary}
                         />
                       </TouchableOpacity>
                    </View>
                  </View>
                )}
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: SPACING.md,
    paddingBottom: 100,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: SPACING.md,
    fontSize: FONT_SIZES.md,
  },
  headerSection: {
    alignItems: "center",
    marginBottom: SPACING.xl,
  },
  avatarContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: SPACING.md,
    position: "relative",
    ...SHADOWS.md,
  },
  avatarImg: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: "#fff",
  },
  avatarPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 4,
    borderColor: "#fff",
  },
  avatarText: {
    fontSize: 36,
    fontWeight: "bold",
    color: COLORS.primary,
  },
  cameraIcon: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: COLORS.primary,
    padding: 8,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: "#fff",
  },
  uploadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
    borderRadius: 60,
    justifyContent: "center",
    alignItems: "center",
  },
  name: {
    fontSize: FONT_SIZES.xl,
    fontWeight: "bold",
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  username: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    ...SHADOWS.sm,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: SPACING.sm,
  },
  infoIcon: {
    width: 40,
    alignItems: "center",
    marginRight: SPACING.sm,
  },
  infoLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginBottom: 2,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  infoValue: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textPrimary,
    fontWeight: "500",
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.md,
    marginLeft: 48,
  },
  editProfileBtn: {
    marginTop: SPACING.lg,
    paddingVertical: SPACING.sm,
    alignItems: "center",
  },
  editProfileText: {
    color: COLORS.primary,
    fontWeight: "600",
    fontSize: FONT_SIZES.md,
  },
  inputGroup: {
    marginBottom: SPACING.md,
  },
  label: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
    fontWeight: "500",
  },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.textPrimary,
  },
  actionButtons: {
    flexDirection: "row",
    gap: SPACING.md,
    marginTop: SPACING.md,
  },
  button: {
    flex: 1,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    alignItems: "center",
  },
  saveButton: {
    backgroundColor: COLORS.primary,
  },
  cancelButton: {
    backgroundColor: COLORS.textSecondary,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: FONT_SIZES.md,
  },
  successBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#e6f4ea",
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: "#b7dfb9",
  },
  successText: {
    color: "#1b7a1b",
    marginLeft: SPACING.sm,
    fontWeight: "500",
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.error,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.xl,
    ...SHADOWS.sm,
  },
  logoutText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: FONT_SIZES.md,
  },
  postsSection: {
    marginTop: SPACING.sm,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: "bold",
    color: COLORS.textPrimary,
  },
  emptyState: {
    alignItems: "center",
    padding: SPACING.xl,
    opacity: 0.7,
  },
  emptyStateText: {
    marginTop: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  postCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.sm,
  },
  postHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.sm,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  badgeLost: {
    backgroundColor: "#ffebee",
  },
  badgeFound: {
    backgroundColor: "#e8f5e9",
  },
  badgeText: {
    fontSize: 10,
    fontWeight: "bold",
  },
  textLost: {
    color: "#d32f2f",
  },
  textFound: {
    color: "#388e3c",
  },
  postDate: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  postItem: {
    fontSize: FONT_SIZES.md,
    fontWeight: "600",
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  postLocation: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  postActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.sm,
  },
  actionBtn: {
    padding: 4,
  },
  editPostForm: {
    gap: SPACING.sm,
  },
});

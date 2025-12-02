import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    KeyboardAvoidingView,
    Platform,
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
import { useUser } from "../user/userContext";
import { addPost } from "../utils/posts";
import { BORDER_RADIUS, COLORS, FONT_SIZES, SHADOWS, SPACING } from "../utils/theme";

type ReportType = "LOST" | "FOUND" | null;

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/bmp'];
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

// Report screen: lets an authenticated user create a LOST or FOUND post.
// This screen is "guarded" at submit-time by checking the global user from UserContext.
export default function Report() {
  const [tab, setTab] = useState<ReportType>(null);
  const [form, setForm] = useState({ item: "", details: "", place: "", time: "" });
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  // Pull the logged-in user from context so we can attach their studentId to new posts.
  const { user } = useUser();
  const { theme } = useTheme();
  const isLight = theme === "light";

  // Validate the form and, if the user is logged in, create a new post in the shared posts store.
  const handlePost = async () => {
    if (!tab) return;
    if (!user) {
      Alert.alert("Not signed in", "Please sign in to post a report.");
      router.replace("/login");
      return;
    }
    if (!form.item.trim()) {
      Alert.alert("Missing Information", "Please enter the item name.");
      return;
    }

    setIsLoading(true);
    const payload = {
      item: form.item.trim(),
      description: form.details.trim(),
      location: form.place.trim(),
      type: tab.toLowerCase() as "lost" | "found",
      ownerId: user.studentId,
      imageUri: imageUri || undefined,
    };

    try {
      await addPost(payload);
      setTab(null);
      setForm({ item: "", details: "", place: "", time: "" });
      setImageUri(null);
      router.replace("/nav/feed");
    } catch (e) {
      console.warn("Failed to add post", e);
      Alert.alert("Error", "Could not post report.");
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setTab(null);
    setForm({ item: "", details: "", place: "", time: "" });
    setImageUri(null);
  };

  const validateImageType = (asset: any): boolean => {
    // Check file extension
    const fileName = asset.fileName || asset.uri;
    const extension = fileName.toLowerCase().match(/\.(jpg|jpeg|png|gif|webp|bmp)$/i);
    
    if (!extension) {
      Alert.alert(
        "Invalid File Type",
        "Please select a valid image file (JPG, JPEG, PNG, GIF, WEBP, or BMP)."
      );
      return false;
    }
    
    // Additional check for file type if available
    if (asset.type && !asset.type.startsWith('image/')) {
      Alert.alert(
        "Invalid File Type",
        "Please select an image file only."
      );
      return false;
    }
    
    // Check file size (if available)
    if (asset.fileSize && asset.fileSize > MAX_FILE_SIZE) {
      Alert.alert(
        "File Too Large",
        `Image size must be less than ${MAX_FILE_SIZE / (1024 * 1024)}MB. Please select a smaller image.`
      );
      return false;
    }
    
    return true;
  };

  const pickImageFromGallery = async () => {
    try {
      // On web, permissions are handled by the browser
      if (Platform.OS !== "web") {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== "granted") {
          Alert.alert("Permission Denied", "We need camera roll permissions to upload images.");
          return;
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        const asset = result.assets[0];
        
        // Validate image type
        if (!validateImageType(asset)) {
          return;
        }
        
        setImageUri(asset.uri);
      }
    } catch (error) {
      console.error("Error picking image:", error);
      Alert.alert("Error", "Failed to pick image. Please try again.");
    }
  };

  const pickImageFromCamera = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Denied", "We need camera permissions to take photos.");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        const asset = result.assets[0];
        
        // Validate image type (camera should always return valid images, but check anyway)
        if (!validateImageType(asset)) {
          return;
        }
        
        setImageUri(asset.uri);
      }
    } catch (error) {
      console.error("Error taking photo:", error);
      Alert.alert("Error", "Failed to take photo. Please try again.");
    }
  };

  const showImagePickerOptions = () => {
    // On web, camera API is not supported, so directly open gallery
    if (Platform.OS === "web") {
      pickImageFromGallery();
      return;
    }

    Alert.alert(
      "Add Photo",
      "Choose an option",
      [
        { text: "Take Photo", onPress: pickImageFromCamera },
        { text: "Choose from Gallery", onPress: pickImageFromGallery },
        { text: "Cancel", style: "cancel" },
      ],
      { cancelable: true }
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: isLight ? COLORS.background : COLORS.backgroundDark }]}>
      <StatusBar barStyle={isLight ? "dark-content" : "light-content"} />
      <Header title="Report Item" />

      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.keyboardView}>
        <ScrollView
          contentContainerStyle={[styles.scrollContent, { paddingBottom: 120 }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >

          {!tab ? (
            <View style={styles.typeSelection}>
              <Text style={[styles.sectionTitle, { color: isLight ? COLORS.textPrimary : COLORS.textLight }]}>
                What would you like to report?
              </Text>

              <TouchableOpacity
                style={[styles.typeCard, { backgroundColor: COLORS.lost + "10", borderColor: COLORS.lost }]}
                onPress={() => setTab("LOST")}
                activeOpacity={0.8}
              >
                <View style={[styles.typeIconContainer, { backgroundColor: COLORS.lost + "20" }]}>
                  <Ionicons name="search" size={32} color={COLORS.lost} />
                </View>
                <View style={styles.typeContent}>
                  <Text style={[styles.typeTitle, { color: COLORS.lost }]}>Lost Item</Text>
                  <Text style={[styles.typeDescription, { color: isLight ? COLORS.textSecondary : COLORS.textMuted }]}>
                    Report something you've lost
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={24} color={COLORS.lost} />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.typeCard, { backgroundColor: COLORS.found + "10", borderColor: COLORS.found }]}
                onPress={() => setTab("FOUND")}
                activeOpacity={0.8}
              >
                <View style={[styles.typeIconContainer, { backgroundColor: COLORS.found + "20" }]}>
                  <Ionicons name="checkmark-circle" size={32} color={COLORS.found} />
                </View>
                <View style={styles.typeContent}>
                  <Text style={[styles.typeTitle, { color: COLORS.found }]}>Found Item</Text>
                  <Text style={[styles.typeDescription, { color: isLight ? COLORS.textSecondary : COLORS.textMuted }]}>
                    Help reunite items with owners
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={24} color={COLORS.found} />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.formSection}>
              <View style={styles.typeBadgeContainer}>
                <View style={[styles.typeBadge, { backgroundColor: tab === "LOST" ? COLORS.lost + "15" : COLORS.found + "15" }]}>
                  <Ionicons name={tab === "LOST" ? "search" : "checkmark-circle"} size={16} color={tab === "LOST" ? COLORS.lost : COLORS.found} />
                  <Text style={[styles.typeBadgeText, { color: tab === "LOST" ? COLORS.lost : COLORS.found }]}>{tab} ITEM</Text>
                </View>
                <TouchableOpacity onPress={handleCancel} style={styles.changeTypeBtn}>
                  <Text style={[styles.changeTypeText, { color: COLORS.primary }]}>Change</Text>
                </TouchableOpacity>
              </View>

              <View style={[styles.formCard, { backgroundColor: isLight ? COLORS.surface : COLORS.surfaceDark }, SHADOWS.md]}>
                <View style={styles.inputGroup}>
                  <View style={styles.labelRow}>
                    <Text style={[styles.label, { color: isLight ? COLORS.textSecondary : COLORS.textMuted }]}>Item Name</Text>
                    <Text style={styles.required}>*</Text>
                  </View>
                  <View style={[styles.inputContainer, { borderColor: isLight ? COLORS.border : COLORS.borderDark }]}>
                    <Ionicons name="cube-outline" size={20} color={COLORS.textMuted} style={styles.inputIcon} />
                    <TextInput
                      style={[styles.input, { color: isLight ? COLORS.textPrimary : COLORS.textLight }]}
                      placeholder="e.g., Black Wallet, iPhone 14"
                      placeholderTextColor={COLORS.textMuted}
                      value={form.item}
                      onChangeText={(t) => setForm((f) => ({ ...f, item: t }))}
                    />
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: isLight ? COLORS.textSecondary : COLORS.textMuted }]}>Description</Text>
                  <View style={[styles.inputContainer, styles.multilineContainer, { borderColor: isLight ? COLORS.border : COLORS.borderDark }]}>
                    <TextInput
                      style={[styles.input, styles.multilineInput, { color: isLight ? COLORS.textPrimary : COLORS.textLight }]}
                      placeholder="Describe the item in detail..."
                      placeholderTextColor={COLORS.textMuted}
                      value={form.details}
                      onChangeText={(t) => setForm((f) => ({ ...f, details: t }))}
                      multiline
                      numberOfLines={3}
                    />
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: isLight ? COLORS.textSecondary : COLORS.textMuted }]}>Location</Text>
                  <View style={[styles.inputContainer, { borderColor: isLight ? COLORS.border : COLORS.borderDark }]}>
                    <Ionicons name="location-outline" size={20} color={COLORS.textMuted} style={styles.inputIcon} />
                    <TextInput
                      style={[styles.input, { color: isLight ? COLORS.textPrimary : COLORS.textLight }]}
                      placeholder="Where was it lost/found?"
                      placeholderTextColor={COLORS.textMuted}
                      value={form.place}
                      onChangeText={(t) => setForm((f) => ({ ...f, place: t }))}
                    />
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: isLight ? COLORS.textSecondary : COLORS.textMuted }]}>Time</Text>
                  <View style={[styles.inputContainer, { borderColor: isLight ? COLORS.border : COLORS.borderDark }]}>
                    <Ionicons name="time-outline" size={20} color={COLORS.textMuted} style={styles.inputIcon} />
                    <TextInput
                      style={[styles.input, { color: isLight ? COLORS.textPrimary : COLORS.textLight }]}
                      placeholder="When did this happen?"
                      placeholderTextColor={COLORS.textMuted}
                      value={form.time}
                      onChangeText={(t) => setForm((f) => ({ ...f, time: t }))}
                    />
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: isLight ? COLORS.textSecondary : COLORS.textMuted }]}>Photo</Text>
                  <TouchableOpacity
                    style={[styles.imagePickerButton, { borderColor: isLight ? COLORS.border : COLORS.borderDark }]}
                    onPress={showImagePickerOptions}
                    activeOpacity={0.7}
                  >
                    {imageUri ? (
                      <View style={styles.imagePreviewContainer}>
                        <Image source={{ uri: imageUri }} style={styles.imagePreview} />
                        <TouchableOpacity
                          style={styles.removeImageButton}
                          onPress={() => setImageUri(null)}
                          activeOpacity={0.8}
                        >
                          <Ionicons name="close-circle" size={28} color={COLORS.error} />
                        </TouchableOpacity>
                      </View>
                    ) : (
                      <View style={styles.imagePickerContent}>
                        <View style={[styles.imageIconContainer, { backgroundColor: COLORS.primary + "15" }]}>
                          <Ionicons name="camera" size={32} color={COLORS.primary} />
                        </View>
                        <Text style={[styles.imagePickerText, { color: isLight ? COLORS.textSecondary : COLORS.textMuted }]}>
                          Add a photo of the item
                        </Text>
                        <Text style={[styles.imagePickerSubtext, { color: COLORS.textMuted }]}>
                          {Platform.OS === "web" ? "Click to choose a file" : "Tap to take photo or choose from gallery"}
                        </Text>
                      </View>
                    )}
                  </TouchableOpacity>
                </View>

                <View style={styles.buttonRow}>
                  <TouchableOpacity
                    style={[styles.submitButton, isLoading && styles.buttonDisabled]}
                    onPress={handlePost}
                    activeOpacity={0.85}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <ActivityIndicator color={COLORS.textLight} />
                    ) : (
                      <>
                        <Ionicons name="send" size={20} color={COLORS.textLight} />
                        <Text style={styles.submitButtonText}>Post Report</Text>
                      </>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity style={[styles.cancelButton, { borderColor: COLORS.textMuted }]} onPress={handleCancel} activeOpacity={0.7}>
                    <Text style={[styles.cancelButtonText, { color: isLight ? COLORS.textSecondary : COLORS.textMuted }]}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  keyboardView: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingHorizontal: SPACING.xl, paddingTop: SPACING.xl },
  header: { alignItems: "center", marginBottom: SPACING.xxl },
  headerTitle: { fontSize: FONT_SIZES.title, fontWeight: "800", marginBottom: SPACING.xs },
  headerSubtitle: { fontSize: FONT_SIZES.md },
  typeSelection: { gap: SPACING.lg },
  sectionTitle: { fontSize: FONT_SIZES.xl, fontWeight: "700", marginBottom: SPACING.md, textAlign: "center" },
  typeCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1.5,
    gap: SPACING.md,
  },
  typeIconContainer: {
    width: 56,
    height: 56,
    borderRadius: BORDER_RADIUS.md,
    justifyContent: "center",
    alignItems: "center",
  },
  typeContent: { flex: 1 },
  typeTitle: { fontSize: FONT_SIZES.lg, fontWeight: "700", marginBottom: SPACING.xs },
  typeDescription: { fontSize: FONT_SIZES.sm },
  formSection: { gap: SPACING.lg },
  typeBadgeContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: SPACING.sm,
  },
  typeBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    gap: SPACING.xs,
  },
  typeBadgeText: { fontSize: FONT_SIZES.sm, fontWeight: "700" },
  changeTypeBtn: { padding: SPACING.sm },
  changeTypeText: { fontSize: FONT_SIZES.sm, fontWeight: "600" },
  formCard: { padding: SPACING.xl, borderRadius: BORDER_RADIUS.xl },
  inputGroup: { marginBottom: SPACING.lg },
  labelRow: { flexDirection: "row", alignItems: "center", marginBottom: SPACING.sm, marginLeft: SPACING.xs },
  label: { fontSize: FONT_SIZES.sm, fontWeight: "600" },
  required: { color: COLORS.error, marginLeft: SPACING.xs, fontWeight: "700" },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    height: 52,
  },
  multilineContainer: { height: 100, alignItems: "flex-start", paddingVertical: SPACING.md },
  inputIcon: { marginRight: SPACING.sm },
  input: { flex: 1, fontSize: FONT_SIZES.md, height: "100%" },
  multilineInput: { textAlignVertical: "top" },
  buttonRow: { gap: SPACING.md, marginTop: SPACING.md },
  submitButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.accent,
    paddingVertical: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    gap: SPACING.sm,
    ...SHADOWS.md,
  },
  buttonDisabled: { opacity: 0.7 },
  submitButtonText: { color: COLORS.textPrimary, fontSize: FONT_SIZES.lg, fontWeight: "700" },
  cancelButton: {
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1.5,
    alignItems: "center",
  },
  cancelButtonText: { fontSize: FONT_SIZES.md, fontWeight: "600" },
  imagePickerButton: {
    borderWidth: 1.5,
    borderRadius: BORDER_RADIUS.md,
    borderStyle: "dashed",
    overflow: "hidden",
    ...(Platform.OS === "web" && { cursor: "pointer" as any }),
  },
  imagePickerContent: {
    alignItems: "center",
    paddingVertical: SPACING.xxl,
    paddingHorizontal: SPACING.lg,
  },
  imageIconContainer: {
    width: 64,
    height: 64,
    borderRadius: BORDER_RADIUS.lg,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: SPACING.md,
  },
  imagePickerText: {
    fontSize: FONT_SIZES.md,
    fontWeight: "600",
    marginBottom: SPACING.xs,
  },
  imagePickerSubtext: {
    fontSize: FONT_SIZES.sm,
    textAlign: "center",
  },
  imagePreviewContainer: {
    position: "relative",
    width: "100%",
    height: 240,
  },
  imagePreview: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  removeImageButton: {
    position: "absolute",
    top: SPACING.sm,
    right: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    ...SHADOWS.md,
    ...(Platform.OS === "web" && { cursor: "pointer" as any }),
  },
});

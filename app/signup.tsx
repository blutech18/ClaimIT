import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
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
import { useTheme } from "./_layout";
import Header from "./components/Header";
import { useUser } from "./user/userContext";
import { addUser, getUser, User as StoreUser } from "./user/userStore";
import { BORDER_RADIUS, COLORS, FONT_SIZES, SHADOWS, SPACING } from "./utils/theme";

// Signup screen: collects basic student info and creates a new in-memory user,
// then routes back to Login so the user can sign in.
export default function Signup() {
  const [form, setForm] = useState({
    name: "",
    course: "",
    username: "",
    studentId: "",
    password: "",
  });
  const [feedback, setFeedback] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  useUser();
  const router = useRouter();
  const { theme } = useTheme();
  const isLight = theme === "light";

  // Generic field updater for the signup form.
  const handleChange = (key: string, value: string) => {
    setForm({ ...form, [key]: value });
    if (feedback) setFeedback("");
  };

  // Basic validation + user registration in the sample userStore.
  const handleSignup = async () => {
    // Validation
    if (!form.name.trim() || !form.course.trim() || !form.username.trim() || !form.studentId.trim() || !form.password.trim()) {
      setFeedback("Please fill in all fields.");
      return;
    }

    // Check if student ID already exists
    if (getUser(form.studentId)) {
      setFeedback("This Student ID is already registered.");
      return;
    }

    if (form.password.length < 4) {
      setFeedback("Password must be at least 4 characters.");
      return;
    }

    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 500));

    addUser(form as StoreUser);
    setFeedback("Account created successfully!");
    setTimeout(() => {
      router.replace("/login");
    }, 800);
  };

  const formFields = [
    { key: "name", label: "Full Name", placeholder: "Juan de la Cruz", icon: "person-outline" as const },
    { key: "course", label: "Course / Program", placeholder: "BS Computer Science", icon: "school-outline" as const },
    { key: "username", label: "Username", placeholder: "juandelacruz", icon: "at-outline" as const },
    { key: "studentId", label: "Student ID", placeholder: "2020123456", icon: "id-card-outline" as const },
  ];

  return (
    <View style={[styles.container, { backgroundColor: isLight ? COLORS.background : COLORS.backgroundDark }]}>
      <StatusBar barStyle={isLight ? "dark-content" : "light-content"} />
      
      {/* Decorative Background Pattern */}
      <View style={styles.decorativePattern}>
        <View style={[styles.patternCircle, styles.patternCircle1, { backgroundColor: COLORS.accent + "10" }]} />
        <View style={[styles.patternCircle, styles.patternCircle2, { backgroundColor: COLORS.primary + "10" }]} />
      </View>
      
      <Header title="Sign Up" />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >

          {/* Title Section */}
          <View style={styles.titleSection}>
            <View style={[styles.logoContainer, SHADOWS.lg]}>
              <Image
                source={require("../assets/images/react-logo.jpg")}
                style={styles.logo}
                resizeMode="cover"
              />
            </View>
            <Text style={[styles.title, { color: isLight ? COLORS.textPrimary : COLORS.textLight }]}>
              Create Account
            </Text>
            <Text style={[styles.subtitle, { color: isLight ? COLORS.textSecondary : COLORS.textMuted }]}>
              Join ClaimIt to find your lost items
            </Text>
          </View>

          {/* Feedback Message */}
          {!!feedback && (
            <View
              style={[
                styles.feedbackContainer,
                {
                  backgroundColor: feedback.includes("successfully")
                    ? COLORS.success + "15"
                    : COLORS.error + "15",
                },
              ]}
            >
              <Ionicons
                name={feedback.includes("successfully") ? "checkmark-circle" : "alert-circle"}
                size={20}
                color={feedback.includes("successfully") ? COLORS.success : COLORS.error}
              />
              <Text
                style={[
                  styles.feedbackText,
                  { color: feedback.includes("successfully") ? COLORS.success : COLORS.error },
                ]}
              >
                {feedback}
              </Text>
            </View>
          )}

          {/* Form */}
          <View style={[styles.formCard, { backgroundColor: isLight ? COLORS.surface : COLORS.surfaceDark }, SHADOWS.md]}>
            {formFields.map((field) => (
              <View key={field.key} style={styles.inputGroup}>
                <Text style={[styles.label, { color: isLight ? COLORS.textSecondary : COLORS.textMuted }]}>
                  {field.label}
                </Text>
                <View style={[styles.inputContainer, { borderColor: isLight ? COLORS.border : COLORS.borderDark }]}>
                  <Ionicons name={field.icon} size={20} color={COLORS.textMuted} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, { color: isLight ? COLORS.textPrimary : COLORS.textLight }]}
                    placeholder={field.placeholder}
                    placeholderTextColor={COLORS.textMuted}
                    value={form[field.key as keyof typeof form]}
                    onChangeText={(text) => handleChange(field.key, text)}
                    autoCapitalize={field.key === "username" || field.key === "studentId" ? "none" : "words"}
                  />
                </View>
              </View>
            ))}

            {/* Password Field */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: isLight ? COLORS.textSecondary : COLORS.textMuted }]}>
                Password
              </Text>
              <View style={[styles.inputContainer, { borderColor: isLight ? COLORS.border : COLORS.borderDark }]}>
                <Ionicons name="lock-closed-outline" size={20} color={COLORS.textMuted} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: isLight ? COLORS.textPrimary : COLORS.textLight }]}
                  placeholder="Create a password"
                  placeholderTextColor={COLORS.textMuted}
                  value={form.password}
                  onChangeText={(text) => handleChange("password", text)}
                  secureTextEntry={!showPassword}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
                  <Ionicons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={20}
                    color={COLORS.textMuted}
                  />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.signupButton, isLoading && styles.signupButtonDisabled]}
              onPress={handleSignup}
              activeOpacity={0.85}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color={COLORS.textLight} />
              ) : (
                <>
                  <Text style={styles.signupButtonText}>Create Account</Text>
                  <Ionicons name="arrow-forward" size={20} color={COLORS.textLight} />
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: isLight ? COLORS.textSecondary : COLORS.textMuted }]}>
              Already have an account?{" "}
            </Text>
            <TouchableOpacity onPress={() => router.push("/login")} activeOpacity={0.7}>
              <Text style={[styles.footerLink, { color: COLORS.primary }]}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  decorativePattern: {
    position: "absolute",
    width: "100%",
    height: "100%",
    overflow: "hidden",
  },
  patternCircle: {
    position: "absolute",
    borderRadius: 9999,
  },
  patternCircle1: {
    width: 220,
    height: 220,
    top: -80,
    left: -70,
  },
  patternCircle2: {
    width: 160,
    height: 160,
    bottom: 120,
    right: -50,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.lg,
  },
  titleSection: {
    alignItems: "center",
    marginBottom: SPACING.xl,
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: BORDER_RADIUS.xxl,
    overflow: "hidden",
    marginBottom: SPACING.lg,
    backgroundColor: COLORS.surface,
  },
  logo: {
    width: "100%",
    height: "100%",
  },
  title: {
    fontSize: FONT_SIZES.xxxl,
    fontWeight: "800",
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: FONT_SIZES.lg,
    textAlign: "center",
  },
  feedbackContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  feedbackText: {
    flex: 1,
    fontSize: FONT_SIZES.md,
    fontWeight: "500",
  },
  formCard: {
    padding: SPACING.xl,
    borderRadius: BORDER_RADIUS.xl,
    marginBottom: SPACING.xl,
  },
  inputGroup: {
    marginBottom: SPACING.md,
  },
  label: {
    fontSize: FONT_SIZES.sm,
    fontWeight: "600",
    marginBottom: SPACING.xs,
    marginLeft: SPACING.xs,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    height: 48,
  },
  inputIcon: {
    marginRight: SPACING.sm,
  },
  input: {
    flex: 1,
    fontSize: FONT_SIZES.md,
    height: "100%",
  },
  eyeButton: {
    padding: SPACING.xs,
  },
  signupButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    marginTop: SPACING.lg,
    gap: SPACING.sm,
    ...SHADOWS.md,
  },
  signupButtonDisabled: {
    opacity: 0.7,
  },
  signupButtonText: {
    color: COLORS.textLight,
    fontSize: FONT_SIZES.lg,
    fontWeight: "700",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: "auto",
    paddingTop: SPACING.md,
  },
  footerText: {
    fontSize: FONT_SIZES.md,
  },
  footerLink: {
    fontSize: FONT_SIZES.md,
    fontWeight: "700",
  },
});

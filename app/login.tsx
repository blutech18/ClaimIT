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
import { getUser, setCurrentUser, User as StoreUser } from "./user/userStore";
import { BORDER_RADIUS, COLORS, FONT_SIZES, SHADOWS, SPACING } from "./utils/theme";

// Login screen: looks up a sample user by studentId/password and,
// on success, updates global UserContext + AsyncStorage then routes to /nav/feed.
export default function Login() {
  const [form, setForm] = useState({ studentId: "", password: "" });
  const [feedback, setFeedback] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { setUser } = useUser();
  const router = useRouter();
  const { theme } = useTheme();
  const isLight = theme === "light";

  // Update a single form field and clear any previous feedback message.
  const handleChange = (key: string, value: string) => {
    setForm({ ...form, [key]: value });
    if (feedback) setFeedback("");
  };

  // Attempt to authenticate against the in-memory userStore.
  const handleLogin = async () => {
    if (!form.studentId.trim() || !form.password.trim()) {
      setFeedback("Please fill in all fields.");
      return;
    }

    setIsLoading(true);
    // Simulate network delay for better UX
    await new Promise((resolve) => setTimeout(resolve, 500));

    const user = getUser(form.studentId);
    if (!user) {
      setFeedback("No account found. Please sign up first.");
      setIsLoading(false);
      return;
    }
    if (user.password === form.password) {
      setCurrentUser(user as StoreUser);
      setUser(user);
      setFeedback("Login successful! Redirecting...");
      setTimeout(() => {
        router.replace("/nav/feed");
      }, 800);
    } else {
      setFeedback("Invalid student ID or password.");
      setIsLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: isLight ? COLORS.background : COLORS.backgroundDark }]}>
      <StatusBar barStyle={isLight ? "dark-content" : "light-content"} />
      
      {/* Decorative Background Pattern */}
      <View style={styles.decorativePattern}>
        <View style={[styles.patternCircle, styles.patternCircle1, { backgroundColor: COLORS.primary + "10" }]} />
        <View style={[styles.patternCircle, styles.patternCircle2, { backgroundColor: COLORS.accent + "10" }]} />
      </View>
      
      <Header title="Sign In" />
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
            <View style={styles.logoWrapper}>
              <View style={[styles.logoGlow, { backgroundColor: COLORS.primary + "20" }]} />
              <View style={[styles.logoContainer, SHADOWS.lg]}>
                <Image
                  source={require("../assets/images/react-logo.jpg")}
                  style={styles.logo}
                  resizeMode="cover"
                />
              </View>
            </View>
            <Text style={[styles.title, { color: isLight ? COLORS.textPrimary : COLORS.textLight }]}>
              Welcome Back
            </Text>
            <Text style={[styles.subtitle, { color: isLight ? COLORS.textSecondary : COLORS.textMuted }]}>
              Sign in to continue to ClaimIt
            </Text>
          </View>

          {/* Feedback Message */}
          {!!feedback && (
            <View
              style={[
                styles.feedbackContainer,
                {
                  backgroundColor: feedback.includes("successful")
                    ? COLORS.success + "15"
                    : COLORS.error + "15",
                },
              ]}
            >
              <Ionicons
                name={feedback.includes("successful") ? "checkmark-circle" : "alert-circle"}
                size={20}
                color={feedback.includes("successful") ? COLORS.success : COLORS.error}
              />
              <Text
                style={[
                  styles.feedbackText,
                  { color: feedback.includes("successful") ? COLORS.success : COLORS.error },
                ]}
              >
                {feedback}
              </Text>
            </View>
          )}

          {/* Form */}
          <View style={styles.formWrapper}>
            <View style={[styles.formAccent, { backgroundColor: COLORS.primary }]} />
            <View style={[styles.formCard, { backgroundColor: isLight ? COLORS.surface : COLORS.surfaceDark }, SHADOWS.md]}>
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: isLight ? COLORS.textSecondary : COLORS.textMuted }]}>
                Student ID
              </Text>
              <View style={[styles.inputContainer, { borderColor: isLight ? COLORS.border : COLORS.borderDark }]}>
                <Ionicons name="id-card-outline" size={20} color={COLORS.textMuted} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: isLight ? COLORS.textPrimary : COLORS.textLight }]}
                  placeholder="Enter your student ID"
                  placeholderTextColor={COLORS.textMuted}
                  value={form.studentId}
                  onChangeText={(text) => handleChange("studentId", text)}
                  autoCapitalize="none"
                  keyboardType="default"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: isLight ? COLORS.textSecondary : COLORS.textMuted }]}>
                Password
              </Text>
              <View style={[styles.inputContainer, { borderColor: isLight ? COLORS.border : COLORS.borderDark }]}>
                <Ionicons name="lock-closed-outline" size={20} color={COLORS.textMuted} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: isLight ? COLORS.textPrimary : COLORS.textLight }]}
                  placeholder="Enter your password"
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
              style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
              onPress={handleLogin}
              activeOpacity={0.85}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color={COLORS.textLight} />
              ) : (
                <>
                  <Text style={styles.loginButtonText}>Sign In</Text>
                  <Ionicons name="arrow-forward" size={20} color={COLORS.textLight} />
                </>
              )}
            </TouchableOpacity>
            </View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: isLight ? COLORS.textSecondary : COLORS.textMuted }]}>
              Don't have an account?{" "}
            </Text>
            <TouchableOpacity onPress={() => router.push("/signup")} activeOpacity={0.7}>
              <Text style={[styles.footerLink, { color: COLORS.primary }]}>Sign Up</Text>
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
    width: 250,
    height: 250,
    top: -100,
    right: -80,
  },
  patternCircle2: {
    width: 180,
    height: 180,
    bottom: 100,
    left: -60,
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
    marginBottom: SPACING.xxl,
  },
  logoWrapper: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.lg,
  },
  logoGlow: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: BORDER_RADIUS.xxl,
    overflow: "hidden",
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
  formWrapper: {
    position: "relative",
    marginBottom: SPACING.xxl,
  },
  formAccent: {
    position: "absolute",
    top: 0,
    left: 0,
    width: 4,
    height: 60,
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderBottomLeftRadius: BORDER_RADIUS.sm,
  },
  formCard: {
    padding: SPACING.xl,
    borderRadius: BORDER_RADIUS.xl,
  },
  inputGroup: {
    marginBottom: SPACING.lg,
  },
  label: {
    fontSize: FONT_SIZES.sm,
    fontWeight: "600",
    marginBottom: SPACING.sm,
    marginLeft: SPACING.xs,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    height: 52,
  },
  inputIcon: {
    marginRight: SPACING.sm,
  },
  input: {
    flex: 1,
    fontSize: FONT_SIZES.lg,
    height: "100%",
  },
  eyeButton: {
    padding: SPACING.xs,
  },
  loginButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    marginTop: SPACING.md,
    gap: SPACING.sm,
    ...SHADOWS.md,
  },
  loginButtonDisabled: {
    opacity: 0.7,
  },
  loginButtonText: {
    color: COLORS.textLight,
    fontSize: FONT_SIZES.lg,
    fontWeight: "700",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: "auto",
  },
  footerText: {
    fontSize: FONT_SIZES.md,
  },
  footerLink: {
    fontSize: FONT_SIZES.md,
    fontWeight: "700",
  },
});

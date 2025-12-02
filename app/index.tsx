import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import {
    Animated,
    Image,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    useWindowDimensions,
    View
} from "react-native";
import { useTheme } from "./_layout";
import Header from "./components/Header";
import { useUser } from "./user/userContext";
import { BORDER_RADIUS, COLORS, FONT_SIZES, SHADOWS, SPACING } from "./utils/theme";

// Landing / splash screen.
// If a user is already logged in we immediately skip to the main feed;
// otherwise we present the marketing hero + auth CTAs.
export default function Index() {
  const router = useRouter();
  const { theme } = useTheme();
  const { user } = useUser();
  const { width: screenWidth } = useWindowDimensions();
  const isLight = theme === "light";
  const floatAnim1 = useRef(new Animated.Value(0)).current;
  const floatAnim2 = useRef(new Animated.Value(0)).current;
  const floatAnim3 = useRef(new Animated.Value(0)).current;

  // Guard-like behavior: redirect authenticated users straight to the dashboard.
  useEffect(() => {
    if (user) {
      router.replace("./nav/feed");
    }
  }, [user, router]);

  useEffect(() => {
    // Floating animation for decorative circles
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim1, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim1, {
          toValue: 0,
          duration: 3000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim2, {
          toValue: 1,
          duration: 4000,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim2, {
          toValue: 0,
          duration: 4000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim3, {
          toValue: 1,
          duration: 5000,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim3, {
          toValue: 0,
          duration: 5000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const translateY1 = floatAnim1.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -20],
  });

  const translateY2 = floatAnim2.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 15],
  });

  const translateY3 = floatAnim3.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -25],
  });

  // Responsive values based on screen width
  const isTablet = screenWidth > 600;
  const isDesktop = screenWidth > 768;
  
  const responsiveStyles = {
    scrollContent: {
      paddingHorizontal: isDesktop ? SPACING.xxxl : SPACING.xl,
    },
    logoSize: isTablet ? 110 : 100,
    logoRingSize: isTablet ? 140 : 130,
    appNameSize: isTablet ? 42 : 36,
    descriptionMaxWidth: isTablet ? 500 : 320,
    descriptionSize: isTablet ? FONT_SIZES.lg : FONT_SIZES.md,
    descriptionLineHeight: isTablet ? 24 : 20,
    featuresDirection: isTablet ? ("row" as const) : ("column" as const),
    featureFlex: isTablet ? 1 : undefined,
    ctaMaxWidth: isTablet ? 400 : undefined,
  };

  return (
    <View style={[styles.container, { backgroundColor: isLight ? COLORS.background : COLORS.backgroundDark }]}>
      <StatusBar barStyle={isLight ? "dark-content" : "light-content"} />
      
      {/* Decorative Background Elements */}
      <Animated.View
        style={[
          styles.decorativeCircle,
          styles.circle1,
          { transform: [{ translateY: translateY1 }] },
        ]}
      />
      <Animated.View
        style={[
          styles.decorativeCircle,
          styles.circle2,
          { transform: [{ translateY: translateY2 }] },
        ]}
      />
      <Animated.View
        style={[
          styles.decorativeCircle,
          styles.circle3,
          { transform: [{ translateY: translateY3 }] },
        ]}
      />
      
      <Header />
      
      <ScrollView
        contentContainerStyle={[styles.scrollContent, responsiveStyles.scrollContent]}
        showsVerticalScrollIndicator={false}
      >

        {/* Hero Section */}
        <View style={styles.heroSection}>
          <View style={styles.logoWrapper}>
            <View style={[styles.logoRing, { borderColor: COLORS.primary + "30", width: responsiveStyles.logoRingSize, height: responsiveStyles.logoRingSize, borderRadius: responsiveStyles.logoRingSize / 2 }]} />
            <View style={[styles.logoContainer, SHADOWS.lg, { width: responsiveStyles.logoSize, height: responsiveStyles.logoSize }]}>
              <Image
                source={require("../assets/images/react-logo.jpg")}
                style={styles.logo}
                resizeMode="cover"
              />
            </View>
          </View>

          <View style={styles.titleContainer}>
            <Text style={[styles.appName, { color: COLORS.primary, fontSize: responsiveStyles.appNameSize }]}>ClaimIt</Text>
            <View style={styles.taglineContainer}>
              <View style={[styles.taglineLine, { backgroundColor: COLORS.primary }]} />
              <Text style={[styles.tagline, { color: isLight ? COLORS.textSecondary : COLORS.textMuted }]}>
                Lost & Found Made Simple
              </Text>
              <View style={[styles.taglineLine, { backgroundColor: COLORS.primary }]} />
            </View>
          </View>

          <View style={[styles.descriptionContainer, { maxWidth: responsiveStyles.descriptionMaxWidth }]}>
            <View style={[styles.decorativeDot, { backgroundColor: COLORS.primary }]} />
            <Text style={[styles.description, { color: isLight ? COLORS.textSecondary : COLORS.textMuted, fontSize: responsiveStyles.descriptionSize, lineHeight: responsiveStyles.descriptionLineHeight }]}>
              Connect with your campus community to recover lost items and help others find theirs.
            </Text>
            <View style={[styles.decorativeDot, { backgroundColor: COLORS.accent }]} />
          </View>
        </View>

        {/* Features Section */}
        <View style={styles.featuresSectionWrapper}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionLine, { backgroundColor: COLORS.primary }]} />
            <Text style={[styles.sectionTitle, { color: isLight ? COLORS.textPrimary : COLORS.textLight }]}>Features</Text>
            <View style={[styles.sectionLine, { backgroundColor: COLORS.primary }]} />
          </View>
          <View style={[styles.featuresSection, { flexDirection: responsiveStyles.featuresDirection }]}>
          <View style={[styles.featureCard, { backgroundColor: isLight ? COLORS.surface : COLORS.surfaceDark, flex: responsiveStyles.featureFlex }, SHADOWS.md]}>
            <View style={[styles.featureIcon, { backgroundColor: COLORS.lost + "15" }]}>
              <Ionicons name="search" size={22} color={COLORS.lost} />
            </View>
            <Text style={[styles.featureTitle, { color: isLight ? COLORS.textPrimary : COLORS.textLight }]}>
              Report Lost Items
            </Text>
            <Text style={[styles.featureText, { color: isLight ? COLORS.textSecondary : COLORS.textMuted }]}>
              Quickly post details about your missing belongings
            </Text>
          </View>

          <View style={[styles.featureCard, { backgroundColor: isLight ? COLORS.surface : COLORS.surfaceDark, flex: responsiveStyles.featureFlex }, SHADOWS.md]}>
            <View style={[styles.featureIcon, { backgroundColor: COLORS.found + "15" }]}>
              <Ionicons name="checkmark-circle" size={22} color={COLORS.found} />
            </View>
            <Text style={[styles.featureTitle, { color: isLight ? COLORS.textPrimary : COLORS.textLight }]}>
              Found Something?
            </Text>
            <Text style={[styles.featureText, { color: isLight ? COLORS.textSecondary : COLORS.textMuted }]}>
              Help reunite items with their rightful owners
            </Text>
          </View>

          <View style={[styles.featureCard, { backgroundColor: isLight ? COLORS.surface : COLORS.surfaceDark, flex: responsiveStyles.featureFlex }, SHADOWS.md]}>
            <View style={[styles.featureIcon, { backgroundColor: COLORS.primary + "15" }]}>
              <Ionicons name="chatbubbles" size={22} color={COLORS.primary} />
            </View>
            <Text style={[styles.featureTitle, { color: isLight ? COLORS.textPrimary : COLORS.textLight }]}>
              Direct Messaging
            </Text>
            <Text style={[styles.featureText, { color: isLight ? COLORS.textSecondary : COLORS.textMuted }]}>
              Connect directly with finders or owners
            </Text>
          </View>
        </View>
        </View>

        {/* CTA Buttons */}
        <View style={[styles.ctaSection, { maxWidth: responsiveStyles.ctaMaxWidth }]}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => router.push("/login")}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={[COLORS.primary, COLORS.primaryDark]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.gradientButton}
            >
              <Text style={styles.primaryButtonText}>Sign In</Text>
              <Ionicons name="arrow-forward" size={20} color={COLORS.textLight} />
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.secondaryButton, { borderColor: COLORS.primary }]}
            onPress={() => router.push("/signup")}
            activeOpacity={0.7}
          >
            <Text style={[styles.secondaryButtonText, { color: COLORS.primary }]}>
              Create Account
            </Text>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.footerDivider}>
            <View style={[styles.footerLine, { backgroundColor: COLORS.border }]} />
            <Ionicons name="heart" size={16} color={COLORS.primary} />
            <View style={[styles.footerLine, { backgroundColor: COLORS.border }]} />
          </View>
          <Text style={[styles.footerText, { color: isLight ? COLORS.textMuted : COLORS.textMuted }]}>
            Because every item matters
          </Text>
          <Text style={[styles.footerSubtext, { color: COLORS.textMuted }]}>
            ClaimIt © 2024
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  decorativeCircle: {
    position: "absolute",
    borderRadius: 9999,
    opacity: 0.1,
  },
  circle1: {
    width: 200,
    height: 200,
    backgroundColor: COLORS.primary,
    top: 100,
    right: -50,
  },
  circle2: {
    width: 150,
    height: 150,
    backgroundColor: COLORS.accent,
    top: 300,
    left: -30,
  },
  circle3: {
    width: 120,
    height: 120,
    backgroundColor: COLORS.primary,
    bottom: 150,
    right: 20,
  },
  scrollContent: {
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xxxl,
    alignItems: "center",
  },
  heroSection: {
    alignItems: "center",
    marginBottom: SPACING.xxl,
    paddingVertical: SPACING.lg,
    width: "100%",
    maxWidth: 1200,
  },
  logoWrapper: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.xl,
  },
  logoRing: {
    position: "absolute",
    borderWidth: 2,
    borderStyle: "dashed",
  },
  logoContainer: {
    borderRadius: BORDER_RADIUS.xxl,
    overflow: "hidden",
    backgroundColor: COLORS.surface,
  },
  logo: {
    width: "100%",
    height: "100%",
  },
  titleContainer: {
    alignItems: "center",
    marginBottom: SPACING.lg,
  },
  appName: {
    fontWeight: "800",
    letterSpacing: -1,
    marginBottom: SPACING.sm,
  },
  taglineContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  taglineLine: {
    width: 24,
    height: 2,
    borderRadius: 1,
  },
  tagline: {
    fontSize: FONT_SIZES.md,
    fontWeight: "500",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  descriptionContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  decorativeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  description: {
    textAlign: "center",
    flex: 1,
  },
  featuresSectionWrapper: {
    marginBottom: SPACING.xxl,
    width: "100%",
    maxWidth: 1200,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
    marginBottom: SPACING.lg,
    paddingHorizontal: SPACING.md,
  },
  sectionLine: {
    flex: 1,
    height: 2,
    borderRadius: 1,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: "700",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  featuresSection: {
    justifyContent: "space-between",
    gap: SPACING.md,
  },
  featureCard: {
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: "center",
    minHeight: 140,
    justifyContent: "center",
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: BORDER_RADIUS.lg,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: SPACING.md,
  },
  featureTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: "700",
    marginBottom: SPACING.sm,
    textAlign: "center",
  },
  featureText: {
    fontSize: FONT_SIZES.sm,
    textAlign: "center",
    lineHeight: 20,
  },
  ctaSection: {
    gap: SPACING.md,
    marginBottom: SPACING.xl,
    alignSelf: "center",
    width: "100%",
    maxWidth: 1200,
  },
  primaryButton: {
    borderRadius: BORDER_RADIUS.lg,
    overflow: "hidden",
    ...SHADOWS.lg,
  },
  gradientButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: SPACING.lg + 2,
    paddingHorizontal: SPACING.xxl,
    gap: SPACING.sm,
  },
  primaryButtonText: {
    color: COLORS.textLight,
    fontSize: FONT_SIZES.lg,
    fontWeight: "700",
  },
  secondaryButton: {
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.xxl,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 2,
    alignItems: "center",
    ...SHADOWS.sm,
  },
  secondaryButtonText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: "700",
  },
  footer: {
    alignItems: "center",
    paddingTop: SPACING.xxl,
    gap: SPACING.md,
    width: "100%",
    maxWidth: 1200,
  },
  footerDivider: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
    marginBottom: SPACING.sm,
  },
  footerLine: {
    width: 40,
    height: 1,
  },
  footerText: {
    fontSize: FONT_SIZES.sm,
    fontStyle: "italic",
  },
  footerSubtext: {
    fontSize: FONT_SIZES.xs,
    opacity: 0.6,
  },
});

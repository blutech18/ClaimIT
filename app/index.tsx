import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useTheme } from "./_layout";
import { useUser } from "./user/userContext";

export default function Index() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const themedStyles = getStyles(theme);
  const { user } = useUser();

  useEffect(() => {
    if (user) {
      router.replace('./nav/feed');
    }
  }, [user, router]);

  return (
    <ScrollView contentContainerStyle={themedStyles.scrollContainer}>
      <View style={themedStyles.container}>
        <View style={themedStyles.themeToggleContainer}>
          <TouchableOpacity onPress={toggleTheme} style={themedStyles.themeToggleButton}>
            <Text style={themedStyles.themeToggleText}>{theme === "light" ? "🌞" : "🌙"}</Text>
          </TouchableOpacity>
        </View>
        <View style={themedStyles.header}>
          <Image
            source={require("../assets/images/react-logo.jpg")}
            style={themedStyles.logo}
          />
          <Text style={themedStyles.title}>Welcome to ClaimIt</Text>
          <Text style={themedStyles.subtitle}>
            {`Because every items matters!`}
          </Text>
        </View>
        <View style={themedStyles.buttonContainer}>
          <TouchableOpacity
            style={themedStyles.button}
            onPress={() => router.push({ pathname: "/nav/login" } as any)}
          >
            <Text style={themedStyles.buttonText}>Login</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={themedStyles.button}
            onPress={() => router.push({ pathname: "/signup" } as any)}
          >
            <Text style={themedStyles.buttonText}>Signup</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

function getStyles(theme: string) {
  const isLight = theme === "light";
  return StyleSheet.create({
    scrollContainer: {
      flexGrow: 1,
      backgroundColor: isLight ? '#fff' : '#222',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100%',
    },
    container: {
      width: '100%',
      alignItems: 'center',
      justifyContent: 'center',
    },
    themeToggleContainer: {
      position: 'absolute',
      top: 24,
      right: 24,
      zIndex: 10,
    },
    themeToggleButton: {
      backgroundColor: isLight ? '#eee' : '#444',
      borderRadius: 20,
      padding: 8,
    },
    themeToggleText: {
      fontSize: 22,
      color: isLight ? '#222' : '#fff',
    },
    header: {
      alignItems: 'center',
      marginBottom: 40,
    },
    logo: {
      width: 210,
      height: 230,
      borderRadius: 18,
      marginBottom: 16,
    },
    title: {
      fontSize: 28,
      fontWeight: 'bold',
      marginBottom: 8,
      color: isLight ? '#222' : '#fff',
    },
    subtitle: {
      fontSize: 16,
      fontStyle: 'italic',
      color: isLight ? '#444' : '#ccc',
      marginBottom: 20,
    },
    buttonContainer: {
      alignItems: 'center',
      gap: 24,
    },
    button: {
      backgroundColor: isLight ? '#000' : '#fff',
      borderRadius: 18,
      paddingVertical: 10,
      paddingHorizontal: 24,
      marginVertical: 8,
      minWidth: 120,
      alignItems: 'center',
    },
    buttonText: {
      color: isLight ? '#fff' : '#000',
      fontSize: 16,
      fontWeight: '500',
    },
  });
}
// ...existing code...

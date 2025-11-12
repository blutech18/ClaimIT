import { useRouter } from "expo-router";
import React, { useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useTheme } from "./_layout";
import { useUser } from "./user/userContext";
import { addUser, User as StoreUser } from "./user/userStore";

export default function Signup() {
  const [form, setForm] = useState({
    name: "",
    course: "",
    username: "",
    studentId: "",
    password: "",
  });
  const [feedback, setFeedback] = useState("");
  useUser(); // keep provider hook usage for future, avoid unused variable
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const themedStyles = getStyles(theme);

  const handleChange = (key: string, value: string) => {
    setForm({ ...form, [key]: value });
  };

  const handleSignup = () => {
    // Basic validation
    if (!form.name || !form.course || !form.username || !form.studentId || !form.password) {
      setFeedback("Please fill in all fields.");
      return;
    }

    addUser(form as StoreUser);
    setFeedback("Signup successful! Redirecting to login...");
    setTimeout(() => {
      router.replace("/login");
    }, 1200);
  };

  return (
    <View style={themedStyles.container}>
      {/* Theme Toggle */}
      <View style={themedStyles.themeToggleContainer}>
        <TouchableOpacity onPress={toggleTheme} style={themedStyles.themeToggleButton}>
          <Text style={themedStyles.themeToggleText}>
            {theme === "light" ? "🌞" : "🌙"}
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={themedStyles.title}>Register Your Account</Text>

      {!!feedback && (
        <Text
          style={{
            color: feedback.includes("successful") ? "green" : "red",
            marginBottom: 8,
          }}
        >
          {feedback}
        </Text>
      )}

      {/* Form Inputs */}
      <View style={themedStyles.formContainer}>
        <Text style={themedStyles.fieldLabel}>Name</Text>
        <TextInput
          style={themedStyles.input}
          placeholder="Juan de la Cruz"
          value={form.name}
          onChangeText={(text) => handleChange("name", text)}
        />

        <Text style={themedStyles.fieldLabel}>Course</Text>
        <TextInput
          style={themedStyles.input}
          placeholder="BS in Computer Science"
          value={form.course}
          onChangeText={(text) => handleChange("course", text)}
        />

        <Text style={themedStyles.fieldLabel}>Username</Text>
        <TextInput
          style={themedStyles.input}
          placeholder="Username"
          value={form.username}
          onChangeText={(text) => handleChange("username", text)}
        />

        <Text style={themedStyles.fieldLabel}>Student ID</Text>
        <TextInput
          style={themedStyles.input}
          placeholder="2020123456"
          value={form.studentId}
          onChangeText={(text) => handleChange("studentId", text)}
        />

        <Text style={themedStyles.fieldLabel}>Password</Text>
        <TextInput
          style={themedStyles.input}
          placeholder="Th!$isAP@ssw0rd"
          secureTextEntry
          value={form.password}
          onChangeText={(text) => handleChange("password", text)}
        />

        {/* Sign Up Button */}
        <TouchableOpacity style={themedStyles.signupButton} onPress={handleSignup}>
          <Text style={themedStyles.signupButtonText}>Sign Up</Text>
        </TouchableOpacity>
      </View>

      {/* Redirect to Login */}
      <TouchableOpacity onPress={() => router.push("/login")} style={themedStyles.accountTextContainer}>
        <Text style={themedStyles.accountText}>Already have an account? Login</Text>
      </TouchableOpacity>
    </View>
  );
}

// ✅ Dynamic Theming
function getStyles(theme: string) {
  const isLight = theme === "light";
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: isLight ? "#F3F1F8" : "#222",
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 20,
    },
    themeToggleContainer: {
      position: "absolute",
      top: 24,
      right: 24,
      zIndex: 10,
    },
    themeToggleButton: {
      backgroundColor: isLight ? "#eee" : "#444",
      borderRadius: 20,
      padding: 8,
    },
    themeToggleText: {
      fontSize: 22,
      color: isLight ? "#222" : "#fff",
    },
    title: {
      fontSize: 22,
      fontWeight: "bold",
      marginBottom: 32,
      textAlign: "center",
      color: isLight ? "#222" : "#fff",
    },
    formContainer: {
      width: "100%",
      alignItems: "center",
    },
    input: {
      width: 220,
      borderWidth: 1,
      borderColor: isLight ? "#ccc" : "#888",
      borderRadius: 8,
      padding: 10,
      marginBottom: 18,
      backgroundColor: isLight ? "#fff" : "#333",
      color: isLight ? "#222" : "#fff",
    },
    signupButton: {
      backgroundColor: isLight ? "#000000ff" : "#fff",
      borderRadius: 10,
      paddingVertical: 12,
      paddingHorizontal: 30,
      alignItems: "center",
      marginTop: 10,
    },
    signupButtonText: {
      color: isLight ? "#fff" : "#000000ff",
      fontWeight: "bold",
      fontSize: 16,
    },
    accountTextContainer: {
      alignItems: "center",
      marginTop: 40,
    },
    accountText: {
      color: isLight ? "#555" : "#ccc",
      fontSize: 16,
      textDecorationLine: "underline",
      marginTop: 12,
    },
    fieldLabel: {
      fontSize: 12,
      color: isLight ? '#666' : '#ccc',
      marginTop: 8,
      alignSelf: 'flex-start',
      marginLeft: '20%',
    },
  });
}

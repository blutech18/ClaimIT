import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useTheme } from './_layout';
import { useUser } from './user/userContext';
import { getUser, setCurrentUser, User as StoreUser } from './user/userStore';

export default function Login() {
  const [form, setForm] = useState({
    studentId: '',
    password: '',
  });
  const [feedback, setFeedback] = useState('');
  const { setUser } = useUser();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const themedStyles = getStyles(theme);

  const handleChange = (key: string, value: string) => {
    setForm({ ...form, [key]: value });
  };

  const handleLogin = () => {
    const user = getUser(form.studentId);
    if (!user) {
      setFeedback('No account found. Please sign up first.');
      return;
    }
    if (user.password === form.password) {
      setCurrentUser(user as StoreUser);
      setUser(user);
      setFeedback('Login successful! Redirecting...');
      setTimeout(() => {
        router.replace('/nav/feed');
      }, 1200);
    } else {
      setFeedback('Invalid student ID or password.');
    }
  };

  return (
    <View style={themedStyles.container}>
      <View style={themedStyles.themeToggleContainer}>
        <TouchableOpacity onPress={toggleTheme} style={themedStyles.themeToggleButton}>
          <Text style={themedStyles.themeToggleText}>{theme === "light" ? "🌞" : "🌙"}</Text>
        </TouchableOpacity>
      </View>

      <Text style={themedStyles.title}>Login to Your Account</Text>

      {!!feedback && (
        <Text
          style={[
            themedStyles.feedbackText,
            { color: feedback.includes('successful') ? '#4CAF50' : '#FF5252' },
          ]}
        >
          {feedback}
        </Text>
      )}

      <View style={themedStyles.formContainer}>
        <Text style={themedStyles.fieldLabel}>Student ID</Text>
        <TextInput
          style={themedStyles.input}
          placeholder="Input your Student ID"
          placeholderTextColor={theme === "light" ? '#999' : '#aaa'}
          value={form.studentId}
          onChangeText={text => handleChange('studentId', text)}
        />

        <Text style={themedStyles.fieldLabel}>Password</Text>
        <TextInput
          style={themedStyles.input}
          placeholder="Input your password"
          placeholderTextColor={theme === "light" ? '#999' : '#aaa'}
          value={form.password}
          onChangeText={text => handleChange('password', text)}
          secureTextEntry
        />
        <TouchableOpacity style={themedStyles.loginButton} onPress={handleLogin}>
          <Text style={themedStyles.loginButtonText}>Login</Text>
        </TouchableOpacity>
      </View>

      <View style={themedStyles.accountTextContainer}>
        <Text style={themedStyles.accountText} onPress={() => router.push('/signup')}>
          {"Don't have an account? Register"}
        </Text>
      </View>
    </View>
  );
}

function getStyles(theme: string) {
  const isLight = theme === "light";
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: isLight ? '#F3F1F8' : '#121212',
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 20,
    },
    themeToggleContainer: {
      position: 'absolute',
      top: 24,
      right: 24,
      zIndex: 10,
    },
    themeToggleButton: {
      backgroundColor: isLight ? '#eee' : '#333',
      borderRadius: 20,
      padding: 8,
    },
    themeToggleText: {
      fontSize: 22,
      color: isLight ? '#222' : '#fff',
    },
    title: {
      fontSize: 22,
      fontWeight: 'bold',
      marginBottom: 32,
      textAlign: 'center',
      color: isLight ? '#222' : '#fff',
    },
    feedbackText: {
      marginBottom: 10,
      textAlign: 'center',
      fontWeight: '500',
    },
    formContainer: {
      width: '100%',
      alignItems: 'center',
    },
    input: {
      width: 220,
      borderWidth: 1,
      borderColor: isLight ? '#ccc' : '#555',
      borderRadius: 8,
      padding: 10,
      marginBottom: 18,
      backgroundColor: isLight ? '#fff' : '#1e1e1e',
      color: isLight ? '#000' : '#fff',
    },
    loginButton: {
      width: 160,
      backgroundColor: isLight ? '#000' : '#fff',
      paddingVertical: 12,
      borderRadius: 10,
      alignItems: 'center',
    },
    loginButtonText: {
      color: isLight ? '#fff' : '#000',
      fontWeight: 'bold',
      fontSize: 16,
    },
    accountTextContainer: {
      alignItems: 'center',
      marginTop: 40,
    },
    accountText: {
      color: isLight ? '#555' : '#ccc',
      fontSize: 16,
      textDecorationLine: 'underline',
      marginTop: 12,
    },
    fieldLabel: {
      fontSize: 12,
      color: isLight ? '#666' : '#aaa',
      marginTop: 8,
      alignSelf: 'flex-start',
      marginLeft: '20%',
    },
  });
}

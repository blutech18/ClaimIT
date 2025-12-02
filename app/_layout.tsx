import { Stack, useSegments } from "expo-router";
import React, { createContext, useContext, useState } from "react";
import NavigationBar from "./nav/NavigationBar";
import { UserProvider } from "./user/userContext";

// Simple theme context to share light/dark mode across the entire app.
// Navigation + screens call useTheme() to read or toggle the current theme.
export const ThemeContext = createContext({
  theme: "light",
  toggleTheme: () => {},
});

// Convenience hook so components can do: const { theme, toggleTheme } = useTheme();
export function useTheme() {
  return useContext(ThemeContext);
}

// RootLayout is the top-level entry for expo-router.
// It sets up global providers (Theme + User) and the navigation stack.
export default function RootLayout() {
  // Local state that holds the current theme for the whole app.
  const [theme, setTheme] = useState("light");
  const toggleTheme = () => setTheme(theme === "light" ? "dark" : "light");

  // useSegments gives the current route segments; we'll only show the bottom
  // navigation when the first segment is "nav" (i.e., routes under /nav/*).
  const segments = useSegments();
  const isNavRoute = segments[0] === "nav";

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {/* UserProvider restores/syncs the logged-in user for guarded routes. */}
      <UserProvider>
        {/* Stack defines the root navigator for all screens (index, login, signup, nav/*). */}
        <Stack screenOptions={{ headerShown: false }} />
        {/* Show the bottom Dashboard-style navigation only on /nav/* screens. */}
        {isNavRoute && <NavigationBar />}
      </UserProvider>
    </ThemeContext.Provider>
  );
}

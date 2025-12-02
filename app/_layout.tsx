import { Stack, useSegments } from "expo-router";
import React, { createContext, useContext, useState } from "react";
import NavigationBar from "./nav/NavigationBar";
import { UserProvider } from "./user/userContext";

export const ThemeContext = createContext({
  theme: "light",
  toggleTheme: () => {},
});

export function useTheme() {
  return useContext(ThemeContext);
}

export default function RootLayout() {
  const [theme, setTheme] = useState("light");
  const toggleTheme = () => setTheme(theme === "light" ? "dark" : "light");
  // useSegments gives the current route segments; we'll only show the bottom
  // navigation when the first segment is 'nav' (i.e., routes under /nav/*).
  const segments = useSegments();
  const isNavRoute = segments[0] === 'nav';
  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <UserProvider>
        <Stack screenOptions={{ headerShown: false }} />
        {/* NavigationBar at the bottom — only on /nav routes */}
        {isNavRoute && <NavigationBar />}
      </UserProvider>
    </ThemeContext.Provider>
  );
}

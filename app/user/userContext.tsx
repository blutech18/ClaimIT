// UserContext centralizes authentication state (logged-in user + loading flag)
// so that any screen can read or update it using the useUser() hook.
import React, { createContext, useContext, useEffect, useState } from "react";
import {
  getCurrentUser,
  restoreUser,
  setCurrentUser,
  User as StoreUser,
} from "./userStore";

export type User = StoreUser | null;

// Shape of the auth context: current user, setter, and a "loading" flag
// while we are restoring the session from AsyncStorage.
export const UserContext = createContext<{
  user: User;
  setUser: React.Dispatch<React.SetStateAction<User>>;
  loading: boolean;
}>({
  user: null,
  setUser: () => {},
  loading: true,
});

// Small helper hook to access auth context without importing useContext everywhere.
export function useUser() {
  return useContext(UserContext);
}

// Provider component that wraps the app and restores/persists auth state.
export function UserProvider({ children }: { children: React.ReactNode }) {
  // Start with any user we already have in memory.
  const [user, setUserState] = useState<User>(getCurrentUser());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // On mount, attempt to restore a previously logged-in user from AsyncStorage.
    const init = async () => {
      const restored = await restoreUser();
      if (restored) setUserState(restored);
      setLoading(false);
    };
    init();
  }, []);

  // Wrapper around setUser that also mirrors the change to AsyncStorage.
  const setUser: React.Dispatch<React.SetStateAction<User>> = (u) => {
    if (typeof u === "function") {
      setUserState((prev) => {
        const newUser = (u as (prev: User) => User)(prev);
        // Persist the new user value in the background.
        void setCurrentUser(newUser);
        return newUser;
      });
    } else {
      setUserState(u);
      void setCurrentUser(u);
    }
  };

  // Children can decide what to render while `loading` is true (e.g. splash/spinner).
  return (
    <UserContext.Provider value={{ user, setUser, loading }}>
      {children}
    </UserContext.Provider>
  );
}

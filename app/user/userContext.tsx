// userContext.tsx
import React, { createContext, useContext, useEffect, useState } from "react";
import {
  getCurrentUser,
  restoreUser,
  setCurrentUser,
  User as StoreUser,
} from "./userStore";

export type User = StoreUser | null;

export const UserContext = createContext<{
  user: User;
  setUser: React.Dispatch<React.SetStateAction<User>>;
  loading: boolean;
}>({
  user: null,
  setUser: () => {},
  loading: true,
});

export function useUser() {
  return useContext(UserContext);
}

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<User>(getCurrentUser());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // restore session on mount
    const init = async () => {
      const restored = await restoreUser();
      if (restored) setUserState(restored);
      setLoading(false);
    };
    init();
  }, []);

  // wrapper setUser that also persists via setCurrentUser
  const setUser: React.Dispatch<React.SetStateAction<User>> = (u) => {
    if (typeof u === "function") {
      setUserState((prev) => {
        const newUser = (u as (prev: User) => User)(prev);
        // persist (fire-and-forget)
        void setCurrentUser(newUser);
        return newUser;
      });
    } else {
      setUserState(u);
      void setCurrentUser(u);
    }
  };

  // Always render children; consumers can check `loading` to decide whether to show
  // a spinner or defer actions (like redirects) until restore finishes.
  return (
    <UserContext.Provider value={{ user, setUser, loading }}>
      {children}
    </UserContext.Provider>
  );
}

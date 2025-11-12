// userStore.ts
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface User {
  username: string;
  name: string;
  course: string;
  studentId: string;
  password: string;
}

// Sample users (in-memory)
export const accounts: User[] = [
  {
    username: "florie",
    name: "Florie Mae",
    course: "BSIT",
    studentId: "123",
    password: "123",
  },
  {
    username: "ben",
    name: "Ben Santos",
    course: "BSCS",
    studentId: "456",
    password: "1234",
  },
];

let currentUser: User | null = null;

// Get currently-logged user (memory)
export function getCurrentUser(): User | null {
  return currentUser;
}

// Set current user (memory + persist to AsyncStorage)
export async function setCurrentUser(user: User | null): Promise<void> {
  currentUser = user;
  if (user) {
    try {
      await AsyncStorage.setItem("currentUser", JSON.stringify(user));
    } catch (e) {
      console.warn("Failed to persist currentUser:", e);
    }
  } else {
    try {
      await AsyncStorage.removeItem("currentUser");
    } catch (e) {
      console.warn("Failed to remove currentUser:", e);
    }
  }
}

// Restore user from AsyncStorage (returns user or null)
export async function restoreUser(): Promise<User | null> {
  try {
    const raw = await AsyncStorage.getItem("currentUser");
    if (!raw) return null;
    const parsed: User = JSON.parse(raw);
    currentUser = parsed;
    return parsed;
  } catch (e) {
    console.warn("Failed to restore user:", e);
    return null;
  }
}

// Logout (memory + storage)
export async function logout(): Promise<void> {
  currentUser = null;
  try {
    await AsyncStorage.removeItem("currentUser");
  } catch (e) {
    console.warn("Failed to remove currentUser on logout:", e);
  }
}

// Add a new user to accounts (in-memory)
export function addUser(user: User): void {
  accounts.push(user);
}

// Find user by studentId
export function getUser(studentId: string): User | undefined {
  return accounts.find((acc) => acc.studentId === studentId);
}

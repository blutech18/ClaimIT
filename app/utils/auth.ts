export interface User {
  studentId: string;
  name: string;
  email: string;
  password: string;
  avatar?: string | null;
}

export const accounts: User[] = [
  {
    studentId: "123",
    name: "Florie",
    email: "florie@example.com",
    password: "123",
    avatar: "https://i.pravatar.cc/150?u=123",
  },
  {
    studentId: "456",
    name: "Ben",
    email: "ben@example.com",
    password: "1234",
    avatar: null,
  },
];

let currentUser: User | null = {
  studentId: "me",
  name: "You",
  email: "you@example.com",
  password: "hidden",
  avatar: null,
};

export function getCurrentUser() {
  return currentUser;
}

export function setCurrentUser(user: User | null) {
  currentUser = user;
}

export function logout() {
  currentUser = null;
}

export function updateAvatar(studentId: string, newAvatar: string) {
  const user = accounts.find(acc => acc.studentId === studentId);
  if (user) user.avatar = newAvatar;

  if (currentUser && currentUser.studentId === studentId) {
    currentUser = { ...currentUser, avatar: newAvatar };
  }
}

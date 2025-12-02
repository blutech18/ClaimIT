// utils/posts.ts

import AsyncStorage from "@react-native-async-storage/async-storage";

export interface Post {
  id: string;
  item: string;
  description: string;
  location?: string;
  type: "lost" | "found";
  ownerId: string;
  timestamp: number;
  imageUri?: string;
}

// ✅ Single posts array (not duplicated)
let posts: Post[] = [];

const STORAGE_KEY = "claimit_posts";

// listeners for runtime updates
const listeners: Array<() => void> = [];

// load persisted posts (async)
(async function loadPersisted() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Post[];
      posts = parsed;
    } else {
      // seed with a couple of example posts if none exist
      posts = [
        {
          id: "1",
          item: "Black Wallet",
          description: "Lost near the library",
          location: "USTP Library",
          type: "lost",
          ownerId: "123",
          timestamp: Date.now() - 100000,
        },
        {
          id: "2",
          item: "Umbrella",
          description: "Found near cafeteria",
          location: "Canteen",
          type: "found",
          ownerId: "456",
          timestamp: Date.now() - 50000,
        },
      ];
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
    }
  } catch (e) {
    console.warn("Failed to load persisted posts", e);
  }
})();

function notifyListeners() {
  listeners.forEach((cb) => {
    try {
      cb();
    } catch (e) {
      console.warn("post listener error", e);
    }
  });
}

// ✅ Return newest posts first
export const getAllPosts = (): Post[] => {
  return [...posts].sort((a, b) => b.timestamp - a.timestamp);
};

// ✅ Add post (auto generate id & timestamp)
export const addPost = async (post: Omit<Post, "id" | "timestamp">) => {
  const newPost: Post = {
    ...post,
    id: Math.random().toString(36).substr(2, 9),
    timestamp: Date.now(),
  };
  posts.push(newPost);
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
  } catch (e) {
    console.warn("Failed to persist posts", e);
  }
  notifyListeners();
  return newPost;
};

// ✅ Update existing post
export const updatePost = (
  id: string,
  updatedFields: Partial<Omit<Post, "id" | "ownerId" | "timestamp">>
) => {
  const index = posts.findIndex(p => p.id === id);
  if (index !== -1) {
    posts[index] = { ...posts[index], ...updatedFields };
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(posts)).catch(e => console.warn("Failed to persist posts", e));
    notifyListeners();
  }
};

// ✅ Filter posts by owner
export const getPostsByOwner = (ownerId: string): Post[] => {
  return posts.filter(p => p.ownerId === ownerId);
};

// ✅ Delete post
export const deletePost = (id: string) => {
  posts = posts.filter(p => p.id !== id);
  AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(posts)).catch(e => console.warn("Failed to persist posts", e));
  notifyListeners();
};

export const subscribePosts = (cb: () => void) => {
  listeners.push(cb);
  return () => {
    const idx = listeners.indexOf(cb);
    if (idx !== -1) listeners.splice(idx, 1);
  };
};


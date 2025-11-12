declare module 'expo-image-picker' {
  export function requestMediaLibraryPermissionsAsync(): Promise<{ status: 'granted' | 'denied' | string }>;
  export function launchImageLibraryAsync(options?: any): Promise<{ cancelled: boolean; uri?: string }>;
  export const MediaTypeOptions: { Images: string };
}

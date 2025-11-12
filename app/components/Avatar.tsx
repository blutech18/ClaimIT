import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

export default function Avatar({ uri, initials, size = 40 }: { uri?: string | null; initials?: string; size?: number }) {
  if (uri) {
    return <Image source={{ uri }} style={[styles.img, { width: size, height: size, borderRadius: size / 2 }]} />;
  }
  return (
    <View style={[styles.fallback, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={[styles.initials, { fontSize: Math.floor(size / 2) }]}>{initials || '?'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  img: {
    resizeMode: 'cover',
  },
  fallback: {
    backgroundColor: '#154988ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  initials: {
    color: '#F3F1F8',
    fontWeight: 'bold',
  },
});

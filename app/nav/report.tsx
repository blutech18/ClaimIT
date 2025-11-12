import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Alert, Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useUser } from "../user/userContext";
import { addPost } from "../utils/posts";

export default function Report() {
  const [tab, setTab] = useState<'LOST' | 'FOUND' | null>(null);
  const [form, setForm] = useState({ item: '', details: '', place: '', time: '' });
  const router = useRouter();
  const { user } = useUser();

  const handlePost = async () => {
    if (!tab) return;
    if (!user) {
      Alert.alert('Not signed in', 'Please sign in to post a report.');
      router.replace('/login');
      return;
    }

    // Build post payload expected by addPost
    const payload = {
      item: form.item || 'Unnamed item',
      description: form.details || '',
      location: form.place || '',
      type: tab.toLowerCase() as 'lost' | 'found',
      ownerId: user.studentId,
    };

    try {
      await addPost(payload);
      // clear form and go to feed
      setTab(null);
      setForm({ item: '', details: '', place: '', time: '' });
      router.replace('/nav/feed');
    } catch (e) {
      console.warn('Failed to add post', e);
      Alert.alert('Error', 'Could not post report.');
    }
  };

  const handleCancel = () => {
    setTab(null);
    setForm({ item: '', details: '', place: '', time: '' });
  };
  return (
    <View style={styles.bgContainer}>
      <View style={styles.headerRow}>
        <View style={{ position: 'absolute', left: 16, top: 0, zIndex: 10 }}>
          <TouchableOpacity onPress={() => router.push('/nav/feed')}>
            <Image source={require("../../assets/images/react-logo.jpg")} style={styles.logo} />
          </TouchableOpacity>
        </View>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        </View>
      </View>
      {!tab ? (
        <View style={styles.centered}>
          <Text style={styles.reportTitle}>REPORT AN ITEM</Text>
          <TouchableOpacity style={styles.tabBtn} onPress={() => setTab('LOST')}>
            <Text style={styles.tabText}>LOST</Text>
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.tabBtn} onPress={() => setTab('FOUND')}>
            <Text style={styles.tabText}>FOUND</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.centered}>
          <Text style={tab === 'LOST' ? styles.reportLostTitle : styles.reportFoundTitle}>
            REPORT {tab} ITEM
          </Text>
          <View style={styles.inputRow}><Text style={styles.label}>Item:</Text><TextInput style={styles.input} value={form.item} onChangeText={t => setForm(f => ({ ...f, item: t }))} /></View>
          <View style={styles.inputRow}><Text style={styles.label}>Details:</Text><TextInput style={styles.input} value={form.details} onChangeText={t => setForm(f => ({ ...f, details: t }))} /></View>
          <View style={styles.inputRow}><Text style={styles.label}>Place:</Text><TextInput style={styles.input} value={form.place} onChangeText={t => setForm(f => ({ ...f, place: t }))} /></View>
          <View style={styles.inputRow}><Text style={styles.label}>Time:</Text><TextInput style={styles.input} value={form.time} onChangeText={t => setForm(f => ({ ...f, time: t }))} /></View>
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.postBtn} onPress={handlePost}><Text style={styles.postText}>POST</Text></TouchableOpacity>
            <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel}><Text style={styles.cancelText}>CANCEL</Text></TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  logoContainer: {
    position: 'absolute',
    left: 16,
    top: 0,
    zIndex: 10,
  },
  titleContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 8,
    marginRight: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#092f75ff',
  },
  bgContainer: {
    flex: 1,
    backgroundColor: '#F3F1F8',
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: 50,
  },
  headerRow: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 16,
  },
  claimitBtn: {
    backgroundColor: '#ffffffff',
    color: '#154988',
    fontWeight: 'bold',
    fontSize: 50,
    paddingHorizontal: 24,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#fff',
    overflow: 'hidden',
    marginTop: 4,
  },
  centered: {
    alignItems: 'center',
    width: '100%',
  },
  reportTitle: {
    color: '#092f75ff',
    fontSize: 30,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 32,
    marginTop: 0
  },
  reportLostTitle: {
    color: '#092f75ff',
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 24,
    marginTop: 16,
  },
  reportFoundTitle: {
    color: '#092f75ff',
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 24,
    marginTop: 16,
  },
  tabBtn: {
    marginVertical: 12,
    backgroundColor: '#092f75ff',
    borderRadius: 8,
    minWidth: 120,
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 18,
  },
  tabText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  divider: {
    width: '80%',
    height: 2,
    backgroundColor: '#e6e6e6',
    marginVertical: 8,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    width: '80%',
    justifyContent: 'flex-start',
  },
  label: {
    color: '#092f75ff',
    fontSize: 18,
    fontWeight: 'bold',
    width: 80,
  },
  input: {
    backgroundColor: '#ffffff', // white input like other nav pages
    color: '#000000ff',
    borderRadius: 8,
    padding: 8,
    flex: 1,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e6e6e6',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '80%',
    marginTop: 24,
  },
  postBtn: {
    backgroundColor: '#092f75ff',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 18,
    minWidth: 100,
    alignItems: 'center',
  },
  postText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  cancelBtn: {
    backgroundColor: '#092f75ff',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 18,
    minWidth: 100,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#092f75ff',
  },
  cancelText: {
    color: '#ffffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

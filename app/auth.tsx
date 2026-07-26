import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export default function AuthScreen() {
  const [name, setName] = useState('');

  const handleLogin = async () => {
    if (name.trim()) {
      await AsyncStorage.setItem('userName', name);
      router.replace('/'); // يروح للواجهة الرئيسية بعد ما يكتب اسمه
    }
  };

  return (
    <LinearGradient colors={['#1e1b4b', '#0f172a']} style={styles.container}>
      <MaterialCommunityIcons name="book-open-page-variant" size={100} color="#fbbf24" style={{marginBottom: 20}} />
      <Text style={styles.title}>يقين الإيمان</Text>
      <Text style={styles.subtitle}>أهلاً بك.. ما هو اسمك؟</Text>

      <TextInput
        style={styles.input}
        placeholder="اكتب اسمك هنا..."
        placeholderTextColor="#94a3b8"
        value={name}
        onChangeText={setName}
      />

      <TouchableOpacity style={styles.btn} onPress={handleLogin}>
        <Text style={styles.btnText}>دخول التطبيق</Text>
      </TouchableOpacity>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#fff', marginBottom: 10 },
  subtitle: { fontSize: 18, color: '#cbd5e1', marginBottom: 40 },
  input: { width: '100%', height: 60, backgroundColor: '#1e293b', borderRadius: 15, paddingHorizontal: 20, fontSize: 18, color: '#fff', borderWidth: 1, borderColor: '#334155', marginBottom: 20, textAlign: 'right' },
  btn: { width: '100%', height: 60, backgroundColor: '#10b981', borderRadius: 15, justifyContent: 'center', alignItems: 'center', elevation: 5 },
  btnText: { fontSize: 20, fontWeight: 'bold', color: '#fff' }
});
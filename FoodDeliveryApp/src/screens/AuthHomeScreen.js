import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';

function AuthHomeScreen() {
  const { user, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await logout();
    } catch (error) {
      // The local token is cleared even if the network is unavailable.
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.brand}><Text style={styles.brandIcon}>🍊</Text><Text style={styles.brandName}>MunchMate</Text></View>
      <View style={styles.card}>
        <Text style={styles.emoji}>👋</Text>
        <Text style={styles.title}>You’re signed in, {user?.name}!</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <Text style={styles.note}>Your account is ready. Food browsing and ordering are coming in the next module.</Text>
      </View>
      <Pressable accessibilityRole="button" disabled={isLoggingOut} onPress={handleLogout} style={styles.logout}>
        {isLoggingOut ? <ActivityIndicator color="#E86524" /> : <Text style={styles.logoutText}>Log out</Text>}
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF9F3', paddingHorizontal: 24, paddingTop: 12 },
  brand: { flexDirection: 'row', alignItems: 'center' },
  brandIcon: { fontSize: 24, marginRight: 7 },
  brandName: { color: '#30251F', fontSize: 18, fontWeight: '800' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    marginTop: 30,
    borderWidth: 1,
    borderColor: '#F2E7DD',
  },
  emoji: { fontSize: 36, marginBottom: 12 },
  title: { color: '#29221D', fontSize: 24, lineHeight: 31, fontWeight: '800' },
  email: { color: '#E86524', fontSize: 14, fontWeight: '700', marginTop: 8 },
  note: { color: '#857970', fontSize: 14, lineHeight: 21, marginTop: 20 },
  logout: {
    height: 54,
    borderWidth: 1,
    borderColor: '#F27735',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 'auto',
    marginBottom: 18,
  },
  logoutText: { color: '#E86524', fontSize: 15, fontWeight: '800' },
});

export default AuthHomeScreen;

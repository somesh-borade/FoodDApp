import React, { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AuthButton from '../components/AuthButton';
import AuthField from '../components/AuthField';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/apiClient';

function ProfileScreen({ navigation }) {
  const { user, updateProfile, logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [isSaving, setIsSaving] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  async function saveProfile() {
    setMessage('');
    setErrorMessage('');
    if (name.trim().length < 2) {
      setErrorMessage('Name must have at least 2 characters.');
      return;
    }
    if (!email.trim().includes('@')) {
      setErrorMessage('Enter a valid email address.');
      return;
    }

    setIsSaving(true);
    try {
      const savedUser = await updateProfile(name.trim(), email.trim());
      setName(savedUser.name);
      setEmail(savedUser.email);
      setIsEditing(false);
      setMessage('Profile updated.');
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await logout();
    } catch (error) {
      // Local session is cleared even when the server cannot be reached.
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Pressable onPress={() => navigation.goBack()} style={styles.backButton}><Text style={styles.backText}>‹</Text></Pressable>
          <View><Text style={styles.title}>My profile</Text><Text style={styles.subtitle}>Your account and saved details</Text></View>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{(user?.name || 'U').charAt(0).toUpperCase()}</Text></View>
          <View style={styles.profileCopy}>
            <Text style={styles.profileName}>{user?.name}</Text>
            <Text style={styles.profileEmail}>{user?.email}</Text>
            <Text style={styles.memberLabel}>{user?.role === 'admin' ? 'Admin account' : 'MunchMate member'}</Text>
          </View>
          {!isEditing && <Pressable accessibilityRole="button" onPress={() => { setMessage(''); setErrorMessage(''); setIsEditing(true); }} style={styles.editLink}><Text style={styles.editText}>Edit</Text></Pressable>}
        </View>

        {isEditing && (
          <View style={styles.editCard}>
            <Text style={styles.sectionTitle}>Edit profile</Text>
            <AuthField label="Name" value={name} onChangeText={setName} placeholder="Your name" autoCapitalize="words" />
            <AuthField label="Email address" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" />
            <View style={styles.editActions}>
              <Pressable onPress={() => { setIsEditing(false); setName(user?.name || ''); setEmail(user?.email || ''); }} style={styles.cancelEdit}><Text style={styles.cancelEditText}>Cancel</Text></Pressable>
              <View style={styles.saveButton}><AuthButton title="Save" loading={isSaving} onPress={saveProfile} /></View>
            </View>
          </View>
        )}

        {!!message && <Text style={styles.success}>{message}</Text>}
        {!!errorMessage && <Text accessibilityRole="alert" style={styles.error}>{errorMessage}</Text>}

        <Text style={styles.sectionTitle}>Account settings</Text>
        <Pressable onPress={() => navigation.navigate('ManageAddresses')} style={styles.menuCard}>
          <View style={styles.menuIcon}><Text style={styles.menuEmoji}>📍</Text></View>
          <View style={styles.menuCopy}><Text style={styles.menuTitle}>Saved addresses</Text><Text style={styles.menuSubtitle}>Add, edit, or remove delivery addresses</Text></View>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
        <Pressable onPress={() => navigation.navigate('ChangePassword')} style={styles.menuCard}>
          <View style={styles.menuIcon}><Text style={styles.menuEmoji}>🔒</Text></View>
          <View style={styles.menuCopy}><Text style={styles.menuTitle}>Change password</Text><Text style={styles.menuSubtitle}>Keep your account secure</Text></View>
          <Text style={styles.chevron}>›</Text>
        </Pressable>

        <Pressable disabled={isLoggingOut} onPress={handleLogout} style={styles.logoutButton}>
          {isLoggingOut ? <ActivityIndicator color="#A43F33" /> : <Text style={styles.logoutText}>Log out</Text>}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFF9F3' },
  content: { paddingHorizontal: 21, paddingBottom: 27 },
  header: { flexDirection: 'row', alignItems: 'center', paddingTop: 8, paddingBottom: 18 },
  backButton: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  backText: { color: '#47372E', fontSize: 34, lineHeight: 37, marginTop: -3 },
  title: { color: '#29221D', fontSize: 23, fontWeight: '800' },
  subtitle: { color: '#8A7B71', fontSize: 11, marginTop: 2 },
  profileCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F1E8E0', borderRadius: 18, padding: 15 },
  avatar: { width: 57, height: 57, borderRadius: 29, backgroundColor: '#FCE4D4', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#C95822', fontSize: 23, fontWeight: '800' },
  profileCopy: { flex: 1, minWidth: 0, marginLeft: 12 },
  profileName: { color: '#30251F', fontSize: 15, fontWeight: '800' },
  profileEmail: { color: '#82766E', fontSize: 11, marginTop: 4 },
  memberLabel: { color: '#E86524', fontSize: 9, fontWeight: '700', marginTop: 6 },
  editLink: { padding: 7 },
  editText: { color: '#E86524', fontSize: 12, fontWeight: '800' },
  editCard: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F1E8E0', borderRadius: 17, padding: 15, marginTop: 13 },
  sectionTitle: { color: '#30251F', fontSize: 15, fontWeight: '800', marginTop: 24, marginBottom: 11 },
  editActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end' },
  cancelEdit: { paddingHorizontal: 13, paddingVertical: 10, marginRight: 8 },
  cancelEditText: { color: '#82766E', fontSize: 12, fontWeight: '700' },
  saveButton: { width: 105 },
  success: { color: '#367A45', fontSize: 12, marginTop: 10 },
  error: { color: '#A43F33', fontSize: 12, lineHeight: 17, marginTop: 10 },
  menuCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F1E8E0', borderRadius: 16, padding: 12, marginBottom: 9 },
  menuIcon: { width: 41, height: 41, borderRadius: 13, backgroundColor: '#FFF1E7', alignItems: 'center', justifyContent: 'center' },
  menuEmoji: { fontSize: 19 },
  menuCopy: { flex: 1, marginLeft: 11 },
  menuTitle: { color: '#30251F', fontSize: 12, fontWeight: '800' },
  menuSubtitle: { color: '#91847B', fontSize: 10, marginTop: 4 },
  chevron: { color: '#B4A69C', fontSize: 23, marginLeft: 5 },
  logoutButton: { height: 50, borderRadius: 15, borderWidth: 1, borderColor: '#E7C5BF', alignItems: 'center', justifyContent: 'center', marginTop: 22 },
  logoutText: { color: '#A43F33', fontSize: 13, fontWeight: '800' },
});

export default ProfileScreen;

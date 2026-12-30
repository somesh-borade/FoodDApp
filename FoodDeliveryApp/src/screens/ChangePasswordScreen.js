import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AuthButton from '../components/AuthButton';
import AuthField from '../components/AuthField';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/apiClient';

function ChangePasswordScreen({ navigation }) {
  const { changePassword } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  async function savePassword() {
    setErrorMessage('');
    if (!currentPassword) {
      setErrorMessage('Enter your current password.');
      return;
    }
    if (newPassword.length < 8) {
      setErrorMessage('New password must have at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('The new passwords do not match.');
      return;
    }

    setIsSaving(true);
    try {
      await changePassword(currentPassword, newPassword);
      navigation.goBack();
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Pressable onPress={() => navigation.goBack()} style={styles.backButton}><Text style={styles.backText}>‹</Text></Pressable>
            <View><Text style={styles.title}>Change password</Text><Text style={styles.subtitle}>Choose a password you do not use elsewhere.</Text></View>
          </View>
          <View style={styles.card}>
            <AuthField label="Current password" value={currentPassword} onChangeText={setCurrentPassword} placeholder="Enter current password" secureTextEntry autoComplete="current-password" />
            <AuthField label="New password" value={newPassword} onChangeText={setNewPassword} placeholder="At least 8 characters" secureTextEntry autoComplete="new-password" />
            <AuthField label="Confirm new password" value={confirmPassword} onChangeText={setConfirmPassword} placeholder="Type new password again" secureTextEntry autoComplete="new-password" />
            {!!errorMessage && <Text accessibilityRole="alert" style={styles.error}>{errorMessage}</Text>}
            <AuthButton title="Update password" loading={isSaving} onPress={savePassword} />
          </View>
          <Text style={styles.note}>Changing your password signs out other sessions. This device will stay signed in.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFF9F3' },
  flex: { flex: 1 },
  content: { paddingHorizontal: 21, paddingTop: 8, paddingBottom: 25 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  backButton: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  backText: { color: '#47372E', fontSize: 34, lineHeight: 37, marginTop: -3 },
  title: { color: '#29221D', fontSize: 20, fontWeight: '800' },
  subtitle: { color: '#8A7B71', fontSize: 10, marginTop: 3, maxWidth: 245 },
  card: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F1E8E0', borderRadius: 17, padding: 15 },
  error: { color: '#A43F33', fontSize: 12, lineHeight: 17, marginBottom: 8 },
  note: { color: '#978980', fontSize: 11, lineHeight: 16, marginTop: 13, marginHorizontal: 2 },
});

export default ChangePasswordScreen;

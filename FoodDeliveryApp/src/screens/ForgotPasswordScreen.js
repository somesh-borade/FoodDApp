import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AuthButton from '../components/AuthButton';
import AuthField from '../components/AuthField';
import apiClient, { getErrorMessage } from '../services/apiClient';

function ForgotPasswordScreen({ navigation, route }) {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function requestCode() {
    setErrorMessage('');
    setMessage('');
    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Enter a valid email address.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await apiClient.post('/auth/forgot-password', { email: email.trim() });
      setMessage(response.data.message);
      setCodeSent(true);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function resetPassword() {
    setErrorMessage('');
    setMessage('');
    if (!/^\d{6}$/.test(code)) {
      setErrorMessage('Enter the 6-digit code from your email.');
      return;
    }
    if (password.length < 8) {
      setErrorMessage('Choose a password with at least 8 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await apiClient.post('/auth/reset-password', {
        email: email.trim(),
        code,
        password,
      });
      setMessage(response.data.message);
      setTimeout(() => navigation.replace(route.params?.loginScreen || 'Login'), 1200);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Pressable onPress={() => navigation.goBack()} style={styles.back}><Text style={styles.backText}>← Back to login</Text></Pressable>
          <Text style={styles.logo}>🔑</Text>
          <Text style={styles.title}>Reset your password</Text>
          <Text style={styles.subtitle}>We’ll email you a one-time code to set a new password.</Text>

          <View style={styles.form}>
            <AuthField label="Email address" value={email} onChangeText={setEmail} keyboardType="email-address" placeholder="you@example.com" editable={!codeSent} />
            {!codeSent ? (
              <AuthButton title="Send reset code" loading={isSubmitting} onPress={requestCode} />
            ) : (
              <>
                <AuthField label="6-digit reset code" value={code} onChangeText={setCode} keyboardType="number-pad" placeholder="Enter the email code" maxLength={6} />
                <AuthField label="New password" value={password} onChangeText={setPassword} placeholder="At least 8 characters" secureTextEntry />
                {!!message && <Text style={styles.success}>{message}</Text>}
                <Pressable onPress={requestCode} disabled={isSubmitting} style={styles.resend}>
                  <Text style={styles.resendText}>Send another code</Text>
                </Pressable>
                <AuthButton title="Update password" loading={isSubmitting} onPress={resetPassword} />
              </>
            )}
            {!!errorMessage && <Text accessibilityRole="alert" style={styles.error}>{errorMessage}</Text>}
            {!codeSent && !!message && <Text style={styles.success}>{message}</Text>}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFF9F3' },
  flex: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 26, paddingTop: 12, paddingBottom: 28 },
  back: { paddingVertical: 7, alignSelf: 'flex-start' },
  backText: { color: '#75665B', fontSize: 14, fontWeight: '600' },
  logo: { fontSize: 32, marginTop: 20, marginBottom: 16 },
  title: { color: '#29221D', fontSize: 29, fontWeight: '800' },
  subtitle: { color: '#857970', fontSize: 14, lineHeight: 21, marginTop: 8 },
  form: { marginTop: 30 },
  error: { color: '#B83225', fontSize: 13, marginTop: 10, lineHeight: 19 },
  success: { color: '#367A45', fontSize: 13, marginTop: 10, lineHeight: 19 },
  resend: { alignSelf: 'flex-end', paddingVertical: 5 },
  resendText: { color: '#E86524', fontSize: 13, fontWeight: '700' },
});

export default ForgotPasswordScreen;

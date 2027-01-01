import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AuthButton from '../components/AuthButton';
import AuthField from '../components/AuthField';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/apiClient';

function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleLogin() {
    setErrorMessage('');
    if (!email.trim() || !password) {
      setErrorMessage('Enter your email and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      await login(email.trim(), password);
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
          <Text style={styles.logo}>🍊</Text>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Log in to pick up where the good food is.</Text>

          <View style={styles.form}>
            <AuthField label="Email address" value={email} onChangeText={setEmail} keyboardType="email-address" placeholder="you@example.com" autoComplete="email" />
            <AuthField label="Password" value={password} onChangeText={setPassword} placeholder="Enter your password" secureTextEntry autoComplete="password" />
            <Pressable onPress={() => navigation.navigate('ForgotPassword')} style={styles.forgotLink}>
              <Text style={styles.link}>Forgot password?</Text>
            </Pressable>
            {!!errorMessage && <Text accessibilityRole="alert" style={styles.error}>{errorMessage}</Text>}
            <AuthButton title="Log in" loading={isSubmitting} onPress={handleLogin} />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>New to MunchMate? </Text>
            <Pressable onPress={() => navigation.navigate('Register')}><Text style={styles.link}>Create an account</Text></Pressable>
          </View>
          <Pressable onPress={() => navigation.navigate('AdminLogin')} style={styles.adminLink}><Text style={styles.link}>Admin sign in</Text></Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFF9F3' },
  flex: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 26, paddingTop: 34, paddingBottom: 26 },
  logo: { fontSize: 34, marginBottom: 20 },
  title: { color: '#29221D', fontSize: 30, fontWeight: '800' },
  subtitle: { color: '#857970', fontSize: 15, lineHeight: 22, marginTop: 8 },
  form: { marginTop: 35 },
  forgotLink: { alignSelf: 'flex-end', marginTop: -4, marginBottom: 12, paddingVertical: 5 },
  link: { color: '#E86524', fontSize: 14, fontWeight: '700' },
  error: { color: '#B83225', fontSize: 13, marginBottom: 10, lineHeight: 19 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 'auto', paddingTop: 30 },
  footerText: { color: '#857970', fontSize: 14 },
  adminLink: { alignSelf: 'center', padding: 12, marginTop: 8 },
});

export default LoginScreen;

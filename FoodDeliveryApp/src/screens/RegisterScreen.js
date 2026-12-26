import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AuthButton from '../components/AuthButton';
import AuthField from '../components/AuthField';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/apiClient';

function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleRegister() {
    setErrorMessage('');
    if (name.trim().length < 2) {
      setErrorMessage('Enter your name (at least 2 characters).');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setErrorMessage('Choose a password with at least 8 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      await register(name.trim(), email.trim(), password);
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
          <Pressable onPress={() => navigation.goBack()} style={styles.back}><Text style={styles.backText}>← Back</Text></Pressable>
          <Text style={styles.logo}>🍊</Text>
          <Text style={styles.title}>Create your account</Text>
          <Text style={styles.subtitle}>Good meals are even better when they’re easy to find.</Text>

          <View style={styles.form}>
            <AuthField label="Your name" value={name} onChangeText={setName} placeholder="Full name" autoCapitalize="words" autoComplete="name" />
            <AuthField label="Email address" value={email} onChangeText={setEmail} keyboardType="email-address" placeholder="you@example.com" autoComplete="email" />
            <AuthField label="Password" value={password} onChangeText={setPassword} placeholder="At least 8 characters" secureTextEntry autoComplete="new-password" />
            {!!errorMessage && <Text accessibilityRole="alert" style={styles.error}>{errorMessage}</Text>}
            <AuthButton title="Create account" loading={isSubmitting} onPress={handleRegister} />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <Pressable onPress={() => navigation.navigate('Login')}><Text style={styles.link}>Log in</Text></Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFF9F3' },
  flex: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 26, paddingTop: 12, paddingBottom: 26 },
  back: { paddingVertical: 7, alignSelf: 'flex-start' },
  backText: { color: '#75665B', fontSize: 14, fontWeight: '600' },
  logo: { fontSize: 32, marginTop: 10, marginBottom: 15 },
  title: { color: '#29221D', fontSize: 29, fontWeight: '800' },
  subtitle: { color: '#857970', fontSize: 14, lineHeight: 21, marginTop: 7 },
  form: { marginTop: 24 },
  error: { color: '#B83225', fontSize: 13, marginBottom: 10, lineHeight: 19 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 'auto', paddingTop: 24 },
  footerText: { color: '#857970', fontSize: 14 },
  link: { color: '#E86524', fontSize: 14, fontWeight: '700' },
});

export default RegisterScreen;

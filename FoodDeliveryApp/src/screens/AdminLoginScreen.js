import React, { useState } from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import AuthButton from '../components/AuthButton';
import AuthField from '../components/AuthField';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/apiClient';

export default function AdminLoginScreen({ navigation }) {
  const { adminLogin } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function signIn() {
    setMessage('');
    if (!email.trim() || !password) return setMessage('Enter your email and password.');
    setLoading(true);
    try { await adminLogin(email.trim(), password); }
    catch (error) { setMessage(getErrorMessage(error)); }
    finally { setLoading(false); }
  }

  return <SafeAreaView style={styles.page}><ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
    <Text style={styles.badge}>FOODDAPP ADMIN</Text><Text style={styles.title}>Admin sign in</Text>
    <Text style={styles.subtitle}>Use your administrator account to manage the app.</Text>
    <View style={styles.form}><AuthField label="Email address" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
      <AuthField label="Password" value={password} onChangeText={setPassword} secureTextEntry />
      <Pressable onPress={() => navigation.navigate('ForgotPassword', { loginScreen: 'AdminLogin' })} style={styles.forgot}><Text style={styles.forgotText}>Forgot admin password?</Text></Pressable>
      {!!message && <Text style={styles.error}>{message}</Text>}<AuthButton title="Sign in" loading={loading} onPress={signIn} />
    </View>
  </ScrollView></SafeAreaView>;
}

const styles = StyleSheet.create({ page: { flex: 1, backgroundColor: '#FFF9F3' }, content: { padding: 26, paddingTop: 70 }, badge: { color: '#E86524', fontWeight: '800', letterSpacing: 1 }, title: { color: '#29221D', fontSize: 30, fontWeight: '800', marginTop: 14 }, subtitle: { color: '#857970', marginTop: 8, lineHeight: 22 }, form: { marginTop: 30 }, forgot: { alignSelf: 'flex-end', paddingVertical: 8, marginTop: -4, marginBottom: 8 }, forgotText: { color: '#E86524', fontSize: 13, fontWeight: '700' }, error: { color: '#B83225', marginBottom: 12 }, });

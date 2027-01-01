import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import apiClient, { getErrorMessage } from '../services/apiClient';

export default function AdminUsersScreen({ navigation }) {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState('');
  const [message, setMessage] = useState('');
  const loadUsers = useCallback(async () => {
    try { setMessage(''); const response = await apiClient.get('/admin/users'); setUsers(response.data.users || []); }
    catch (error) { setMessage(getErrorMessage(error)); }
    finally { setLoading(false); }
  }, []);
  useFocusEffect(useCallback(() => { loadUsers(); }, [loadUsers]));

  function toggleUser(account) {
    const nextActive = !account.isActive;
    Alert.alert(nextActive ? 'Activate account?' : 'Deactivate account?', `${account.name} will ${nextActive ? 'be able to' : 'no longer be able to'} sign in.`, [
      { text: 'Back', style: 'cancel' }, { text: 'Confirm', onPress: async () => {
        setWorkingId(account._id); setMessage('');
        try { await apiClient.patch(`/admin/users/${account._id}/status`, { isActive: nextActive }); await loadUsers(); }
        catch (error) { setMessage(getErrorMessage(error)); }
        finally { setWorkingId(''); }
      } },
    ]);
  }

  return <SafeAreaView style={styles.page}><ScrollView contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={loading} onRefresh={loadUsers} tintColor="#F27735" />}>
    <Pressable onPress={() => navigation.goBack()} style={styles.back}><Text style={styles.backText}>‹ Dashboard</Text></Pressable><Text style={styles.kicker}>ADMIN</Text><Text style={styles.title}>Users</Text><Text style={styles.subtitle}>Manage customer and administrator access.</Text>
    {!!message && <Text style={styles.error}>{message}</Text>}
    {loading && users.length === 0 ? <ActivityIndicator size="large" color="#F27735" /> : users.length === 0 ? <Text style={styles.empty}>No accounts found.</Text> : users.map(account => <View key={account._id} style={styles.card}><View style={styles.details}><Text style={styles.name}>{account.name}</Text><Text style={styles.email}>{account.email}</Text><Text style={styles.role}>{account.role} · {account.isActive ? 'Active' : 'Deactivated'}</Text></View>
      {String(user?._id) !== account._id && <Pressable disabled={workingId === account._id} onPress={() => toggleUser(account)} style={[styles.button, account.isActive ? styles.deactivate : styles.activate]}><Text style={[styles.buttonText, account.isActive ? styles.deactivateText : styles.activateText]}>{workingId === account._id ? 'Saving…' : account.isActive ? 'Deactivate' : 'Activate'}</Text></Pressable>}
    </View>)}
  </ScrollView></SafeAreaView>;
}

const styles = StyleSheet.create({ page: { flex: 1, backgroundColor: '#FFF9F3' }, content: { padding: 20, paddingBottom: 40 }, back: { alignSelf: 'flex-start', marginBottom: 8 }, backText: { color: '#E86524', fontWeight: '700' }, kicker: { color: '#E86524', fontSize: 11, fontWeight: '800', letterSpacing: 1 }, title: { color: '#29221D', fontSize: 28, fontWeight: '800', marginTop: 4 }, subtitle: { color: '#857970', marginTop: 5, marginBottom: 18 }, card: { backgroundColor: '#FFFFFF', borderRadius: 15, padding: 15, marginBottom: 10, flexDirection: 'row', alignItems: 'center' }, details: { flex: 1, paddingRight: 7 }, name: { color: '#29221D', fontWeight: '700', fontSize: 15 }, email: { color: '#857970', fontSize: 12, marginTop: 4 }, role: { color: '#E86524', fontSize: 11, fontWeight: '700', marginTop: 5, textTransform: 'capitalize' }, button: { borderRadius: 9, paddingVertical: 9, paddingHorizontal: 10 }, deactivate: { backgroundColor: '#FFF0E5' }, activate: { backgroundColor: '#E7F5E9' }, buttonText: { fontWeight: '700', fontSize: 12 }, deactivateText: { color: '#B83225' }, activateText: { color: '#27733A' }, empty: { color: '#857970', textAlign: 'center', marginTop: 35 }, error: { color: '#B83225', marginBottom: 12 }, });

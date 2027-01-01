import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import apiClient, { getErrorMessage } from '../services/apiClient';

const sections = [
  { title: 'Categories', type: 'categories', hint: 'Food groups and labels' },
  { title: 'Restaurants', type: 'restaurants', hint: 'Restaurant details and availability' },
  { title: 'Food menu', type: 'foods', hint: 'Prices, photos and menu items' },
];

export default function AdminDashboardScreen({ navigation }) {
  const { user, logout } = useAuth();
  const [data, setData] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    try { setMessage(''); const response = await apiClient.get('/admin/dashboard'); setData(response.data); }
    catch (error) { setMessage(getErrorMessage(error)); }
    finally { setLoading(false); }
  }, []);
  useFocusEffect(useCallback(() => { loadDashboard(); }, [loadDashboard]));

  const counts = data?.counts || {};
  return <SafeAreaView style={styles.page}><ScrollView contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={loading} onRefresh={loadDashboard} tintColor="#F27735" />}>
    <View style={styles.header}><View><Text style={styles.kicker}>FOODDAPP ADMIN</Text><Text style={styles.title}>Dashboard</Text><Text style={styles.subtitle}>Hi, {user?.name || 'Admin'}</Text></View><Pressable onPress={logout} style={styles.logout}><Text style={styles.logoutText}>Log out</Text></Pressable></View>
    {!!message && <Text style={styles.error}>{message}</Text>}
    {loading && !data ? <ActivityIndicator size="large" color="#F27735" /> : <>
      <Text style={styles.sectionTitle}>Overview</Text><View style={styles.stats}>{[['Users', counts.users], ['Restaurants', counts.restaurants], ['Food items', counts.foods], ['Categories', counts.categories], ['Open orders', counts.pendingOrders]].map(([label, value]) => <View key={label} style={styles.stat}><Text style={styles.statValue}>{value ?? 0}</Text><Text style={styles.statLabel}>{label}</Text></View>)}</View>
      <Text style={styles.sectionTitle}>Manage catalog</Text>{sections.map(item => <Pressable key={item.type} onPress={() => navigation.navigate('AdminCatalog', { type: item.type })} style={styles.row}><View><Text style={styles.rowTitle}>{item.title}</Text><Text style={styles.rowHint}>{item.hint}</Text></View><Text style={styles.arrow}>›</Text></Pressable>)}
      <Pressable onPress={() => navigation.navigate('AdminOrders')} style={styles.row}><View><Text style={styles.rowTitle}>Orders</Text><Text style={styles.rowHint}>Review orders and update their status</Text></View><Text style={styles.arrow}>›</Text></Pressable>
      <Pressable onPress={() => navigation.navigate('AdminUsers')} style={styles.row}><View><Text style={styles.rowTitle}>Users</Text><Text style={styles.rowHint}>View accounts and manage access</Text></View><Text style={styles.arrow}>›</Text></Pressable>
      <Pressable onPress={() => navigation.navigate('AdminChangePassword')} style={styles.row}><View><Text style={styles.rowTitle}>Change password</Text><Text style={styles.rowHint}>Update your administrator password</Text></View><Text style={styles.arrow}>›</Text></Pressable>
      <Text style={styles.sectionTitle}>Recent orders</Text>{(data?.recentOrders || []).length === 0 ? <Text style={styles.empty}>No orders yet.</Text> : data.recentOrders.map(order => <View key={order._id} style={styles.order}><Text style={styles.rowTitle}>{order.orderNumber || 'Order'} · ₹{order.total}</Text><Text style={styles.rowHint}>{order.user?.name || 'Customer'} · {String(order.status).replaceAll('_', ' ')}</Text></View>)}
    </>}
  </ScrollView></SafeAreaView>;
}

const styles = StyleSheet.create({ page: { flex: 1, backgroundColor: '#FFF9F3' }, content: { padding: 20, paddingBottom: 40 }, header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }, kicker: { color: '#E86524', fontSize: 11, fontWeight: '800', letterSpacing: 1 }, title: { color: '#29221D', fontSize: 28, fontWeight: '800', marginTop: 4 }, subtitle: { color: '#857970', marginTop: 3 }, logout: { backgroundColor: '#FFF0E5', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12 }, logoutText: { color: '#D6531C', fontWeight: '700' }, sectionTitle: { color: '#29221D', fontWeight: '800', fontSize: 19, marginTop: 15, marginBottom: 12 }, stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 }, stat: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 15, minWidth: '30%', flexGrow: 1 }, statValue: { color: '#E86524', fontSize: 23, fontWeight: '800' }, statLabel: { color: '#857970', fontSize: 12, marginTop: 4 }, row: { backgroundColor: '#FFFFFF', borderRadius: 15, padding: 16, marginBottom: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, rowTitle: { color: '#29221D', fontWeight: '700', fontSize: 15 }, rowHint: { color: '#857970', marginTop: 4, fontSize: 12 }, arrow: { color: '#E86524', fontSize: 27 }, order: { backgroundColor: '#FFFFFF', borderRadius: 14, padding: 15, marginBottom: 9 }, empty: { color: '#857970' }, error: { color: '#B83225', marginBottom: 12 }, });

import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import apiClient, { getErrorMessage } from '../services/apiClient';

const statuses = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];

export default function AdminOrdersScreen({ navigation }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState('');
  const [message, setMessage] = useState('');
  const loadOrders = useCallback(async () => {
    try { setMessage(''); const response = await apiClient.get('/admin/orders'); setOrders(response.data.orders || []); }
    catch (error) { setMessage(getErrorMessage(error)); }
    finally { setLoading(false); }
  }, []);
  useFocusEffect(useCallback(() => { loadOrders(); }, [loadOrders]));

  async function changeStatus(order, status) {
    setWorkingId(order._id); setMessage('');
    try { await apiClient.patch(`/admin/orders/${order._id}/status`, { status }); await loadOrders(); }
    catch (error) { setMessage(getErrorMessage(error)); }
    finally { setWorkingId(''); }
  }

  return <SafeAreaView style={styles.page}><ScrollView contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={loading} onRefresh={loadOrders} tintColor="#F27735" />}>
    <Pressable onPress={() => navigation.goBack()} style={styles.back}><Text style={styles.backText}>‹ Dashboard</Text></Pressable><Text style={styles.kicker}>ADMIN</Text><Text style={styles.title}>Orders</Text><Text style={styles.subtitle}>Update order progress and payment status.</Text>
    {!!message && <Text style={styles.error}>{message}</Text>}
    {loading && orders.length === 0 ? <ActivityIndicator size="large" color="#F27735" /> : orders.length === 0 ? <Text style={styles.empty}>No orders have been placed yet.</Text> : orders.map(order => <View key={order._id} style={styles.card}>
      <View style={styles.line}><Text style={styles.orderNo}>{order.orderNumber || 'Order'}</Text><Text style={styles.total}>₹{order.total}</Text></View>
      <Text style={styles.meta}>{order.user?.name || 'Customer'} · {order.user?.email || ''}</Text>
      <Text style={styles.meta}>{order.paymentMethod} · payment {order.paymentStatus}</Text>
      <View style={styles.statusLine}><Text style={styles.status}>Current: {String(order.status).replaceAll('_', ' ')}</Text>{workingId === order._id && <ActivityIndicator color="#F27735" />}</View>
      <Text style={styles.label}>Set status</Text><View style={styles.choices}>{statuses.map(status => <Pressable key={status} disabled={workingId === order._id || order.status === status} onPress={() => changeStatus(order, status)} style={[styles.choice, order.status === status && styles.selected]}><Text style={[styles.choiceText, order.status === status && styles.selectedText]}>{status.replaceAll('_', ' ')}</Text></Pressable>)}</View>
    </View>)}
  </ScrollView></SafeAreaView>;
}

const styles = StyleSheet.create({ page: { flex: 1, backgroundColor: '#FFF9F3' }, content: { padding: 20, paddingBottom: 40 }, back: { alignSelf: 'flex-start', marginBottom: 8 }, backText: { color: '#E86524', fontWeight: '700' }, kicker: { color: '#E86524', fontSize: 11, fontWeight: '800', letterSpacing: 1 }, title: { color: '#29221D', fontSize: 28, fontWeight: '800', marginTop: 4 }, subtitle: { color: '#857970', marginTop: 5, marginBottom: 18 }, card: { backgroundColor: '#FFFFFF', borderRadius: 15, padding: 15, marginBottom: 12 }, line: { flexDirection: 'row', justifyContent: 'space-between' }, orderNo: { color: '#29221D', fontWeight: '800', fontSize: 16 }, total: { color: '#E86524', fontWeight: '800' }, meta: { color: '#857970', fontSize: 12, marginTop: 6 }, statusLine: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 }, status: { color: '#29221D', fontWeight: '700', textTransform: 'capitalize' }, label: { color: '#51463F', fontSize: 12, fontWeight: '700', marginTop: 13, marginBottom: 8 }, choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 }, choice: { backgroundColor: '#FFF9F3', borderRadius: 8, paddingHorizontal: 9, paddingVertical: 7 }, selected: { backgroundColor: '#F27735' }, choiceText: { color: '#51463F', fontSize: 11, textTransform: 'capitalize' }, selectedText: { color: '#FFFFFF', fontWeight: '700' }, empty: { color: '#857970', textAlign: 'center', marginTop: 35 }, error: { color: '#B83225', marginBottom: 12 }, });

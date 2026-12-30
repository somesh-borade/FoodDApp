import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import apiClient, { getErrorMessage } from '../services/apiClient';

function OrdersScreen({ navigation }) {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const loadOrders = useCallback(async () => {
    setErrorMessage('');
    try {
      const response = await apiClient.get('/orders');
      setOrders(response.data.orders);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { loadOrders(); }, [loadOrders]));

  function refresh() {
    setIsRefreshing(true);
    loadOrders();
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.back}><Text style={styles.backText}>‹</Text></Pressable>
        <View><Text style={styles.title}>Your orders</Text><Text style={styles.subtitle}>Your meals and order updates</Text></View>
      </View>
      {isLoading ? <View style={styles.center}><ActivityIndicator size="large" color="#F27735" /></View> : errorMessage && !orders.length ? (
        <View style={styles.center}><Text style={styles.error}>{errorMessage}</Text><Pressable onPress={refresh} style={styles.retry}><Text style={styles.retryText}>Try again</Text></Pressable></View>
      ) : !orders.length ? (
        <View style={styles.center}><View style={styles.emptyIcon}><Text style={styles.emptyEmoji}>🧾</Text></View><Text style={styles.emptyTitle}>No orders yet</Text><Text style={styles.emptyText}>Your order history will appear here.</Text><Pressable onPress={() => navigation.navigate('Home')} style={styles.shopButton}><Text style={styles.shopText}>Explore food</Text></Pressable></View>
      ) : (
        <ScrollView contentContainerStyle={styles.list} refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={refresh} tintColor="#F27735" />}>
          {!!errorMessage && <Text style={styles.inlineError}>{errorMessage}</Text>}
          {orders.map(order => (
            <Pressable key={order._id} onPress={() => navigation.navigate('OrderDetails', { orderId: order._id })} style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.foodIcon}><Text style={styles.foodEmoji}>🍽️</Text></View>
                <View style={styles.orderHeading}><Text style={styles.orderNumber}>{order.orderNumber}</Text><Text style={styles.date}>{new Date(order.createdAt).toLocaleDateString()}</Text></View>
                <View style={[styles.badge, order.status === 'cancelled' && styles.cancelledBadge]}><Text style={[styles.badgeText, order.status === 'cancelled' && styles.cancelledText]}>{formatStatus(order.status)}</Text></View>
              </View>
              <Text numberOfLines={2} style={styles.items}>{order.items.map(item => `${item.quantity} × ${item.name}`).join('  ·  ')}</Text>
              <View style={styles.cardBottom}><Text style={styles.payment}>Cash on Delivery · {formatStatus(order.paymentStatus)}</Text><Text style={styles.total}>{formatPrice(order.total)}</Text></View>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function formatStatus(status) { const words = (status || 'pending').split('_').join(' '); return words.charAt(0).toUpperCase() + words.slice(1); }
function formatPrice(value) { return `₹${Number(value || 0).toFixed(0)}`; }

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFF9F3' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 17 },
  back: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  backText: { color: '#47372E', fontSize: 34, lineHeight: 37, marginTop: -3 },
  title: { color: '#29221D', fontSize: 23, fontWeight: '800' },
  subtitle: { color: '#8A7B71', fontSize: 11, marginTop: 2 },
  list: { paddingHorizontal: 20, paddingBottom: 24 },
  card: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F1E8E0', borderRadius: 17, padding: 14, marginBottom: 11 },
  cardTop: { flexDirection: 'row', alignItems: 'center' },
  foodIcon: { width: 39, height: 39, borderRadius: 13, backgroundColor: '#FCE4D4', alignItems: 'center', justifyContent: 'center' },
  foodEmoji: { fontSize: 19 },
  orderHeading: { flex: 1, marginLeft: 10 },
  orderNumber: { color: '#30251F', fontSize: 12, fontWeight: '800' },
  date: { color: '#978980', fontSize: 10, marginTop: 4 },
  badge: { backgroundColor: '#FFF1E2', borderRadius: 10, paddingHorizontal: 9, paddingVertical: 5 },
  badgeText: { color: '#A96020', fontSize: 9, fontWeight: '800' },
  cancelledBadge: { backgroundColor: '#F9E8E5' },
  cancelledText: { color: '#A43F33' },
  items: { color: '#6F6259', fontSize: 11, lineHeight: 17, marginTop: 13 },
  cardBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#F3EAE3' },
  payment: { color: '#91847B', fontSize: 10 },
  total: { color: '#E86524', fontSize: 14, fontWeight: '800' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  error: { color: '#A43F33', textAlign: 'center', fontSize: 13 },
  inlineError: { color: '#A43F33', fontSize: 11, marginBottom: 10 },
  retry: { padding: 12 },
  retryText: { color: '#E86524', fontWeight: '800' },
  emptyIcon: { width: 92, height: 92, borderRadius: 46, backgroundColor: '#FCE4D4', alignItems: 'center', justifyContent: 'center', marginBottom: 17 },
  emptyEmoji: { fontSize: 43 },
  emptyTitle: { color: '#30251F', fontSize: 17, fontWeight: '800' },
  emptyText: { color: '#8A7B71', fontSize: 12, marginTop: 6 },
  shopButton: { backgroundColor: '#F27735', borderRadius: 14, paddingHorizontal: 18, paddingVertical: 11, marginTop: 18 },
  shopText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
});

export default OrdersScreen;

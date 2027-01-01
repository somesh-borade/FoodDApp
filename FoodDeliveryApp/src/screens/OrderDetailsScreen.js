import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import apiClient, { getErrorMessage } from '../services/apiClient';
import AppDialog from '../components/AppDialog';

function OrderDetailsScreen({ navigation, route }) {
  const { orderId } = route.params;
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isWorking, setIsWorking] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadOrder() {
      try {
        const response = await apiClient.get(`/orders/${orderId}`);
        if (active) setOrder(response.data.order);
      } catch (error) {
        if (active) setErrorMessage(getErrorMessage(error));
      } finally {
        if (active) setIsLoading(false);
      }
    }
    loadOrder();
    return () => { active = false; };
  }, [orderId]);

  async function cancelOrder() {
    setIsWorking(true);
    setErrorMessage('');
    try {
      const response = await apiClient.patch(`/orders/${orderId}/cancel`);
      setOrder(response.data.order);
      setSuccessMessage('Your order was cancelled.');
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsWorking(false);
    }
  }

  async function reorder() {
    setIsWorking(true);
    setErrorMessage('');
    try {
      await apiClient.post(`/orders/${orderId}/reorder`);
      navigation.navigate('CustomerTabs', { screen: 'Cart' });
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsWorking(false);
    }
  }

  if (isLoading) return <SafeAreaView style={styles.safeArea}><View style={styles.center}><ActivityIndicator size="large" color="#F27735" /></View></SafeAreaView>;
  if (!order) return <SafeAreaView style={styles.safeArea}><View style={styles.center}><Text style={styles.error}>{errorMessage || 'Order not found.'}</Text></View></SafeAreaView>;

  const canCancel = ['pending', 'confirmed'].includes(order.status);
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}><Pressable onPress={() => navigation.goBack()} style={styles.back}><Text style={styles.backText}>‹</Text></Pressable><View><Text style={styles.title}>Order details</Text><Text style={styles.subtitle}>{order.orderNumber}</Text></View></View>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.statusCard}><Text style={styles.statusLabel}>ORDER STATUS</Text><Text style={styles.status}>{formatStatus(order.status)}</Text><Text style={styles.date}>{new Date(order.createdAt).toLocaleString()}</Text></View>
        <Text style={styles.sectionTitle}>Items</Text>
        <View style={styles.card}>
          {order.items.map((item, index) => (
            <View key={`${item.name}-${index}`} style={styles.itemRow}>
              {item.imageUrl ? <Image source={{ uri: item.imageUrl }} style={styles.itemImage} /> : <View style={[styles.itemImage, styles.imageFallback]}><Text>🍽️</Text></View>}
              <View style={styles.itemCopy}><Text style={styles.itemName}>{item.quantity} × {item.name}</Text><Text style={styles.unitPrice}>{formatPrice(item.unitPrice)} each</Text></View>
              <Text style={styles.lineTotal}>{formatPrice(item.lineTotal)}</Text>
            </View>
          ))}
          <View style={styles.divider} />
          <SummaryRow label="Subtotal" value={formatPrice(order.subtotal)} />
          <SummaryRow label="Delivery" value={formatPrice(order.deliveryFee)} />
          <SummaryRow label="Total" value={formatPrice(order.total)} strong />
        </View>
        <Text style={styles.sectionTitle}>Delivery address</Text>
        <View style={styles.card}><Text style={styles.addressName}>{order.address.fullName} · {order.address.phone}</Text><Text style={styles.addressText}>{order.address.addressLine1}{order.address.addressLine2 ? `, ${order.address.addressLine2}` : ''}</Text><Text style={styles.addressText}>{order.address.city}, {order.address.state} {order.address.postalCode}</Text></View>
        <Text style={styles.sectionTitle}>Payment</Text>
        <View style={styles.card}><SummaryRow label="Method" value="Cash on Delivery" /><SummaryRow label="Status" value={formatStatus(order.paymentStatus)} /></View>
        {!!errorMessage && <Text accessibilityRole="alert" style={styles.errorMessage}>{errorMessage}</Text>}
        {!!successMessage && <Text style={styles.success}>{successMessage}</Text>}
        <Pressable disabled={isWorking} onPress={reorder} style={styles.reorderButton}>{isWorking ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.reorderText}>Reorder these items</Text>}</Pressable>
        {canCancel && <Pressable disabled={isWorking} onPress={() => setShowCancelDialog(true)} style={styles.cancelButton}><Text style={styles.cancelText}>Cancel order</Text></Pressable>}
      </ScrollView>
      <AppDialog visible={showCancelDialog} title="Cancel this order?" message="You can cancel before preparation begins." confirmText="Cancel order" cancelText="Keep order" danger onConfirm={async () => { setShowCancelDialog(false); await cancelOrder(); }} onCancel={() => setShowCancelDialog(false)} />
    </SafeAreaView>
  );
}

function SummaryRow({ label, value, strong }) { return <View style={styles.summaryRow}><Text style={[styles.summaryLabel, strong && styles.strong]}>{label}</Text><Text style={[styles.summaryValue, strong && styles.total]}>{value}</Text></View>; }
function formatStatus(status) { const words = (status || 'pending').split('_').join(' '); return words.charAt(0).toUpperCase() + words.slice(1); }
function formatPrice(value) { return `₹${Number(value || 0).toFixed(0)}`; }

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFF9F3' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 17 },
  back: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  backText: { color: '#47372E', fontSize: 34, lineHeight: 37, marginTop: -3 },
  title: { color: '#29221D', fontSize: 22, fontWeight: '800' },
  subtitle: { color: '#8A7B71', fontSize: 10, marginTop: 2 },
  content: { paddingHorizontal: 20, paddingBottom: 25 },
  statusCard: { backgroundColor: '#FFF1E2', borderRadius: 16, padding: 15, marginBottom: 20 },
  statusLabel: { color: '#A96020', fontSize: 9, letterSpacing: 0.7, fontWeight: '800' },
  status: { color: '#8C4F18', fontSize: 16, fontWeight: '800', marginTop: 4 },
  date: { color: '#927762', fontSize: 10, marginTop: 5 },
  sectionTitle: { color: '#30251F', fontSize: 14, fontWeight: '800', marginBottom: 8 },
  card: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F1E8E0', borderRadius: 16, padding: 13, marginBottom: 17 },
  itemRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 5 },
  itemImage: { width: 43, height: 43, borderRadius: 10, backgroundColor: '#F5E9DE', alignItems: 'center', justifyContent: 'center' },
  imageFallback: { alignItems: 'center', justifyContent: 'center' },
  itemCopy: { flex: 1, marginHorizontal: 9 },
  itemName: { color: '#30251F', fontSize: 10, fontWeight: '700' },
  unitPrice: { color: '#91847B', fontSize: 9, marginTop: 4 },
  lineTotal: { color: '#5B4F47', fontSize: 10, fontWeight: '800' },
  divider: { height: 1, backgroundColor: '#F0E5DC', marginVertical: 8 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 5 },
  summaryLabel: { color: '#82766E', fontSize: 11 },
  summaryValue: { color: '#554840', fontSize: 11, fontWeight: '700' },
  strong: { color: '#30251F', fontSize: 13, fontWeight: '800' },
  total: { color: '#E86524', fontSize: 14, fontWeight: '800' },
  addressName: { color: '#30251F', fontSize: 11, fontWeight: '700' },
  addressText: { color: '#82766E', fontSize: 10, lineHeight: 15, marginTop: 4 },
  reorderButton: { height: 50, borderRadius: 15, backgroundColor: '#F27735', alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  reorderText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  cancelButton: { height: 46, borderRadius: 15, borderWidth: 1, borderColor: '#E7C5BF', alignItems: 'center', justifyContent: 'center', marginTop: 9 },
  cancelText: { color: '#A43F33', fontSize: 12, fontWeight: '800' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 25 },
  error: { color: '#A43F33', fontSize: 12, textAlign: 'center' },
  errorMessage: { color: '#A43F33', fontSize: 11, marginBottom: 8 },
  success: { color: '#367A45', fontSize: 11, marginBottom: 8 },
});

export default OrderDetailsScreen;

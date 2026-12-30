import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import apiClient, { getErrorMessage } from '../services/apiClient';

function PaymentScreen({ navigation, route }) {
  const { addressId } = route.params;
  const [summary, setSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let isCurrent = true;
    async function loadSummary() {
      try {
        const response = await apiClient.post('/checkout/summary', { addressId });
        if (isCurrent) setSummary(response.data);
      } catch (error) {
        if (isCurrent) setErrorMessage(getErrorMessage(error));
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }
    loadSummary();
    return () => { isCurrent = false; };
  }, [addressId]);

  async function placeOrder() {
    setErrorMessage('');
    setIsPlacingOrder(true);
    try {
      const response = await apiClient.post('/orders', { addressId, paymentMethod: 'COD' });
      navigation.replace('OrderConfirmation', { order: response.data.order });
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsPlacingOrder(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backButton}><Text style={styles.backText}>‹</Text></Pressable>
        <View><Text style={styles.title}>Payment</Text><Text style={styles.subtitle}>Choose how you’ll pay</Text></View>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.sectionTitle}>Payment method</Text>
        <View style={styles.paymentCard}>
          <View style={styles.cashIcon}><Text style={styles.cashIconText}>₹</Text></View>
          <View style={styles.paymentCopy}>
            <Text style={styles.paymentTitle}>Cash on Delivery</Text>
            <Text style={styles.paymentDescription}>Pay in cash when your order arrives.</Text>
          </View>
          <View style={styles.selectedMark}><Text style={styles.selectedCheck}>✓</Text></View>
        </View>
        <Text style={styles.securityNote}>No online payment is collected for this order.</Text>

        <Text style={[styles.sectionTitle, styles.summaryHeading]}>Order summary</Text>
        {isLoading ? (
          <ActivityIndicator color="#F27735" style={styles.loader} />
        ) : summary ? (
          <>
            <View style={styles.addressCard}>
              <Text style={styles.addressLabel}>DELIVERING TO · {summary.address.label}</Text>
              <Text style={styles.addressName}>{summary.address.fullName} · {summary.address.phone}</Text>
              <Text style={styles.addressText}>{summary.address.addressLine1}{summary.address.addressLine2 ? `, ${summary.address.addressLine2}` : ''}</Text>
              <Text style={styles.addressText}>{summary.address.city}, {summary.address.state} {summary.address.postalCode}</Text>
            </View>
            <View style={styles.summaryCard}>
              {summary.items.map(item => (
                <View key={item.foodId} style={styles.itemRow}>
                  <Text numberOfLines={1} style={styles.itemName}>{item.quantity} × {item.name}</Text>
                  <Text style={styles.itemPrice}>{formatPrice(item.lineTotal)}</Text>
                </View>
              ))}
              <View style={styles.divider} />
              <SummaryRow label="Subtotal" value={formatPrice(summary.subtotal)} />
              <SummaryRow label="Delivery fee" value={formatPrice(summary.deliveryFee)} />
              <View style={styles.divider} />
              <SummaryRow label="Pay on delivery" value={formatPrice(summary.total)} strong />
            </View>
          </>
        ) : null}

        {!!errorMessage && <Text accessibilityRole="alert" style={styles.error}>{errorMessage}</Text>}
        {!!summary && (
          <Pressable accessibilityRole="button" disabled={isPlacingOrder} onPress={placeOrder} style={[styles.placeButton, isPlacingOrder && styles.disabled]}>
            {isPlacingOrder ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.placeText}>Place order · {formatPrice(summary.total)}</Text>}
          </Pressable>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function SummaryRow({ label, value, strong }) {
  return <View style={styles.summaryRow}><Text style={[styles.summaryLabel, strong && styles.totalLabel]}>{label}</Text><Text style={[styles.summaryValue, strong && styles.totalValue]}>{value}</Text></View>;
}

function formatPrice(value) { return `₹${Number(value || 0).toFixed(0)}`; }

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFF9F3' },
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 17 },
  backButton: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  backText: { color: '#47372E', fontSize: 34, lineHeight: 37, marginTop: -3 },
  title: { color: '#29221D', fontSize: 23, fontWeight: '800' },
  subtitle: { color: '#8A7B71', fontSize: 11, marginTop: 2 },
  content: { paddingHorizontal: 20, paddingBottom: 27 },
  sectionTitle: { color: '#30251F', fontSize: 16, fontWeight: '800', marginBottom: 12 },
  paymentCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: '#F27735', borderRadius: 17, padding: 14 },
  cashIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#FCE4D4', alignItems: 'center', justifyContent: 'center' },
  cashIconText: { color: '#C95822', fontSize: 20, fontWeight: '800' },
  paymentCopy: { flex: 1, marginLeft: 12 },
  paymentTitle: { color: '#30251F', fontSize: 13, fontWeight: '800' },
  paymentDescription: { color: '#91847B', fontSize: 10, marginTop: 4 },
  selectedMark: { width: 21, height: 21, borderRadius: 11, backgroundColor: '#F27735', alignItems: 'center', justifyContent: 'center' },
  selectedCheck: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  securityNote: { color: '#978980', fontSize: 10, marginTop: 9, marginLeft: 3 },
  summaryHeading: { marginTop: 25 },
  loader: { paddingVertical: 25 },
  addressCard: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F1E8E0', borderRadius: 16, padding: 14, marginBottom: 10 },
  addressLabel: { color: '#E86524', fontSize: 9, letterSpacing: 0.7, fontWeight: '800' },
  addressName: { color: '#30251F', fontSize: 11, fontWeight: '700', marginTop: 8 },
  addressText: { color: '#82766E', fontSize: 10, lineHeight: 15, marginTop: 3 },
  summaryCard: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F1E8E0', borderRadius: 17, padding: 15 },
  itemRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: 5 },
  itemName: { flex: 1, color: '#62564D', fontSize: 11, marginRight: 10 },
  itemPrice: { color: '#62564D', fontSize: 11, fontWeight: '700' },
  divider: { height: 1, backgroundColor: '#F0E5DC', marginVertical: 8 },
  summaryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: 5 },
  summaryLabel: { color: '#82766E', fontSize: 12 },
  summaryValue: { color: '#554840', fontSize: 12, fontWeight: '700' },
  totalLabel: { color: '#30251F', fontSize: 14, fontWeight: '800' },
  totalValue: { color: '#E86524', fontSize: 17, fontWeight: '800' },
  placeButton: { height: 54, alignItems: 'center', justifyContent: 'center', borderRadius: 16, backgroundColor: '#F27735', marginTop: 20 },
  disabled: { opacity: 0.7 },
  placeText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  error: { color: '#A43F33', fontSize: 12, marginTop: 12, lineHeight: 18 },
});

export default PaymentScreen;

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

function OrderConfirmationScreen({ navigation, route }) {
  const { order } = route.params;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.content}>
        <View style={styles.checkCircle}><Text style={styles.check}>✓</Text></View>
        <Text style={styles.eyebrow}>ORDER RECEIVED</Text>
        <Text style={styles.title}>Thanks for your order!</Text>
        <Text style={styles.subtitle}>The restaurant will get started soon. Pay with cash when your food arrives.</Text>

        <View style={styles.orderCard}>
          <View style={styles.row}><Text style={styles.label}>Order number</Text><Text style={styles.value}>{order.orderNumber}</Text></View>
          <View style={styles.divider} />
          <View style={styles.row}><Text style={styles.label}>Order status</Text><Text style={styles.status}>{formatStatus(order.status)}</Text></View>
          <View style={styles.row}><Text style={styles.label}>Payment</Text><Text style={styles.value}>Cash on Delivery</Text></View>
          <View style={styles.row}><Text style={styles.label}>Payment status</Text><Text style={styles.pending}>Pending on delivery</Text></View>
          <View style={styles.divider} />
          <View style={styles.row}><Text style={styles.totalLabel}>Total to pay</Text><Text style={styles.total}>₹{Number(order.total).toFixed(0)}</Text></View>
        </View>

        <Pressable accessibilityRole="button" onPress={() => navigation.navigate('OrderDetails', { orderId: order._id })} style={styles.button}>
          <Text style={styles.buttonText}>View order</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => navigation.navigate('CustomerTabs', { screen: 'Home' })} style={styles.homeButton}><Text style={styles.homeButtonText}>Back to home</Text></Pressable>
      </View>
    </SafeAreaView>
  );
}

function formatStatus(status) {
  const words = (status || 'pending').split('_').join(' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFF9F3' },
  content: { flex: 1, justifyContent: 'center', paddingHorizontal: 25, paddingBottom: 18 },
  checkCircle: { width: 78, height: 78, borderRadius: 39, backgroundColor: '#E2F1DF', alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginBottom: 21 },
  check: { color: '#4F8B50', fontSize: 40, fontWeight: '700', marginTop: -4 },
  eyebrow: { color: '#E86524', fontSize: 10, letterSpacing: 1.5, fontWeight: '800', textAlign: 'center' },
  title: { color: '#29221D', fontSize: 26, lineHeight: 32, fontWeight: '800', textAlign: 'center', marginTop: 8 },
  subtitle: { color: '#82766E', fontSize: 13, lineHeight: 19, textAlign: 'center', marginTop: 8, paddingHorizontal: 8 },
  orderCard: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F1E8E0', borderRadius: 19, padding: 17, marginTop: 25 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: 7 },
  label: { color: '#82766E', fontSize: 11 },
  value: { color: '#3D3129', fontSize: 11, fontWeight: '700' },
  status: { color: '#B86B25', fontSize: 11, fontWeight: '800', textTransform: 'capitalize' },
  pending: { color: '#B86B25', fontSize: 11, fontWeight: '700' },
  divider: { height: 1, backgroundColor: '#F0E5DC', marginVertical: 7 },
  totalLabel: { color: '#30251F', fontSize: 13, fontWeight: '800' },
  total: { color: '#E86524', fontSize: 18, fontWeight: '800' },
  button: { height: 54, backgroundColor: '#F27735', alignItems: 'center', justifyContent: 'center', borderRadius: 16, marginTop: 22 },
  buttonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  homeButton: { alignItems: 'center', paddingVertical: 13 },
  homeButtonText: { color: '#E86524', fontSize: 12, fontWeight: '800' },
});

export default OrderConfirmationScreen;

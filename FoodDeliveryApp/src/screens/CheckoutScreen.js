import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import apiClient, { getErrorMessage } from '../services/apiClient';

function CheckoutScreen({ navigation, route }) {
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(route.params?.addressId || '');
  const [summary, setSummary] = useState(null);
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(true);
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useFocusEffect(useCallback(() => {
    let isCurrent = true;
    async function loadAddresses() {
      setIsLoadingAddresses(true);
      setErrorMessage('');
      try {
        const response = await apiClient.get('/addresses');
        if (!isCurrent) return;
        const savedAddresses = response.data.addresses;
        setAddresses(savedAddresses);
        const selectedStillExists = savedAddresses.some(item => item._id === selectedAddressId);
        if (!selectedStillExists) {
          const defaultAddress = savedAddresses.find(item => item.isDefault) || savedAddresses[0];
          setSelectedAddressId(defaultAddress?._id || '');
        }
      } catch (error) {
        if (isCurrent) setErrorMessage(getErrorMessage(error));
      } finally {
        if (isCurrent) setIsLoadingAddresses(false);
      }
    }
    loadAddresses();
    return () => { isCurrent = false; };
  }, [selectedAddressId]));

  useEffect(() => {
    if (!selectedAddressId) {
      setSummary(null);
      return;
    }

    let isCurrent = true;
    async function loadSummary() {
      setIsLoadingSummary(true);
      setErrorMessage('');
      try {
        const response = await apiClient.post('/checkout/summary', { addressId: selectedAddressId });
        if (isCurrent) setSummary(response.data);
      } catch (error) {
        if (isCurrent) {
          setSummary(null);
          setErrorMessage(getErrorMessage(error));
        }
      } finally {
        if (isCurrent) setIsLoadingSummary(false);
      }
    }
    loadSummary();
    return () => { isCurrent = false; };
  }, [selectedAddressId]);

  async function deleteAddress(addressId) {
    setErrorMessage('');
    try {
      await apiClient.delete(`/addresses/${addressId}`);
      const remainingAddresses = addresses.filter(address => address._id !== addressId);
      setAddresses(remainingAddresses);
      if (selectedAddressId === addressId) {
        const defaultAddress = remainingAddresses.find(address => address.isDefault) || remainingAddresses[0];
        setSelectedAddressId(defaultAddress?._id || '');
      }
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    }
  }

  function editAddress(address) {
    navigation.navigate('AddressForm', { address });
  }

  function addAddress() {
    navigation.navigate('AddressForm');
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backButton}><Text style={styles.backText}>‹</Text></Pressable>
        <View><Text style={styles.title}>Checkout</Text><Text style={styles.subtitle}>Delivery address and order summary</Text></View>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.sectionHeader}>
          <View><Text style={styles.sectionTitle}>Delivery address</Text><Text style={styles.sectionSubtitle}>Choose where we’ll bring your food</Text></View>
          <Pressable onPress={addAddress} style={styles.addButton}><Text style={styles.addButtonText}>+ Add</Text></Pressable>
        </View>

        {isLoadingAddresses ? (
          <ActivityIndicator color="#F27735" style={styles.addressLoading} />
        ) : addresses.length === 0 ? (
          <View style={styles.emptyAddress}>
            <Text style={styles.emptyTitle}>Add a delivery address</Text>
            <Text style={styles.emptyText}>Your saved addresses will be available at checkout.</Text>
            <Pressable onPress={addAddress} style={styles.addFirstButton}><Text style={styles.addFirstText}>Add address</Text></Pressable>
          </View>
        ) : (
          addresses.map(address => (
            <View key={address._id} style={[styles.addressCard, selectedAddressId === address._id && styles.selectedAddressCard]}>
              <Pressable onPress={() => setSelectedAddressId(address._id)} style={styles.addressSelect}>
                <View style={[styles.radio, selectedAddressId === address._id && styles.radioSelected]}>
                  {selectedAddressId === address._id && <View style={styles.radioDot} />}
                </View>
                <View style={styles.addressCopy}>
                  <View style={styles.addressTitleRow}><Text style={styles.addressLabel}>{address.label}</Text>{address.isDefault && <Text style={styles.defaultBadge}>DEFAULT</Text>}</View>
                  <Text style={styles.addressName}>{address.fullName} · {address.phone}</Text>
                  <Text style={styles.addressText}>{address.addressLine1}{address.addressLine2 ? `, ${address.addressLine2}` : ''}</Text>
                  <Text style={styles.addressText}>{address.city}, {address.state} {address.postalCode}</Text>
                </View>
              </Pressable>
              <View style={styles.addressActions}>
                <Pressable onPress={() => editAddress(address)} style={styles.action}><Text style={styles.actionText}>Edit</Text></Pressable>
                <Text style={styles.actionDivider}>·</Text>
                <Pressable onPress={() => deleteAddress(address._id)} style={styles.action}><Text style={styles.deleteText}>Delete</Text></Pressable>
              </View>
            </View>
          ))
        )}

        {!!errorMessage && <Text accessibilityRole="alert" style={styles.error}>{errorMessage}</Text>}

        <View style={styles.sectionHeaderSummary}>
          <View><Text style={styles.sectionTitle}>Order summary</Text><Text style={styles.sectionSubtitle}>Prices are checked with the menu</Text></View>
          {isLoadingSummary && <ActivityIndicator color="#F27735" />}
        </View>

        {summary && (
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
            <SummaryRow label="Total" value={formatPrice(summary.total)} strong />
          </View>
        )}

        {summary && (
          <Pressable onPress={() => navigation.navigate('Payment', { addressId: selectedAddressId })} style={styles.paymentButton}>
            <Text style={styles.paymentButtonText}>Continue to payment · {formatPrice(summary.total)}</Text>
          </Pressable>
        )}
        <Text style={styles.nextStep}>Payment method and placing the order are the next step.</Text>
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
  content: { paddingHorizontal: 20, paddingBottom: 26 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  sectionHeaderSummary: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 25, marginBottom: 12 },
  sectionTitle: { color: '#30251F', fontSize: 16, fontWeight: '800' },
  sectionSubtitle: { color: '#978980', fontSize: 11, marginTop: 3 },
  addButton: { backgroundColor: '#FCE4D4', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 },
  addButtonText: { color: '#C95822', fontSize: 12, fontWeight: '800' },
  addressLoading: { paddingVertical: 20 },
  emptyAddress: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F1E8E0', borderRadius: 17, padding: 17 },
  emptyTitle: { color: '#30251F', fontSize: 14, fontWeight: '800' },
  emptyText: { color: '#8A7B71', fontSize: 11, lineHeight: 16, marginTop: 5 },
  addFirstButton: { alignSelf: 'flex-start', backgroundColor: '#F27735', borderRadius: 11, paddingHorizontal: 13, paddingVertical: 8, marginTop: 12 },
  addFirstText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  addressCard: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F1E8E0', borderRadius: 16, padding: 13, marginBottom: 9 },
  selectedAddressCard: { borderColor: '#F27735', borderWidth: 1.5 },
  addressSelect: { flexDirection: 'row', alignItems: 'flex-start' },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: '#D7C9BE', alignItems: 'center', justifyContent: 'center', marginTop: 1, marginRight: 10 },
  radioSelected: { borderColor: '#F27735' },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#F27735' },
  addressCopy: { flex: 1, minWidth: 0 },
  addressTitleRow: { flexDirection: 'row', alignItems: 'center' },
  addressLabel: { color: '#30251F', fontSize: 13, fontWeight: '800' },
  defaultBadge: { color: '#C95822', fontSize: 8, fontWeight: '800', marginLeft: 8, backgroundColor: '#FCE4D4', paddingHorizontal: 6, paddingVertical: 3, borderRadius: 5 },
  addressName: { color: '#62564D', fontSize: 10, fontWeight: '600', marginTop: 5 },
  addressText: { color: '#82766E', fontSize: 10, lineHeight: 15, marginTop: 3 },
  addressActions: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', marginTop: 7 },
  action: { paddingHorizontal: 8, paddingVertical: 4 },
  actionText: { color: '#D85F25', fontSize: 10, fontWeight: '800' },
  deleteText: { color: '#A43F33', fontSize: 10, fontWeight: '800' },
  actionDivider: { color: '#C6B8AE', fontSize: 12 },
  error: { color: '#A43F33', fontSize: 11, marginTop: 8 },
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
  nextStep: { color: '#978980', fontSize: 11, textAlign: 'center', marginTop: 13 },
  paymentButton: { height: 53, borderRadius: 16, backgroundColor: '#F27735', alignItems: 'center', justifyContent: 'center', marginTop: 18 },
  paymentButtonText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
});

export default CheckoutScreen;

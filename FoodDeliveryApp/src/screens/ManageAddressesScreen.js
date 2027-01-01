import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import apiClient, { getErrorMessage } from '../services/apiClient';
import AppDialog from '../components/AppDialog';

function ManageAddressesScreen({ navigation }) {
  const [addresses, setAddresses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [addressToDelete, setAddressToDelete] = useState(null);

  const loadAddresses = useCallback(async () => {
    setErrorMessage('');
    try {
      const response = await apiClient.get('/addresses');
      setAddresses(response.data.addresses);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => {
    loadAddresses();
  }, [loadAddresses]));

  function removeAddress(address) {
    setAddressToDelete(address);
  }

  async function confirmDeleteAddress() {
    if (!addressToDelete) return;
    try {
      await apiClient.delete(`/addresses/${addressToDelete._id}`);
      setAddresses(current => current.filter(item => item._id !== addressToDelete._id));
      setAddressToDelete(null);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
      setAddressToDelete(null);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backButton}><Text style={styles.backText}>‹</Text></Pressable>
        <View style={styles.heading}><Text style={styles.title}>Saved addresses</Text><Text style={styles.subtitle}>Manage your delivery locations</Text></View>
        <Pressable onPress={() => navigation.navigate('AddressForm')} style={styles.addButton}><Text style={styles.addText}>+ Add</Text></Pressable>
      </View>
      {isLoading ? (
        <View style={styles.center}><ActivityIndicator size="large" color="#F27735" /></View>
      ) : errorMessage && !addresses.length ? (
        <View style={styles.center}><Text style={styles.error}>{errorMessage}</Text><Pressable onPress={loadAddresses} style={styles.retry}><Text style={styles.retryText}>Try again</Text></Pressable></View>
      ) : addresses.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIconCircle}><Text style={styles.emptyIcon}>📍</Text></View>
          <Text style={styles.emptyTitle}>No saved addresses</Text>
          <Text style={styles.emptyText}>Add an address so checkout knows where to deliver.</Text>
          <Pressable onPress={() => navigation.navigate('AddressForm')} style={styles.addFirst}><Text style={styles.addFirstText}>Add address</Text></Pressable>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {!!errorMessage && <Text style={styles.error}>{errorMessage}</Text>}
          {addresses.map(address => (
            <View key={address._id} style={styles.card}>
              <View style={styles.cardTop}>
                <Text style={styles.label}>{address.label}</Text>
                {address.isDefault && <Text style={styles.defaultBadge}>DEFAULT</Text>}
              </View>
              <Text style={styles.name}>{address.fullName} · {address.phone}</Text>
              <Text style={styles.address}>{address.addressLine1}{address.addressLine2 ? `, ${address.addressLine2}` : ''}</Text>
              <Text style={styles.address}>{address.city}, {address.state} {address.postalCode}</Text>
              <View style={styles.actions}>
                <Pressable onPress={() => navigation.navigate('AddressForm', { address })} style={styles.action}><Text style={styles.editText}>Edit</Text></Pressable>
                <Pressable onPress={() => removeAddress(address)} style={styles.action}><Text style={styles.deleteText}>Delete</Text></Pressable>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
      <AppDialog visible={!!addressToDelete} title="Delete this address?" message={addressToDelete?.addressLine1} confirmText="Delete address" cancelText="Keep address" danger onConfirm={confirmDeleteAddress} onCancel={() => setAddressToDelete(null)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFF9F3' },
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 17 },
  backButton: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  backText: { color: '#47372E', fontSize: 34, lineHeight: 37, marginTop: -3 },
  heading: { flex: 1 },
  title: { color: '#29221D', fontSize: 19, fontWeight: '800' },
  subtitle: { color: '#8A7B71', fontSize: 10, marginTop: 3 },
  addButton: { backgroundColor: '#FCE4D4', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 8, marginLeft: 6 },
  addText: { color: '#C95822', fontSize: 11, fontWeight: '800' },
  list: { paddingHorizontal: 20, paddingBottom: 24 },
  card: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F1E8E0', borderRadius: 17, padding: 15, marginBottom: 10 },
  cardTop: { flexDirection: 'row', alignItems: 'center' },
  label: { color: '#30251F', fontSize: 13, fontWeight: '800' },
  defaultBadge: { color: '#C95822', fontSize: 8, fontWeight: '800', marginLeft: 8, backgroundColor: '#FCE4D4', paddingHorizontal: 6, paddingVertical: 3, borderRadius: 5 },
  name: { color: '#62564D', fontSize: 10, fontWeight: '700', marginTop: 8 },
  address: { color: '#82766E', fontSize: 10, lineHeight: 15, marginTop: 3 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 8 },
  action: { paddingHorizontal: 10, paddingVertical: 5 },
  editText: { color: '#D85F25', fontSize: 10, fontWeight: '800' },
  deleteText: { color: '#A43F33', fontSize: 10, fontWeight: '800' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 25 },
  error: { color: '#A43F33', textAlign: 'center', fontSize: 12 },
  retry: { padding: 12 },
  retryText: { color: '#E86524', fontWeight: '800' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 30, paddingBottom: 50 },
  emptyIconCircle: { width: 88, height: 88, borderRadius: 44, backgroundColor: '#FCE4D4', alignItems: 'center', justifyContent: 'center', marginBottom: 17 },
  emptyIcon: { fontSize: 38 },
  emptyTitle: { color: '#30251F', fontSize: 17, fontWeight: '800' },
  emptyText: { color: '#8A7B71', fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: 6 },
  addFirst: { backgroundColor: '#F27735', borderRadius: 14, paddingHorizontal: 18, paddingVertical: 11, marginTop: 18 },
  addFirstText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
});

export default ManageAddressesScreen;

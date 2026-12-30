import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AuthButton from '../components/AuthButton';
import AuthField from '../components/AuthField';
import apiClient, { getErrorMessage } from '../services/apiClient';

const blankAddress = {
  label: 'Home',
  fullName: '',
  phone: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  isDefault: false,
};

function AddressFormScreen({ route, navigation }) {
  const existingAddress = route.params?.address;
  const [address, setAddress] = useState(existingAddress ? { ...blankAddress, ...existingAddress } : blankAddress);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  function updateField(field, value) {
    setAddress(current => ({ ...current, [field]: value }));
  }

  async function saveAddress() {
    setErrorMessage('');
    if (!address.fullName.trim() || !address.addressLine1.trim() || !address.city.trim() || !address.state.trim() || !address.postalCode.trim()) {
      setErrorMessage('Fill in the name and all required address fields.');
      return;
    }
    if (!/^\+?[1-9]\d{9,14}$/.test(address.phone.trim())) {
      setErrorMessage('Enter a phone number with 10 to 15 digits.');
      return;
    }

    setIsSaving(true);
    try {
      if (existingAddress?._id) {
        await apiClient.patch(`/addresses/${existingAddress._id}`, address);
      } else {
        await apiClient.post('/addresses', address);
      }
      navigation.goBack();
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Pressable onPress={() => navigation.goBack()} style={styles.backButton}><Text style={styles.backText}>‹</Text></Pressable>
            <View><Text style={styles.title}>{existingAddress ? 'Edit address' : 'Add delivery address'}</Text><Text style={styles.subtitle}>Where should we bring your food?</Text></View>
          </View>

          <Text style={styles.sectionLabel}>SAVE ADDRESS AS</Text>
          <View style={styles.labelRow}>
            {['Home', 'Work', 'Other'].map(label => (
              <Pressable key={label} onPress={() => updateField('label', label)} style={[styles.labelChip, address.label === label && styles.labelSelected]}>
                <Text style={[styles.labelText, address.label === label && styles.labelTextSelected]}>{label}</Text>
              </Pressable>
            ))}
          </View>

          <AuthField label="Recipient name" value={address.fullName} onChangeText={value => updateField('fullName', value)} placeholder="Full name" autoCapitalize="words" />
          <AuthField label="Phone number" value={address.phone} onChangeText={value => updateField('phone', value)} placeholder="10-digit number" keyboardType="phone-pad" maxLength={16} />
          <AuthField label="Address line 1" value={address.addressLine1} onChangeText={value => updateField('addressLine1', value)} placeholder="Flat, building, street" autoCapitalize="words" />
          <AuthField label="Address line 2 (optional)" value={address.addressLine2} onChangeText={value => updateField('addressLine2', value)} placeholder="Landmark or area" autoCapitalize="words" />
          <View style={styles.cityRow}>
            <View style={styles.cityField}><AuthField label="City" value={address.city} onChangeText={value => updateField('city', value)} placeholder="City" autoCapitalize="words" /></View>
            <View style={styles.stateField}><AuthField label="State" value={address.state} onChangeText={value => updateField('state', value)} placeholder="State" autoCapitalize="words" /></View>
          </View>
          <AuthField label="Postal code" value={address.postalCode} onChangeText={value => updateField('postalCode', value)} placeholder="Postal code" keyboardType="default" autoCapitalize="characters" maxLength={12} />

          <Pressable onPress={() => updateField('isDefault', !address.isDefault)} style={styles.defaultRow}>
            <View style={[styles.checkbox, address.isDefault && styles.checked]}>{address.isDefault && <Text style={styles.checkmark}>✓</Text>}</View>
            <Text style={styles.defaultText}>Use as my default address</Text>
          </Pressable>
          {!!errorMessage && <Text accessibilityRole="alert" style={styles.error}>{errorMessage}</Text>}
          <AuthButton title={existingAddress ? 'Save changes' : 'Save address'} loading={isSaving} onPress={saveAddress} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFF9F3' },
  flex: { flex: 1 },
  content: { paddingHorizontal: 22, paddingTop: 8, paddingBottom: 26 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 23 },
  backButton: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  backText: { color: '#47372E', fontSize: 34, lineHeight: 37, marginTop: -3 },
  title: { color: '#29221D', fontSize: 20, fontWeight: '800' },
  subtitle: { color: '#8A7B71', fontSize: 11, marginTop: 3 },
  sectionLabel: { color: '#857970', fontSize: 10, fontWeight: '800', letterSpacing: 1.1, marginBottom: 9 },
  labelRow: { flexDirection: 'row', marginBottom: 18 },
  labelChip: { height: 35, paddingHorizontal: 16, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#EEE2D8', marginRight: 8 },
  labelSelected: { backgroundColor: '#F27735', borderColor: '#F27735' },
  labelText: { color: '#75685F', fontSize: 12, fontWeight: '700' },
  labelTextSelected: { color: '#FFFFFF' },
  cityRow: { flexDirection: 'row' },
  cityField: { flex: 1, marginRight: 8 },
  stateField: { flex: 1 },
  defaultRow: { flexDirection: 'row', alignItems: 'center', marginTop: 1, marginBottom: 14, paddingVertical: 5 },
  checkbox: { width: 21, height: 21, borderRadius: 6, borderWidth: 1.5, borderColor: '#D8C8BC', alignItems: 'center', justifyContent: 'center', marginRight: 9 },
  checked: { backgroundColor: '#F27735', borderColor: '#F27735' },
  checkmark: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  defaultText: { color: '#5F534A', fontSize: 12, fontWeight: '600' },
  error: { color: '#B83225', fontSize: 12, lineHeight: 18, marginBottom: 8 },
});

export default AddressFormScreen;

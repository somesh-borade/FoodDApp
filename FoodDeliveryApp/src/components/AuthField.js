import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

function AuthField({ label, ...inputProps }) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        autoCapitalize="none"
        placeholderTextColor="#A99D94"
        style={styles.input}
        {...inputProps}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: 16 },
  label: { color: '#443830', fontSize: 13, fontWeight: '700', marginBottom: 8 },
  input: {
    height: 54,
    borderWidth: 1,
    borderColor: '#EEE2D8',
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    color: '#30251F',
    paddingHorizontal: 15,
    fontSize: 15,
  },
});

export default AuthField;

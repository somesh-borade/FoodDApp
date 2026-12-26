import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

function AuthButton({ title, loading, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={loading}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && !loading && styles.pressed]}>
      {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.text}>{title}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 56,
    borderRadius: 16,
    backgroundColor: '#F27735',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  pressed: { opacity: 0.82 },
  text: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
});

export default AuthButton;

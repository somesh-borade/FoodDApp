import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

export default function AppDialog({
  visible,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  danger = false,
  onConfirm,
  onCancel,
}) {
  const [isWorking, setIsWorking] = useState(false);

  useEffect(() => {
    if (!visible) setIsWorking(false);
  }, [visible]);

  async function confirm() {
    setIsWorking(true);
    try {
      await onConfirm?.();
      onCancel?.();
    } finally {
      setIsWorking(false);
    }
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <View accessibilityViewIsModal style={styles.card}>
          <View style={[styles.iconCircle, danger && styles.dangerCircle]}>
            <Text style={[styles.icon, danger && styles.dangerIcon]}>{danger ? '!' : '?'}</Text>
          </View>
          <Text style={styles.title}>{title}</Text>
          {!!message && <Text style={styles.message}>{message}</Text>}
          <View style={styles.actions}>
            <Pressable disabled={isWorking} onPress={onCancel} style={styles.cancelButton}>
              <Text style={styles.cancelText}>{cancelText}</Text>
            </Pressable>
            <Pressable disabled={isWorking} onPress={confirm} style={[styles.confirmButton, danger && styles.dangerButton]}>
              {isWorking ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.confirmText}>{confirmText}</Text>}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(41, 34, 29, 0.42)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { width: '100%', maxWidth: 380, backgroundColor: '#FFF9F3', borderRadius: 24, padding: 24, alignItems: 'center', borderWidth: 1, borderColor: '#F1E4D9' },
  iconCircle: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#FCE4D4', alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  dangerCircle: { backgroundColor: '#FBE4DF' },
  icon: { color: '#E86524', fontSize: 25, fontWeight: '800' },
  dangerIcon: { color: '#B83225' },
  title: { color: '#29221D', fontSize: 19, fontWeight: '800', textAlign: 'center' },
  message: { color: '#857970', fontSize: 14, lineHeight: 21, textAlign: 'center', marginTop: 8 },
  actions: { flexDirection: 'row', width: '100%', marginTop: 22, gap: 10 },
  cancelButton: { flex: 1, minHeight: 48, backgroundColor: '#F3EAE2', borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  cancelText: { color: '#63564D', fontWeight: '700' },
  confirmButton: { flex: 1, minHeight: 48, backgroundColor: '#F27735', borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  dangerButton: { backgroundColor: '#B83225' },
  confirmText: { color: '#FFFFFF', fontWeight: '800' },
});

import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

function SplashScreen({ navigation }) {
  useEffect(() => {
    const timer = setTimeout(() => navigation.replace('Onboarding'), 1300);
    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.logoCircle}>
        <Text style={styles.logo}>🍊</Text>
      </View>
      <Text style={styles.name}>MunchMate</Text>
      <Text style={styles.tagline}>Good food. Good mood.</Text>
      <View style={styles.loader} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF9F3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoCircle: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: '#FCE4D4',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  logo: { fontSize: 54 },
  name: { color: '#26201C', fontSize: 32, fontWeight: '800', letterSpacing: 0.3 },
  tagline: { color: '#8A7B71', fontSize: 15, marginTop: 7 },
  loader: {
    width: 34,
    height: 4,
    borderRadius: 3,
    backgroundColor: '#F27735',
    marginTop: 42,
  },
});

export default SplashScreen;

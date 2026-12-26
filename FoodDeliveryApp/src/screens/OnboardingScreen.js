import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const pages = [
  {
    icon: '🍜',
    title: 'Your cravings,\ncovered',
    description: 'Find the dishes you love from great local restaurants.',
    color: '#FCE4D4',
  },
  {
    icon: '🛵',
    title: 'Fresh food,\nat your door',
    description: 'We bring your favourites to you, warm and ready to enjoy.',
    color: '#F9E9B9',
  },
  {
    icon: '🥗',
    title: 'A little joy in\nevery bite',
    description: 'A lovely meal is only a few taps away. Let’s get started.',
    color: '#DDEBD6',
  },
];

function OnboardingScreen({ navigation }) {
  const [pageIndex, setPageIndex] = useState(0);
  const { width } = useWindowDimensions();
  const page = pages[pageIndex];
  const isLastPage = pageIndex === pages.length - 1;

  function showNextPage() {
    if (!isLastPage) {
      setPageIndex(pageIndex + 1);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.brand}>
          <Text style={styles.brandIcon}>🍊</Text>
          <Text style={styles.brandName}>MunchMate</Text>
        </View>
        {!isLastPage ? (
          <Pressable onPress={() => navigation.replace('Login')} hitSlop={10}>
            <Text style={styles.skip}>Skip</Text>
          </Pressable>
        ) : <View style={styles.skipSpace} />}
      </View>

      <View style={[styles.artwork, { backgroundColor: page.color, width: Math.min(width - 64, 340) }]}>
        <View style={styles.artworkCircle}>
          <Text style={styles.foodIcon}>{page.icon}</Text>
        </View>
        <View style={styles.sparkleOne}><Text style={styles.sparkle}>✦</Text></View>
        <View style={styles.sparkleTwo}><Text style={styles.sparkle}>✦</Text></View>
        <View style={styles.artworkLabel}><Text style={styles.artworkLabelText}>MADE WITH LOVE</Text></View>
      </View>

      <View style={styles.copy}>
        <Text style={styles.eyebrow}>GOOD FOOD, DELIVERED</Text>
        <Text style={styles.title}>{page.title}</Text>
        <Text style={styles.description}>{page.description}</Text>
      </View>

      <View style={styles.footer}>
        <View style={styles.dots}>
          {pages.map((item, index) => (
            <View key={item.title} style={[styles.dot, index === pageIndex && styles.activeDot]} />
          ))}
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => isLastPage ? navigation.replace('Login') : showNextPage()}
          style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}>
          <Text style={styles.buttonText}>{isLastPage ? 'Get started' : 'Continue'}</Text>
          <Text style={styles.buttonArrow}>→</Text>
        </Pressable>
        {isLastPage && <Text style={styles.readyText}>Your next favourite meal is waiting.</Text>}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF9F3', paddingHorizontal: 24 },
  topRow: { height: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center' },
  brandIcon: { fontSize: 23, marginRight: 7 },
  brandName: { color: '#30251F', fontSize: 17, fontWeight: '800' },
  skip: { color: '#8A7B71', fontSize: 14, fontWeight: '600', padding: 6 },
  skipSpace: { width: 34 },
  artwork: {
    height: 300,
    maxHeight: '39%',
    alignSelf: 'center',
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    position: 'relative',
    overflow: 'hidden',
  },
  artworkCircle: {
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(255,255,255,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  foodIcon: { fontSize: 104 },
  sparkleOne: { position: 'absolute', top: '19%', left: '17%' },
  sparkleTwo: { position: 'absolute', right: '16%', bottom: '24%' },
  sparkle: { color: '#F27735', fontSize: 28 },
  artworkLabel: {
    position: 'absolute',
    bottom: 18,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderRadius: 20,
  },
  artworkLabelText: { color: '#806A5B', fontSize: 9, fontWeight: '800', letterSpacing: 1.4 },
  copy: { marginTop: 30, alignItems: 'center', paddingHorizontal: 12 },
  eyebrow: { color: '#F27735', fontSize: 10, fontWeight: '800', letterSpacing: 2 },
  title: { color: '#29221D', fontSize: 34, lineHeight: 40, fontWeight: '800', textAlign: 'center', marginTop: 11 },
  description: { color: '#857970', fontSize: 15, lineHeight: 23, textAlign: 'center', marginTop: 12, maxWidth: 300 },
  footer: { marginTop: 'auto', paddingBottom: 12, alignItems: 'center' },
  dots: { flexDirection: 'row', alignItems: 'center', marginBottom: 22 },
  dot: { width: 7, height: 7, borderRadius: 5, backgroundColor: '#E8DCD2', marginHorizontal: 4 },
  activeDot: { width: 22, backgroundColor: '#F27735' },
  button: {
    height: 58,
    width: '100%',
    borderRadius: 18,
    backgroundColor: '#F27735',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#D95E1E',
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 4,
  },
  buttonPressed: { opacity: 0.85 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  buttonArrow: { color: '#FFFFFF', fontSize: 20, marginLeft: 10, marginTop: -2 },
  readyText: { color: '#9A8D83', fontSize: 12, marginTop: 13 },
});

export default OnboardingScreen;

import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import apiClient, { getErrorMessage } from '../services/apiClient';

function RestaurantListScreen({ navigation }) {
  const [searchText, setSearchText] = useState('');
  const [search, setSearch] = useState('');
  const [restaurants, setRestaurants] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let isCurrent = true;
    async function loadRestaurants() {
      setIsLoading(true);
      setErrorMessage('');
      try {
        const response = await apiClient.get('/restaurants', { params: search ? { search } : {} });
        if (isCurrent) setRestaurants(response.data.restaurants);
      } catch (error) {
        if (isCurrent) setErrorMessage(getErrorMessage(error));
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }
    loadRestaurants();
    return () => { isCurrent = false; };
  }, [search]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backButton}><Text style={styles.backText}>‹</Text></Pressable>
        <View style={styles.topCopy}><Text style={styles.title}>Restaurants</Text><Text style={styles.subtitle}>Find your next favourite kitchen</Text></View>
      </View>
      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>⌕</Text>
        <TextInput
          value={searchText}
          onChangeText={setSearchText}
          onSubmitEditing={() => setSearch(searchText.trim())}
          returnKeyType="search"
          placeholder="Search restaurants or cuisine"
          placeholderTextColor="#A99D94"
          style={styles.searchInput}
        />
        {!!searchText && <Pressable onPress={() => { setSearchText(''); setSearch(''); }}><Text style={styles.clear}>×</Text></Pressable>}
      </View>
      {isLoading ? (
        <View style={styles.center}><ActivityIndicator size="large" color="#F27735" /></View>
      ) : errorMessage ? (
        <View style={styles.center}><Text style={styles.error}>{errorMessage}</Text></View>
      ) : restaurants.length === 0 ? (
        <View style={styles.center}><Text style={styles.emptyTitle}>No restaurants found</Text><Text style={styles.emptyText}>Try another name or cuisine.</Text></View>
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {restaurants.map(restaurant => (
            <Pressable key={restaurant._id} onPress={() => navigation.navigate('RestaurantDetails', { restaurantId: restaurant._id })} style={styles.card}>
              {restaurant.imageUrl ? <Image source={{ uri: restaurant.imageUrl }} style={styles.image} /> : <View style={[styles.image, styles.imageFallback]}><Text style={styles.fallback}>🍴</Text></View>}
              <View style={styles.cardCopy}>
                <Text style={styles.name}>{restaurant.name}</Text>
                <Text numberOfLines={1} style={styles.cuisine}>{restaurant.cuisine || 'Local favourites'}</Text>
                <View style={styles.meta}><Text style={styles.rating}>★ {Number(restaurant.rating || 0).toFixed(1)}</Text><Text style={styles.dot}>·</Text><Text style={styles.metaText}>{restaurant.deliveryTime}</Text></View>
                <Text style={styles.fee}>{Number(restaurant.deliveryFee || 0) === 0 ? 'Free delivery' : `Delivery ${formatPrice(restaurant.deliveryFee)}`}</Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function formatPrice(value) { return `₹${Number(value).toFixed(0)}`; }

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFF9F3' },
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 18 },
  backButton: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  backText: { color: '#47372E', fontSize: 34, lineHeight: 37, marginTop: -3 },
  topCopy: { flex: 1 },
  title: { color: '#29221D', fontSize: 24, fontWeight: '800' },
  subtitle: { color: '#8A7B71', fontSize: 12, marginTop: 3 },
  searchBox: { height: 52, flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, marginBottom: 16, paddingHorizontal: 14, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F0E5DC', borderRadius: 15 },
  searchIcon: { color: '#F27735', fontSize: 23, marginRight: 8 },
  searchInput: { flex: 1, color: '#30251F', fontSize: 14, paddingVertical: 0 },
  clear: { color: '#8A7B71', fontSize: 24, paddingHorizontal: 5 },
  list: { paddingHorizontal: 20, paddingBottom: 24 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F1E8E0', borderRadius: 18, padding: 10, marginBottom: 12 },
  image: { width: 92, height: 96, borderRadius: 13, backgroundColor: '#F5E9DE' },
  imageFallback: { alignItems: 'center', justifyContent: 'center' },
  fallback: { fontSize: 31 },
  cardCopy: { flex: 1, minWidth: 0, marginHorizontal: 12 },
  name: { color: '#30251F', fontSize: 15, fontWeight: '800' },
  cuisine: { color: '#91847B', fontSize: 12, marginTop: 4 },
  meta: { flexDirection: 'row', alignItems: 'center', marginTop: 9 },
  rating: { color: '#5B4F47', fontSize: 11, fontWeight: '700' },
  dot: { color: '#B7AAA0', marginHorizontal: 6 },
  metaText: { color: '#75685F', fontSize: 11 },
  fee: { color: '#E86524', fontSize: 11, fontWeight: '700', marginTop: 6 },
  chevron: { color: '#B4A69C', fontSize: 24 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  error: { color: '#A43F33', textAlign: 'center', fontSize: 14 },
  emptyTitle: { color: '#30251F', fontSize: 17, fontWeight: '800' },
  emptyText: { color: '#8A7B71', fontSize: 13, marginTop: 6 },
});

export default RestaurantListScreen;

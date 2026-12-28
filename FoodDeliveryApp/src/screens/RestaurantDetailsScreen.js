import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import apiClient, { getErrorMessage } from '../services/apiClient';

function RestaurantDetailsScreen({ route, navigation }) {
  const { restaurantId } = route.params;
  const [restaurant, setRestaurant] = useState(null);
  const [foods, setFoods] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let isCurrent = true;
    async function loadRestaurant() {
      setIsLoading(true);
      setErrorMessage('');
      try {
        const [restaurantResponse, foodsResponse] = await Promise.all([
          apiClient.get(`/restaurants/${restaurantId}`),
          apiClient.get(`/restaurants/${restaurantId}/foods`, { params: search ? { search } : {} }),
        ]);
        if (isCurrent) {
          setRestaurant(restaurantResponse.data.restaurant);
          setFoods(foodsResponse.data.foods);
        }
      } catch (error) {
        if (isCurrent) setErrorMessage(getErrorMessage(error));
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }
    loadRestaurant();
    return () => { isCurrent = false; };
  }, [restaurantId, search]);

  return (
    <SafeAreaView style={styles.safeArea}>
      {isLoading ? (
        <View style={styles.center}><ActivityIndicator size="large" color="#F27735" /></View>
      ) : errorMessage ? (
        <View style={styles.center}>
          <Text style={styles.error}>{errorMessage}</Text>
          <Pressable onPress={() => navigation.goBack()} style={styles.goBack}><Text style={styles.goBackText}>Go back</Text></Pressable>
        </View>
      ) : (
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          <View style={styles.hero}>
            {restaurant?.imageUrl ? <Image source={{ uri: restaurant.imageUrl }} style={styles.heroImage} /> : <View style={[styles.heroImage, styles.imageFallback]}><Text style={styles.heroIcon}>🍴</Text></View>}
            <Pressable onPress={() => navigation.goBack()} style={styles.backButton}><Text style={styles.backText}>‹</Text></Pressable>
          </View>
          <View style={styles.restaurantInfo}>
            <Text style={styles.name}>{restaurant?.name}</Text>
            <Text style={styles.cuisine}>{restaurant?.cuisine || 'Local favourites'}</Text>
            {!!restaurant?.description && <Text style={styles.description}>{restaurant.description}</Text>}
            <View style={styles.infoRow}>
              <InfoPill icon="★" value={Number(restaurant?.rating || 0).toFixed(1)} />
              <InfoPill icon="◷" value={restaurant?.deliveryTime || 'Delivery'} />
              <InfoPill icon="₹" value={Number(restaurant?.deliveryFee || 0) === 0 ? 'Free delivery' : formatPrice(restaurant.deliveryFee)} />
            </View>
          </View>

          <View style={styles.menuHeader}>
            <View><Text style={styles.menuTitle}>Menu</Text><Text style={styles.menuSubtitle}>{foods.length} items available</Text></View>
          </View>
          <View style={styles.searchBox}>
            <Text style={styles.searchIcon}>⌕</Text>
            <TextInput
              value={searchText}
              onChangeText={setSearchText}
              onSubmitEditing={() => setSearch(searchText.trim())}
              returnKeyType="search"
              placeholder="Search this menu"
              placeholderTextColor="#A99D94"
              style={styles.searchInput}
            />
            {!!searchText && <Pressable onPress={() => { setSearchText(''); setSearch(''); }}><Text style={styles.clear}>×</Text></Pressable>}
          </View>

          {foods.length > 0 ? foods.map(food => (
            <Pressable key={food._id} onPress={() => navigation.navigate('FoodDetails', { foodId: food._id })} style={styles.foodCard}>
              <View style={styles.foodCopy}>
                {!!food.category?.name && <Text style={styles.category}>{food.category.icon}  {food.category.name}</Text>}
                <Text style={styles.foodName}>{food.name}</Text>
                <Text numberOfLines={2} style={styles.foodDescription}>{food.description}</Text>
                <View style={styles.foodMeta}><Text style={styles.price}>{formatPrice(food.price)}</Text><Text style={styles.rating}>★ {Number(food.rating || 0).toFixed(1)}</Text></View>
              </View>
              {food.imageUrl ? <Image source={{ uri: food.imageUrl }} style={styles.foodImage} /> : <View style={[styles.foodImage, styles.imageFallback]}><Text style={styles.foodIcon}>🍽️</Text></View>}
            </Pressable>
          )) : (
            <Text style={styles.emptyText}>No menu items match that search.</Text>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function InfoPill({ icon, value }) {
  return <View style={styles.pill}><Text style={styles.pillIcon}>{icon}</Text><Text style={styles.pillText}>{value}</Text></View>;
}

function formatPrice(value) { return `₹${Number(value).toFixed(0)}`; }

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFF9F3' },
  content: { paddingBottom: 25 },
  hero: { height: 220, position: 'relative' },
  heroImage: { width: '100%', height: '100%', backgroundColor: '#F3E5DA' },
  imageFallback: { alignItems: 'center', justifyContent: 'center' },
  heroIcon: { fontSize: 54 },
  backButton: { position: 'absolute', top: 12, left: 18, width: 42, height: 42, borderRadius: 14, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  backText: { color: '#47372E', fontSize: 34, lineHeight: 37, marginTop: -3 },
  restaurantInfo: { paddingHorizontal: 21, paddingTop: 17 },
  name: { color: '#29221D', fontSize: 25, fontWeight: '800' },
  cuisine: { color: '#E86524', fontSize: 13, fontWeight: '700', marginTop: 5 },
  description: { color: '#82766E', fontSize: 13, lineHeight: 19, marginTop: 9 },
  infoRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 14 },
  pill: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F0E5DC', borderRadius: 15, paddingHorizontal: 10, height: 33, marginRight: 7, marginBottom: 6 },
  pillIcon: { color: '#E86524', fontSize: 12, fontWeight: '800', marginRight: 5 },
  pillText: { color: '#5E5148', fontSize: 11, fontWeight: '700' },
  menuHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 21, marginTop: 22, marginBottom: 12 },
  menuTitle: { color: '#29221D', fontSize: 20, fontWeight: '800' },
  menuSubtitle: { color: '#978980', fontSize: 12, marginTop: 3 },
  searchBox: { height: 48, flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, marginBottom: 13, paddingHorizontal: 13, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F0E5DC', borderRadius: 14 },
  searchIcon: { color: '#F27735', fontSize: 22, marginRight: 7 },
  searchInput: { flex: 1, color: '#30251F', fontSize: 13, paddingVertical: 0 },
  clear: { color: '#8A7B71', fontSize: 23, paddingHorizontal: 5 },
  foodCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F1E8E0', borderRadius: 17, padding: 10, marginHorizontal: 20, marginBottom: 10 },
  foodCopy: { flex: 1, minWidth: 0, paddingRight: 10 },
  category: { color: '#E86524', fontSize: 10, fontWeight: '700', marginBottom: 5 },
  foodName: { color: '#30251F', fontSize: 14, fontWeight: '800' },
  foodDescription: { color: '#91847B', fontSize: 11, lineHeight: 15, marginTop: 4 },
  foodMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  price: { color: '#E86524', fontSize: 13, fontWeight: '800' },
  rating: { color: '#5B4F47', fontSize: 11, fontWeight: '700' },
  foodImage: { width: 92, height: 100, borderRadius: 13, backgroundColor: '#F5E9DE' },
  foodIcon: { fontSize: 30 },
  emptyText: { color: '#91847B', fontSize: 13, marginHorizontal: 22, paddingVertical: 15 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  error: { color: '#A43F33', fontSize: 14, textAlign: 'center' },
  goBack: { padding: 12, marginTop: 8 },
  goBackText: { color: '#E86524', fontWeight: '700' },
});

export default RestaurantDetailsScreen;

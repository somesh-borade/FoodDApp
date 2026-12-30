import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import apiClient, { getErrorMessage } from '../services/apiClient';

const emptyHome = { categories: [], popularFoods: [], restaurants: [], promotions: [] };

function formatPrice(price) {
  return `₹${Number(price).toFixed(0)}`;
}

function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const [home, setHome] = useState(emptyHome);
  const [searchText, setSearchText] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [reloadNumber, setReloadNumber] = useState(0);

  const loadHome = useCallback(async () => {
    setErrorMessage('');
    const params = {};
    if (activeSearch) params.search = activeSearch;
    if (selectedCategory) params.category = selectedCategory;

    try {
      const response = await apiClient.get('/home', { params });
      setHome({ ...emptyHome, ...response.data });
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [activeSearch, selectedCategory]);

  useEffect(() => {
    loadHome();
  }, [loadHome, reloadNumber]);

  function searchFoods() {
    setActiveSearch(searchText.trim());
  }

  function refreshHome() {
    setIsRefreshing(true);
    setReloadNumber(value => value + 1);
  }

  function chooseCategory(categoryId) {
    setSelectedCategory(current => current === categoryId ? '' : categoryId);
  }

  const firstName = user?.name?.trim().split(/\s+/)[0] || 'there';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={refreshHome} tintColor="#F27735" />}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good food, good day</Text>
            <Text style={styles.name}>Hello, {firstName} 👋</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="View orders" onPress={() => navigation.navigate('Orders')} style={styles.ordersButton}>
            <Text style={styles.ordersIcon}>📦</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Open profile" onPress={() => navigation.navigate('Profile')} style={styles.avatar}>
            <Text style={styles.avatarText}>{firstName.charAt(0).toUpperCase()}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Open cart" onPress={() => navigation.navigate('Cart')} style={styles.cartButton}>
            <Text style={styles.cartIcon}>🛒</Text>
          </Pressable>
        </View>

        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
            accessibilityLabel="Search food and restaurants"
            value={searchText}
            onChangeText={setSearchText}
            onSubmitEditing={searchFoods}
            returnKeyType="search"
            placeholder="Search dishes or restaurants"
            placeholderTextColor="#A99D94"
            style={styles.searchInput}
          />
          {searchText.length > 0 && (
            <Pressable accessibilityLabel="Clear search" onPress={() => { setSearchText(''); setActiveSearch(''); }}>
              <Text style={styles.clearSearch}>×</Text>
            </Pressable>
          )}
        </View>

        {isLoading ? (
          <View style={styles.loading}><ActivityIndicator size="large" color="#F27735" /><Text style={styles.loadingText}>Finding something delicious…</Text></View>
        ) : (
          <>
            {!!errorMessage && (
              <View style={styles.errorCard}>
                <Text style={styles.errorTitle}>Home could not load</Text>
                <Text style={styles.errorText}>{errorMessage}</Text>
                <Pressable onPress={refreshHome} style={styles.retryButton}><Text style={styles.retryText}>Try again</Text></Pressable>
              </View>
            )}

            {home.promotions.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.promotionList}>
                {home.promotions.map(promotion => (
                  <View key={promotion._id} style={[styles.promotion, { backgroundColor: promotion.backgroundColor || '#FCE4D4' }]}>
                    <View style={styles.promotionCopy}>
                      <Text style={styles.promotionTag}>A LITTLE SOMETHING</Text>
                      <Text style={styles.promotionTitle}>{promotion.title}</Text>
                      {!!promotion.subtitle && <Text style={styles.promotionSubtitle}>{promotion.subtitle}</Text>}
                    </View>
                    {!!promotion.imageUrl && <Image source={{ uri: promotion.imageUrl }} style={styles.promotionImage} />}
                  </View>
                ))}
              </ScrollView>
            )}

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>What are you craving?</Text>
            </View>
            {home.categories.length > 0 ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryList}>
                <Pressable onPress={() => chooseCategory('')} style={[styles.categoryChip, !selectedCategory && styles.selectedCategory]}>
                  <Text style={styles.categoryIcon}>✨</Text>
                  <Text style={[styles.categoryName, !selectedCategory && styles.selectedCategoryName]}>All</Text>
                </Pressable>
                {home.categories.map(category => {
                  const isSelected = selectedCategory === category._id;
                  return (
                    <Pressable key={category._id} onPress={() => chooseCategory(category._id)} style={[styles.categoryChip, isSelected && styles.selectedCategory]}>
                      <Text style={styles.categoryIcon}>{category.icon || '🍽️'}</Text>
                      <Text style={[styles.categoryName, isSelected && styles.selectedCategoryName]}>{category.name}</Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            ) : (
              <Text style={styles.emptyText}>Food categories will show here when they’re available.</Text>
            )}

            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>{activeSearch ? 'Food results' : 'Popular right now'}</Text>
                <Text style={styles.sectionSubtitle}>Good picks people keep coming back for</Text>
              </View>
              <Pressable accessibilityRole="button" onPress={() => navigation.navigate('FoodList')}><Text style={styles.seeAll}>See all</Text></Pressable>
            </View>
            {home.popularFoods.length > 0 ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.foodList}>
                {home.popularFoods.map(food => <FoodCard key={food._id} food={food} onPress={() => navigation.navigate('FoodDetails', { foodId: food._id })} />)}
              </ScrollView>
            ) : (
              <Text style={styles.emptyText}>No dishes found. Try another search or category.</Text>
            )}

            <View style={[styles.sectionHeader, styles.restaurantHeader]}>
              <View>
                <Text style={styles.sectionTitle}>{activeSearch ? 'Restaurants' : 'Recommended for you'}</Text>
                <Text style={styles.sectionSubtitle}>Local kitchens worth discovering</Text>
              </View>
              <Pressable accessibilityRole="button" onPress={() => navigation.navigate('RestaurantList')}><Text style={styles.seeAll}>See all</Text></Pressable>
            </View>
            {home.restaurants.length > 0 ? (
              <View style={styles.restaurantList}>
                {home.restaurants.map(restaurant => <RestaurantCard key={restaurant._id} restaurant={restaurant} onPress={() => navigation.navigate('RestaurantDetails', { restaurantId: restaurant._id })} />)}
              </View>
            ) : (
              <Text style={styles.emptyText}>No restaurants found. Try a different search.</Text>
            )}
          </>
        )}

        <Text style={styles.footer}>Made with care, served with a smile.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function FoodCard({ food, onPress }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.foodCard}>
      {food.imageUrl ? <Image source={{ uri: food.imageUrl }} style={styles.foodImage} /> : <View style={[styles.foodImage, styles.imageFallback]}><Text style={styles.fallbackIcon}>🍽️</Text></View>}
      <Text numberOfLines={1} style={styles.foodName}>{food.name}</Text>
      <Text numberOfLines={1} style={styles.foodRestaurant}>{food.restaurant?.name || 'Local kitchen'}</Text>
      <View style={styles.foodMeta}>
        <Text style={styles.foodPrice}>{formatPrice(food.price)}</Text>
        <Text style={styles.rating}>★ {Number(food.rating || 0).toFixed(1)}</Text>
      </View>
    </Pressable>
  );
}

function RestaurantCard({ restaurant, onPress }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.restaurantCard}>
      {restaurant.imageUrl ? <Image source={{ uri: restaurant.imageUrl }} style={styles.restaurantImage} /> : <View style={[styles.restaurantImage, styles.imageFallback]}><Text style={styles.fallbackIcon}>🍴</Text></View>}
      <View style={styles.restaurantInfo}>
        <Text numberOfLines={1} style={styles.restaurantName}>{restaurant.name}</Text>
        <Text numberOfLines={1} style={styles.restaurantCuisine}>{restaurant.cuisine || 'Local favourites'}</Text>
        <View style={styles.restaurantMeta}>
          <Text style={styles.rating}>★ {Number(restaurant.rating || 0).toFixed(1)}</Text>
          <Text style={styles.metaDot}>·</Text>
          <Text style={styles.restaurantTime}>{restaurant.deliveryTime || 'Delivery available'}</Text>
          <Text style={styles.metaDot}>·</Text>
          <Text style={styles.restaurantFee}>{Number(restaurant.deliveryFee || 0) === 0 ? 'Free delivery' : `${formatPrice(restaurant.deliveryFee)} delivery`}</Text>
        </View>
      </View>
      <Text style={styles.cardArrow}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFF9F3' },
  container: { flex: 1 },
  content: { paddingBottom: 24 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 22, paddingTop: 8, marginBottom: 20 },
  greeting: { color: '#8A7B71', fontSize: 12, fontWeight: '600', letterSpacing: 0.3 },
  name: { color: '#29221D', fontSize: 24, fontWeight: '800', marginTop: 4 },
  ordersButton: { height: 44, width: 44, borderRadius: 15, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F1E8E0', alignItems: 'center', justifyContent: 'center', marginLeft: 'auto' },
  ordersIcon: { fontSize: 19 },
  avatar: { height: 44, width: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FCE4D4', borderWidth: 1, borderColor: '#F4D7C4', marginLeft: 8 },
  avatarText: { color: '#C95822', fontSize: 17, fontWeight: '800' },
  cartButton: { height: 44, width: 44, borderRadius: 15, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F1E8E0', alignItems: 'center', justifyContent: 'center', marginLeft: 9 },
  cartIcon: { fontSize: 20 },
  searchBox: { flexDirection: 'row', alignItems: 'center', height: 54, marginHorizontal: 22, paddingHorizontal: 14, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F0E5DC', borderRadius: 16 },
  searchIcon: { color: '#F27735', fontSize: 25, marginRight: 9, transform: [{ rotate: '-25deg' }] },
  searchInput: { flex: 1, color: '#30251F', fontSize: 14, paddingVertical: 0 },
  clearSearch: { color: '#8A7B71', fontSize: 24, paddingHorizontal: 5 },
  promotionList: { paddingLeft: 22, paddingRight: 10, marginTop: 22 },
  promotion: { width: 310, minHeight: 142, borderRadius: 20, overflow: 'hidden', marginRight: 12, flexDirection: 'row', padding: 17, alignItems: 'center' },
  promotionCopy: { flex: 1, paddingRight: 7 },
  promotionTag: { color: '#99562F', fontSize: 9, fontWeight: '800', letterSpacing: 1.1 },
  promotionTitle: { color: '#34271F', fontSize: 18, lineHeight: 23, fontWeight: '800', marginTop: 8 },
  promotionSubtitle: { color: '#78675D', fontSize: 11, lineHeight: 16, marginTop: 5 },
  promotionImage: { width: 88, height: 94, borderRadius: 16, backgroundColor: '#F5D4C0' },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 25, marginBottom: 13, paddingHorizontal: 22 },
  sectionTitle: { color: '#29221D', fontSize: 18, fontWeight: '800' },
  sectionSubtitle: { color: '#978980', fontSize: 12, marginTop: 4 },
  seeAll: { color: '#E86524', fontSize: 12, fontWeight: '800', paddingVertical: 7, paddingLeft: 12 },
  categoryList: { paddingHorizontal: 22, paddingBottom: 2 },
  categoryChip: { minWidth: 72, height: 82, paddingHorizontal: 12, borderRadius: 17, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F1E8E0', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  selectedCategory: { backgroundColor: '#F27735', borderColor: '#F27735' },
  categoryIcon: { fontSize: 24, marginBottom: 5 },
  categoryName: { color: '#6F6259', fontSize: 11, fontWeight: '700' },
  selectedCategoryName: { color: '#FFFFFF' },
  foodList: { paddingLeft: 22, paddingRight: 10 },
  foodCard: { width: 190, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F1E8E0', borderRadius: 18, padding: 9, marginRight: 12 },
  foodImage: { width: '100%', height: 124, borderRadius: 13, backgroundColor: '#F5E9DE' },
  imageFallback: { alignItems: 'center', justifyContent: 'center' },
  fallbackIcon: { fontSize: 32 },
  foodName: { color: '#30251F', fontSize: 14, fontWeight: '800', marginTop: 10 },
  foodRestaurant: { color: '#91847B', fontSize: 11, marginTop: 3 },
  foodMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 },
  foodPrice: { color: '#E86524', fontSize: 14, fontWeight: '800' },
  rating: { color: '#5B4F47', fontSize: 11, fontWeight: '700' },
  restaurantHeader: { marginTop: 27 },
  restaurantList: { paddingHorizontal: 22 },
  restaurantCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F1E8E0', borderRadius: 17, padding: 10, marginBottom: 11 },
  restaurantImage: { width: 76, height: 76, borderRadius: 13, backgroundColor: '#F5E9DE' },
  restaurantInfo: { flex: 1, minWidth: 0, marginLeft: 12 },
  restaurantName: { color: '#30251F', fontSize: 14, fontWeight: '800' },
  restaurantCuisine: { color: '#91847B', fontSize: 11, marginTop: 4 },
  restaurantMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 9 },
  metaDot: { color: '#B7AAA0', marginHorizontal: 5, fontSize: 12 },
  restaurantTime: { color: '#75685F', fontSize: 10 },
  restaurantFee: { color: '#75685F', fontSize: 10 },
  cardArrow: { color: '#B4A69C', fontSize: 24, paddingLeft: 6 },
  emptyText: { color: '#93867D', fontSize: 13, lineHeight: 19, marginHorizontal: 22, paddingVertical: 13 },
  loading: { alignItems: 'center', paddingVertical: 80 },
  loadingText: { color: '#857970', fontSize: 13, marginTop: 13 },
  errorCard: { marginHorizontal: 22, marginTop: 20, padding: 16, borderRadius: 16, backgroundColor: '#FFF0ED', borderWidth: 1, borderColor: '#F4D0CA' },
  errorTitle: { color: '#963B30', fontSize: 15, fontWeight: '800' },
  errorText: { color: '#8A514A', fontSize: 12, lineHeight: 18, marginTop: 5 },
  retryButton: { alignSelf: 'flex-start', paddingVertical: 8 },
  retryText: { color: '#B74737', fontSize: 13, fontWeight: '800' },
  footer: { color: '#B0A39A', fontSize: 11, textAlign: 'center', marginTop: 18 },
});

export default HomeScreen;

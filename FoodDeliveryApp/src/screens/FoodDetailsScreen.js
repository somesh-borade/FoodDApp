import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import apiClient, { getErrorMessage } from '../services/apiClient';

function FoodDetailsScreen({ route, navigation }) {
  const { foodId } = route.params;
  const [food, setFood] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [cartMessage, setCartMessage] = useState('');
  const [cartError, setCartError] = useState('');

  async function addToCart() {
    setIsAdding(true);
    setCartMessage('');
    setCartError('');
    try {
      await apiClient.post('/cart/items', { foodId, quantity: 1 });
      setCartMessage(`${food.name} added to your cart.`);
    } catch (error) {
      setCartError(getErrorMessage(error));
    } finally {
      setIsAdding(false);
    }
  }

  useEffect(() => {
    let isCurrent = true;
    async function loadFood() {
      setIsLoading(true);
      setErrorMessage('');
      try {
        const response = await apiClient.get(`/foods/${foodId}`);
        if (isCurrent) setFood(response.data.food);
      } catch (error) {
        if (isCurrent) setErrorMessage(getErrorMessage(error));
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }
    loadFood();
    return () => { isCurrent = false; };
  }, [foodId]);

  return (
    <SafeAreaView style={styles.safeArea}>
      {isLoading ? (
        <View style={styles.center}><ActivityIndicator size="large" color="#F27735" /></View>
      ) : errorMessage ? (
        <View style={styles.center}><Text style={styles.error}>{errorMessage}</Text><Pressable onPress={() => navigation.goBack()} style={styles.goBack}><Text style={styles.goBackText}>Go back</Text></Pressable></View>
      ) : food ? (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.hero}>
            {food.imageUrl ? <Image source={{ uri: food.imageUrl }} style={styles.heroImage} /> : <View style={[styles.heroImage, styles.imageFallback]}><Text style={styles.heroIcon}>🍽️</Text></View>}
            <Pressable onPress={() => navigation.goBack()} style={styles.backButton}><Text style={styles.backText}>‹</Text></Pressable>
          </View>
          <View style={styles.details}>
            {!!food.category?.name && <Text style={styles.category}>{food.category.icon}  {food.category.name}</Text>}
            <Text style={styles.name}>{food.name}</Text>
            <View style={styles.ratingRow}><Text style={styles.rating}>★ {Number(food.rating || 0).toFixed(1)}</Text><Text style={styles.ratingNote}>Popular with local food lovers</Text></View>
            <Text style={styles.description}>{food.description || 'Prepared fresh by the restaurant.'}</Text>
            <View style={styles.priceCard}><Text style={styles.priceLabel}>Price</Text><Text style={styles.price}>{formatPrice(food.price)}</Text></View>
            {!!cartMessage && <Text style={styles.cartMessage}>{cartMessage}</Text>}
            {!!cartError && <Text style={styles.cartError}>{cartError}</Text>}
            <Pressable accessibilityRole="button" disabled={isAdding} onPress={addToCart} style={[styles.addButton, isAdding && styles.disabledButton]}>
              {isAdding ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.addButtonText}>Add to cart · {formatPrice(food.price)}</Text>}
            </Pressable>
            {!!cartMessage && <Pressable onPress={() => navigation.navigate('CustomerTabs', { screen: 'Cart' })} style={styles.viewCart}><Text style={styles.viewCartText}>View cart</Text></Pressable>}

            {!!food.restaurant && (
              <View style={styles.restaurantSection}>
                <Text style={styles.sectionTitle}>From this restaurant</Text>
                <Pressable onPress={() => navigation.navigate('RestaurantDetails', { restaurantId: food.restaurant._id })} style={styles.restaurantCard}>
                  {food.restaurant.imageUrl ? <Image source={{ uri: food.restaurant.imageUrl }} style={styles.restaurantImage} /> : <View style={[styles.restaurantImage, styles.imageFallback]}><Text style={styles.restaurantIcon}>🍴</Text></View>}
                  <View style={styles.restaurantCopy}>
                    <Text style={styles.restaurantName}>{food.restaurant.name}</Text>
                    <Text numberOfLines={1} style={styles.restaurantCuisine}>{food.restaurant.cuisine}</Text>
                    <Text style={styles.restaurantMeta}>★ {Number(food.restaurant.rating || 0).toFixed(1)} · {food.restaurant.deliveryTime}</Text>
                  </View>
                  <Text style={styles.chevron}>›</Text>
                </Pressable>
              </View>
            )}
          </View>
        </ScrollView>
      ) : null}
    </SafeAreaView>
  );
}

function formatPrice(value) { return `₹${Number(value).toFixed(0)}`; }

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFF9F3' },
  content: { paddingBottom: 28 },
  hero: { height: 290, position: 'relative' },
  heroImage: { width: '100%', height: '100%', backgroundColor: '#F3E5DA' },
  imageFallback: { alignItems: 'center', justifyContent: 'center' },
  heroIcon: { fontSize: 68 },
  backButton: { position: 'absolute', top: 12, left: 18, width: 42, height: 42, borderRadius: 14, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  backText: { color: '#47372E', fontSize: 34, lineHeight: 37, marginTop: -3 },
  details: { paddingHorizontal: 22, paddingTop: 19 },
  category: { color: '#E86524', fontSize: 11, fontWeight: '800', marginBottom: 7 },
  name: { color: '#29221D', fontSize: 27, lineHeight: 33, fontWeight: '800' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 9 },
  rating: { color: '#5B4F47', fontSize: 12, fontWeight: '800' },
  ratingNote: { color: '#978980', fontSize: 11, marginLeft: 10 },
  description: { color: '#82766E', fontSize: 14, lineHeight: 21, marginTop: 17 },
  priceCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F1E8E0', borderRadius: 16, paddingHorizontal: 16, paddingVertical: 14, marginTop: 20 },
  priceLabel: { color: '#75685F', fontSize: 13, fontWeight: '600' },
  price: { color: '#E86524', fontSize: 20, fontWeight: '800' },
  addButton: { height: 54, alignItems: 'center', justifyContent: 'center', borderRadius: 16, backgroundColor: '#F27735', marginTop: 13 },
  disabledButton: { opacity: 0.7 },
  addButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  cartMessage: { color: '#367A45', fontSize: 12, fontWeight: '600', marginTop: 11 },
  cartError: { color: '#B83225', fontSize: 12, marginTop: 11 },
  viewCart: { alignSelf: 'center', padding: 10, marginTop: 2 },
  viewCartText: { color: '#E86524', fontSize: 13, fontWeight: '800' },
  restaurantSection: { marginTop: 25 },
  sectionTitle: { color: '#29221D', fontSize: 17, fontWeight: '800', marginBottom: 11 },
  restaurantCard: { flexDirection: 'row', alignItems: 'center', padding: 10, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F1E8E0', borderRadius: 16 },
  restaurantImage: { width: 66, height: 66, borderRadius: 12, backgroundColor: '#F5E9DE' },
  restaurantIcon: { fontSize: 25 },
  restaurantCopy: { flex: 1, minWidth: 0, marginHorizontal: 11 },
  restaurantName: { color: '#30251F', fontSize: 14, fontWeight: '800' },
  restaurantCuisine: { color: '#91847B', fontSize: 11, marginTop: 4 },
  restaurantMeta: { color: '#75685F', fontSize: 10, marginTop: 7 },
  chevron: { color: '#B4A69C', fontSize: 24 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  error: { color: '#A43F33', fontSize: 14, textAlign: 'center' },
  goBack: { padding: 12, marginTop: 8 },
  goBackText: { color: '#E86524', fontWeight: '700' },
});

export default FoodDetailsScreen;

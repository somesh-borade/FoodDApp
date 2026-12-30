import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import apiClient, { getErrorMessage } from '../services/apiClient';

const emptyCart = { items: [], subtotal: 0, deliveryFee: 0, total: 0 };

function CartScreen({ navigation }) {
  const [cart, setCart] = useState(emptyCart);
  const [isLoading, setIsLoading] = useState(true);
  const [busyFoodId, setBusyFoodId] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [reloadNumber, setReloadNumber] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    async function loadCart() {
      setErrorMessage('');
      try {
        const response = await apiClient.get('/cart');
        if (isCurrent) setCart(response.data);
      } catch (error) {
        if (isCurrent) setErrorMessage(getErrorMessage(error));
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }
    loadCart();
    return () => { isCurrent = false; };
  }, [reloadNumber]);

  async function changeQuantity(item, quantity) {
    setBusyFoodId(item.foodId);
    setErrorMessage('');
    try {
      const response = quantity < 1
        ? await apiClient.delete(`/cart/items/${item.foodId}`)
        : await apiClient.patch(`/cart/items/${item.foodId}`, { quantity });
      setCart(response.data);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setBusyFoodId('');
    }
  }

  function continueShopping() {
    navigation.navigate('Home');
  }

  function openCheckout() {
    navigation.navigate('Checkout');
  }

  if (isLoading) {
    return <SafeAreaView style={styles.safeArea}><View style={styles.center}><ActivityIndicator size="large" color="#F27735" /></View></SafeAreaView>;
  }

  if (errorMessage && !cart.items.length) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.topBar}><Pressable onPress={() => navigation.goBack()} style={styles.backButton}><Text style={styles.backText}>‹</Text></Pressable><Text style={styles.title}>Your cart</Text></View>
        <View style={styles.emptyState}>
          <Text style={styles.error}>{errorMessage}</Text>
          <Pressable onPress={() => { setIsLoading(true); setReloadNumber(value => value + 1); }} style={styles.shopButton}><Text style={styles.shopButtonText}>Try again</Text></Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (!cart.items.length && !errorMessage) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.topBar}><Pressable onPress={() => navigation.goBack()} style={styles.backButton}><Text style={styles.backText}>‹</Text></Pressable><Text style={styles.title}>Your cart</Text></View>
        <View style={styles.emptyState}>
          <View style={styles.emptyIconCircle}><Text style={styles.emptyIcon}>🛍️</Text></View>
          <Text style={styles.emptyTitle}>Your cart is taking a break</Text>
          <Text style={styles.emptyText}>Add a dish you love and it’ll show up here.</Text>
          <Pressable onPress={continueShopping} style={styles.shopButton}><Text style={styles.shopButtonText}>Explore food</Text></Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backButton}><Text style={styles.backText}>‹</Text></Pressable>
        <View><Text style={styles.title}>Your cart</Text><Text style={styles.subtitle}>{cart.items.length} {cart.items.length === 1 ? 'item' : 'items'}</Text></View>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {!!errorMessage && <Text accessibilityRole="alert" style={styles.error}>{errorMessage}</Text>}
        {cart.items.map(item => (
          <View key={item.foodId} style={[styles.itemCard, !item.isAvailable && styles.unavailableCard]}>
            {item.food?.imageUrl ? <Image source={{ uri: item.food.imageUrl }} style={styles.foodImage} /> : <View style={[styles.foodImage, styles.imageFallback]}><Text style={styles.fallbackIcon}>🍽️</Text></View>}
            <View style={styles.itemInfo}>
              <Text numberOfLines={1} style={styles.foodName}>{item.food?.name || 'Food item unavailable'}</Text>
              {!!item.food?.restaurantName && <Text numberOfLines={1} style={styles.restaurantName}>{item.food.restaurantName}</Text>}
              {!item.isAvailable && <Text style={styles.unavailableText}>Currently unavailable · remove to continue</Text>}
              <View style={styles.itemBottom}>
                <Text style={styles.itemPrice}>{formatPrice(item.lineTotal)}</Text>
                {item.isAvailable && (
                  <View style={styles.quantityControl}>
                    <Pressable disabled={busyFoodId === item.foodId} accessibilityLabel="Decrease quantity" onPress={() => changeQuantity(item, item.quantity - 1)} style={styles.quantityButton}>
                      <Text style={styles.quantityButtonText}>−</Text>
                    </Pressable>
                    {busyFoodId === item.foodId ? <ActivityIndicator size="small" color="#F27735" style={styles.quantityLoading} /> : <Text style={styles.quantityText}>{item.quantity}</Text>}
                    <Pressable disabled={busyFoodId === item.foodId || item.quantity >= 99} accessibilityLabel="Increase quantity" onPress={() => changeQuantity(item, item.quantity + 1)} style={styles.quantityButton}>
                      <Text style={styles.quantityButtonText}>+</Text>
                    </Pressable>
                  </View>
                )}
                {!item.isAvailable && (
                  <Pressable disabled={busyFoodId === item.foodId} onPress={() => changeQuantity(item, 0)} style={styles.removeButton}>
                    <Text style={styles.removeText}>{busyFoodId === item.foodId ? 'Removing…' : 'Remove'}</Text>
                  </Pressable>
                )}
              </View>
            </View>
          </View>
        ))}

        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Order summary</Text>
          <SummaryRow label="Subtotal" value={formatPrice(cart.subtotal)} />
          <SummaryRow label="Delivery fee" value={cart.deliveryFee === 0 ? 'Calculated at checkout' : formatPrice(cart.deliveryFee)} />
          <View style={styles.divider} />
          <SummaryRow label="Total" value={formatPrice(cart.total)} strong />
        </View>
        <Text style={styles.totalNote}>Food prices are refreshed from the menu. Delivery is calculated when you add an address.</Text>
        <Pressable onPress={openCheckout} style={styles.continueButton}><Text style={styles.continueText}>Proceed to checkout</Text></Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function SummaryRow({ label, value, strong }) {
  return <View style={styles.summaryRow}><Text style={[styles.summaryLabel, strong && styles.totalLabel]}>{label}</Text><Text style={[styles.summaryValue, strong && styles.totalValue]}>{value}</Text></View>;
}

function formatPrice(value) { return `₹${Number(value || 0).toFixed(0)}`; }

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFF9F3' },
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 17 },
  backButton: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  backText: { color: '#47372E', fontSize: 34, lineHeight: 37, marginTop: -3 },
  title: { color: '#29221D', fontSize: 23, fontWeight: '800' },
  subtitle: { color: '#8A7B71', fontSize: 12, marginTop: 2 },
  content: { paddingHorizontal: 20, paddingBottom: 25 },
  itemCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F1E8E0', borderRadius: 17, padding: 10, marginBottom: 11 },
  unavailableCard: { borderColor: '#E7C5BF' },
  foodImage: { width: 78, height: 82, borderRadius: 13, backgroundColor: '#F5E9DE' },
  imageFallback: { alignItems: 'center', justifyContent: 'center' },
  fallbackIcon: { fontSize: 27 },
  itemInfo: { flex: 1, minWidth: 0, marginLeft: 11 },
  foodName: { color: '#30251F', fontSize: 13, fontWeight: '800' },
  restaurantName: { color: '#91847B', fontSize: 10, marginTop: 3 },
  unavailableText: { color: '#A43F33', fontSize: 10, marginTop: 5 },
  itemBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 9 },
  itemPrice: { color: '#E86524', fontSize: 13, fontWeight: '800' },
  quantityControl: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF5ED', borderRadius: 12, height: 33 },
  quantityButton: { width: 34, height: 33, alignItems: 'center', justifyContent: 'center' },
  quantityButtonText: { color: '#E86524', fontSize: 20, fontWeight: '700', marginTop: -2 },
  quantityText: { color: '#30251F', fontSize: 12, fontWeight: '800', minWidth: 22, textAlign: 'center' },
  quantityLoading: { width: 22 },
  removeButton: { padding: 5 },
  removeText: { color: '#A43F33', fontSize: 11, fontWeight: '700' },
  summaryCard: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F1E8E0', borderRadius: 18, padding: 16, marginTop: 10 },
  summaryTitle: { color: '#30251F', fontSize: 15, fontWeight: '800', marginBottom: 12 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 6 },
  summaryLabel: { color: '#82766E', fontSize: 12 },
  summaryValue: { color: '#554840', fontSize: 12, fontWeight: '700' },
  divider: { height: 1, backgroundColor: '#F0E5DC', marginVertical: 8 },
  totalLabel: { color: '#30251F', fontSize: 14, fontWeight: '800' },
  totalValue: { color: '#E86524', fontSize: 17, fontWeight: '800' },
  totalNote: { color: '#978980', fontSize: 11, lineHeight: 16, marginTop: 10, marginHorizontal: 2 },
  continueButton: { height: 52, borderRadius: 16, backgroundColor: '#F27735', alignItems: 'center', justifyContent: 'center', marginTop: 18 },
  continueText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28, paddingBottom: 60 },
  emptyIconCircle: { width: 104, height: 104, borderRadius: 52, backgroundColor: '#FCE4D4', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  emptyIcon: { fontSize: 47 },
  emptyTitle: { color: '#30251F', fontSize: 18, fontWeight: '800', textAlign: 'center' },
  emptyText: { color: '#8A7B71', fontSize: 13, textAlign: 'center', lineHeight: 20, marginTop: 8 },
  shopButton: { height: 49, minWidth: 150, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F27735', borderRadius: 15, marginTop: 22 },
  shopButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  error: { color: '#A43F33', fontSize: 12, marginBottom: 10 },
});

export default CartScreen;

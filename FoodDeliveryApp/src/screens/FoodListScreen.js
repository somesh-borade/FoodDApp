import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import apiClient, { getErrorMessage } from '../services/apiClient';

function FoodListScreen({ navigation }) {
  const [searchText, setSearchText] = useState('');
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let isCurrent = true;
    async function loadFoods() {
      setIsLoading(true);
      setErrorMessage('');
      const params = {};
      if (search) params.search = search;
      if (selectedCategory) params.category = selectedCategory;
      try {
        const response = await apiClient.get('/foods', { params });
        if (isCurrent) {
          setFoods(response.data.foods);
          setCategories(response.data.categories);
        }
      } catch (error) {
        if (isCurrent) setErrorMessage(getErrorMessage(error));
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }
    loadFoods();
    return () => { isCurrent = false; };
  }, [search, selectedCategory]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backButton}><Text style={styles.backText}>‹</Text></Pressable>
        <View><Text style={styles.title}>Explore food</Text><Text style={styles.subtitle}>Something tasty is waiting</Text></View>
      </View>
      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>⌕</Text>
        <TextInput
          value={searchText}
          onChangeText={setSearchText}
          onSubmitEditing={() => setSearch(searchText.trim())}
          returnKeyType="search"
          placeholder="Search dishes"
          placeholderTextColor="#A99D94"
          style={styles.searchInput}
        />
        {!!searchText && <Pressable onPress={() => { setSearchText(''); setSearch(''); }}><Text style={styles.clear}>×</Text></Pressable>}
      </View>

      {categories.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categories}>
          <CategoryChip name="All" icon="✨" selected={!selectedCategory} onPress={() => setSelectedCategory('')} />
          {categories.map(category => (
            <CategoryChip
              key={category._id}
              name={category.name}
              icon={category.icon}
              selected={selectedCategory === category._id}
              onPress={() => setSelectedCategory(current => current === category._id ? '' : category._id)}
            />
          ))}
        </ScrollView>
      )}

      {isLoading ? (
        <View style={styles.center}><ActivityIndicator size="large" color="#F27735" /></View>
      ) : errorMessage ? (
        <View style={styles.center}><Text style={styles.error}>{errorMessage}</Text></View>
      ) : foods.length === 0 ? (
        <View style={styles.center}><Text style={styles.emptyTitle}>No dishes found</Text><Text style={styles.emptyText}>Try a different search or category.</Text></View>
      ) : (
        <ScrollView contentContainerStyle={styles.foodList}>
          {foods.map(food => (
            <Pressable key={food._id} onPress={() => navigation.navigate('FoodDetails', { foodId: food._id })} style={styles.foodCard}>
              {food.imageUrl ? <Image source={{ uri: food.imageUrl }} style={styles.foodImage} /> : <View style={[styles.foodImage, styles.imageFallback]}><Text style={styles.fallback}>🍽️</Text></View>}
              <View style={styles.foodCopy}>
                <Text style={styles.foodName}>{food.name}</Text>
                <Text numberOfLines={2} style={styles.description}>{food.description}</Text>
                <Text style={styles.restaurant}>{food.restaurant?.name || 'Local kitchen'}</Text>
                <View style={styles.foodMeta}><Text style={styles.price}>{formatPrice(food.price)}</Text><Text style={styles.rating}>★ {Number(food.rating || 0).toFixed(1)}</Text></View>
              </View>
              <Text style={styles.chevron}>›</Text>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function CategoryChip({ name, icon, selected, onPress }) {
  return (
    <Pressable onPress={onPress} style={[styles.category, selected && styles.selectedCategory]}>
      <Text style={styles.categoryIcon}>{icon || '🍽️'}</Text>
      <Text style={[styles.categoryName, selected && styles.selectedCategoryName]}>{name}</Text>
    </Pressable>
  );
}

function formatPrice(value) { return `₹${Number(value).toFixed(0)}`; }

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFF9F3' },
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 18 },
  backButton: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  backText: { color: '#47372E', fontSize: 34, lineHeight: 37, marginTop: -3 },
  title: { color: '#29221D', fontSize: 24, fontWeight: '800' },
  subtitle: { color: '#8A7B71', fontSize: 12, marginTop: 3 },
  searchBox: { height: 52, flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, marginBottom: 12, paddingHorizontal: 14, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F0E5DC', borderRadius: 15 },
  searchIcon: { color: '#F27735', fontSize: 23, marginRight: 8 },
  searchInput: { flex: 1, color: '#30251F', fontSize: 14, paddingVertical: 0 },
  clear: { color: '#8A7B71', fontSize: 24, paddingHorizontal: 5 },
  categories: { paddingHorizontal: 20, paddingBottom: 14 },
  category: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 13, height: 38, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F1E8E0', borderRadius: 20, marginRight: 8 },
  selectedCategory: { backgroundColor: '#F27735', borderColor: '#F27735' },
  categoryIcon: { fontSize: 15, marginRight: 5 },
  categoryName: { color: '#6F6259', fontSize: 11, fontWeight: '700' },
  selectedCategoryName: { color: '#FFFFFF' },
  foodList: { paddingHorizontal: 20, paddingBottom: 24 },
  foodCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F1E8E0', borderRadius: 17, padding: 10, marginBottom: 11 },
  foodImage: { width: 90, height: 100, borderRadius: 13, backgroundColor: '#F5E9DE' },
  imageFallback: { alignItems: 'center', justifyContent: 'center' },
  fallback: { fontSize: 31 },
  foodCopy: { flex: 1, minWidth: 0, marginHorizontal: 11 },
  foodName: { color: '#30251F', fontSize: 14, fontWeight: '800' },
  description: { color: '#91847B', fontSize: 11, lineHeight: 15, marginTop: 4 },
  restaurant: { color: '#766960', fontSize: 10, fontWeight: '600', marginTop: 6 },
  foodMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 7 },
  price: { color: '#E86524', fontSize: 13, fontWeight: '800' },
  rating: { color: '#5B4F47', fontSize: 11, fontWeight: '700' },
  chevron: { color: '#B4A69C', fontSize: 24 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  error: { color: '#A43F33', textAlign: 'center', fontSize: 14 },
  emptyTitle: { color: '#30251F', fontSize: 17, fontWeight: '800' },
  emptyText: { color: '#8A7B71', fontSize: 13, marginTop: 6 },
});

export default FoodListScreen;

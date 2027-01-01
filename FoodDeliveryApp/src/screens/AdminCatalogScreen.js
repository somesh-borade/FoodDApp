import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import apiClient, { getErrorMessage } from '../services/apiClient';
import AppDialog from '../components/AppDialog';

const catalogInfo = {
  categories: { title: 'Categories', endpoint: '/admin/categories', name: item => item.name, detail: item => item.icon || 'Food category' },
  restaurants: { title: 'Restaurants', endpoint: '/admin/restaurants', name: item => item.name, detail: item => `${item.cuisine || 'Restaurant'} · ${item.isActive ? 'Active' : 'Hidden'}` },
  foods: { title: 'Food menu', endpoint: '/admin/foods', name: item => item.name, detail: item => `₹${item.price} · ${item.restaurant?.name || 'Restaurant'}` },
};

export default function AdminCatalogScreen({ route, navigation }) {
  const type = route.params?.type || 'foods';
  const info = catalogInfo[type];
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [itemToDelete, setItemToDelete] = useState(null);

  const loadItems = useCallback(async () => {
    try { setMessage(''); const response = await apiClient.get(info.endpoint); setItems(response.data[type] || []); }
    catch (error) { setMessage(getErrorMessage(error)); }
    finally { setLoading(false); }
  }, [info.endpoint, type]);
  useFocusEffect(useCallback(() => { loadItems(); }, [loadItems]));

  function deleteItem(item) {
    setItemToDelete(item);
  }

  async function confirmDeleteItem() {
    if (!itemToDelete) return;
    try { await apiClient.delete(`${info.endpoint}/${itemToDelete._id}`); setItemToDelete(null); await loadItems(); }
    catch (error) { setMessage(getErrorMessage(error)); setItemToDelete(null); }
  }

  return <SafeAreaView style={styles.page}><ScrollView contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={loading} onRefresh={loadItems} tintColor="#F27735" />}>
    <View style={styles.header}><View style={styles.heading}><Pressable onPress={() => navigation.goBack()} style={styles.back}><Text style={styles.backText}>‹</Text></Pressable><View><Text style={styles.kicker}>CATALOG</Text><Text style={styles.title}>{info.title}</Text></View></View><Pressable style={styles.add} onPress={() => navigation.navigate('AdminCatalogForm', { type })}><Text style={styles.addText}>+ Add</Text></Pressable></View>
    {!!message && <Text style={styles.error}>{message}</Text>}
    {loading && items.length === 0 ? <ActivityIndicator size="large" color="#F27735" /> : items.length === 0 ? <Text style={styles.empty}>Nothing here yet. Add your first item.</Text> : items.map(item => <View key={item._id} style={styles.card}><View style={styles.itemText}><Text style={styles.name}>{info.name(item)}</Text><Text style={styles.detail}>{info.detail(item)}</Text></View><Pressable onPress={() => navigation.navigate('AdminCatalogForm', { type, item })} style={styles.action}><Text style={styles.actionText}>Edit</Text></Pressable><Pressable onPress={() => deleteItem(item)} style={styles.delete}><Text style={styles.deleteText}>Delete</Text></Pressable></View>)}
  </ScrollView><AppDialog visible={!!itemToDelete} title={`Delete ${itemToDelete ? info.name(itemToDelete) : 'item'}?`} message="This action cannot be undone." confirmText="Delete" cancelText="Keep item" danger onConfirm={confirmDeleteItem} onCancel={() => setItemToDelete(null)} /></SafeAreaView>;
}

const styles = StyleSheet.create({ page: { flex: 1, backgroundColor: '#FFF9F3' }, content: { padding: 20, paddingBottom: 36 }, header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }, heading: { flexDirection: 'row', alignItems: 'center', gap: 9 }, back: { paddingRight: 4 }, backText: { color: '#E86524', fontSize: 32 }, kicker: { color: '#E86524', fontSize: 11, fontWeight: '800', letterSpacing: 1 }, title: { color: '#29221D', fontSize: 27, fontWeight: '800', marginTop: 4 }, add: { backgroundColor: '#F27735', borderRadius: 12, paddingHorizontal: 15, paddingVertical: 11 }, addText: { color: '#FFFFFF', fontWeight: '800' }, card: { backgroundColor: '#FFFFFF', borderRadius: 15, padding: 14, marginBottom: 10, flexDirection: 'row', alignItems: 'center' }, itemText: { flex: 1, paddingRight: 6 }, name: { color: '#29221D', fontSize: 15, fontWeight: '700' }, detail: { color: '#857970', fontSize: 12, marginTop: 5 }, action: { backgroundColor: '#FFF0E5', borderRadius: 9, paddingHorizontal: 11, paddingVertical: 9, marginLeft: 5 }, actionText: { color: '#D6531C', fontWeight: '700' }, delete: { padding: 8 }, deleteText: { color: '#B83225', fontWeight: '700', fontSize: 12 }, empty: { color: '#857970', textAlign: 'center', marginTop: 36 }, error: { color: '#B83225', marginBottom: 12 }, });

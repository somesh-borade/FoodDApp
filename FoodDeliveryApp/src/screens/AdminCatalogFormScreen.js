import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AuthButton from '../components/AuthButton';
import apiClient, { getErrorMessage } from '../services/apiClient';

const endpoints = { categories: '/admin/categories', restaurants: '/admin/restaurants', foods: '/admin/foods' };

export default function AdminCatalogFormScreen({ route, navigation }) {
  const { type, item } = route.params;
  const isFood = type === 'foods';
  const isRestaurant = type === 'restaurants';
  const [fields, setFields] = useState({});
  const [choices, setChoices] = useState({ categories: [], restaurants: [] });
  const [loading, setLoading] = useState(isFood);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const initial = { ...item };
    initial.isActive = item?.isActive !== false;
    initial.isAvailable = item?.isAvailable !== false;
    if (item?.category?._id) initial.categoryId = item.category._id;
    if (item?.restaurant?._id) initial.restaurantId = item.restaurant._id;
    setFields(initial);
    if (isFood) {
      Promise.all([apiClient.get('/admin/categories'), apiClient.get('/admin/restaurants')])
        .then(([categories, restaurants]) => setChoices({ categories: categories.data.categories || [], restaurants: restaurants.data.restaurants || [] }))
        .catch(error => setMessage(getErrorMessage(error)))
        .finally(() => setLoading(false));
    }
  }, [isFood, item]);

  function setField(name, value) { setFields(current => ({ ...current, [name]: value })); }
  async function save() {
    setMessage('');
    if (!String(fields.name || '').trim()) return setMessage('Enter a name.');
    if (isFood && (!fields.categoryId || !fields.restaurantId || !String(fields.price || '').trim())) return setMessage('Enter a price and choose a category and restaurant.');
    setSaving(true);
    try {
      const body = { ...fields };
      if (isFood) { body.price = Number(fields.price); body.rating = fields.rating === '' || fields.rating === undefined ? 0 : Number(fields.rating); body.isAvailable = fields.isAvailable !== false; }
      if (isRestaurant || type === 'categories') body.isActive = fields.isActive !== false;
      if (isRestaurant) { body.deliveryFee = Number(fields.deliveryFee) || 0; body.rating = Number(fields.rating) || 0; }
      if (item?._id) await apiClient.patch(`${endpoints[type]}/${item._id}`, body);
      else await apiClient.post(endpoints[type], body);
      navigation.goBack();
    } catch (error) { setMessage(getErrorMessage(error)); }
    finally { setSaving(false); }
  }

  const title = item ? `Edit ${type === 'foods' ? 'food' : type.slice(0, -1)}` : `Add ${type === 'foods' ? 'food' : type.slice(0, -1)}`;
  if (loading) return <SafeAreaView style={styles.page}><ActivityIndicator style={styles.loading} size="large" color="#F27735" /></SafeAreaView>;
  return <SafeAreaView style={styles.page}><ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
    <Pressable onPress={() => navigation.goBack()} style={styles.back}><Text style={styles.backText}>‹ Back</Text></Pressable><Text style={styles.title}>{title}</Text>
    <Field label="Name *" value={fields.name} onChangeText={value => setField('name', value)} />
    <Field label="Slug (optional)" value={fields.slug} onChangeText={value => setField('slug', value)} />
    {type === 'categories' && <><Field label="Icon (emoji or short text)" value={fields.icon} onChangeText={value => setField('icon', value)} /><Field label="Image URL" value={fields.imageUrl} onChangeText={value => setField('imageUrl', value)} /><Availability label="Category active" description="Active categories appear in the customer app." value={fields.isActive !== false} onChange={value => setField('isActive', value)} /></>}
    {isRestaurant && <><Field label="Cuisine" value={fields.cuisine} onChangeText={value => setField('cuisine', value)} /><Field label="Description" value={fields.description} onChangeText={value => setField('description', value)} multiline /><Field label="Image URL" value={fields.imageUrl} onChangeText={value => setField('imageUrl', value)} /><Field label="Delivery time" value={fields.deliveryTime} onChangeText={value => setField('deliveryTime', value)} placeholder="25-35 min" /><Field label="Delivery fee" value={String(fields.deliveryFee ?? '')} onChangeText={value => setField('deliveryFee', value)} keyboardType="decimal-pad" /><Field label="Rating (0-5)" value={String(fields.rating ?? '')} onChangeText={value => setField('rating', value)} keyboardType="decimal-pad" /><Availability label="Restaurant active" description="Inactive restaurants are hidden from customers." value={fields.isActive !== false} onChange={value => setField('isActive', value)} /></>}
    {isFood && <><Field label="Description" value={fields.description} onChangeText={value => setField('description', value)} multiline /><Field label="Price *" value={String(fields.price ?? '')} onChangeText={value => setField('price', value)} keyboardType="decimal-pad" /><Field label="Image URL" value={fields.imageUrl} onChangeText={value => setField('imageUrl', value)} /><Field label="Rating (0-5)" value={String(fields.rating ?? '')} onChangeText={value => setField('rating', value)} keyboardType="decimal-pad" />
      <Choice label="Category *" items={choices.categories} selectedId={fields.categoryId} onSelect={value => setField('categoryId', value)} />
      <Choice label="Restaurant *" items={choices.restaurants} selectedId={fields.restaurantId} onSelect={value => setField('restaurantId', value)} />
      <Availability label="Food available" description="Unavailable food is hidden from customers and cannot be ordered." value={fields.isAvailable !== false} onChange={value => setField('isAvailable', value)} />
    </>}
    {!!message && <Text style={styles.error}>{message}</Text>}<AuthButton title={item ? 'Save changes' : 'Create'} loading={saving} onPress={save} />
  </ScrollView></SafeAreaView>;
}

function Field({ label, value, onChangeText, ...props }) { return <View style={styles.field}><Text style={styles.label}>{label}</Text><TextInput value={value == null ? '' : String(value)} onChangeText={onChangeText} placeholderTextColor="#A99C92" style={[styles.input, props.multiline && styles.multiline]} {...props} /></View>; }
function Choice({ label, items, selectedId, onSelect }) { return <View style={styles.field}><Text style={styles.label}>{label}</Text><View style={styles.choices}>{items.map(item => <Pressable key={item._id} onPress={() => onSelect(item._id)} style={[styles.choice, selectedId === item._id && styles.selected]}><Text style={[styles.choiceText, selectedId === item._id && styles.selectedText]}>{item.name}</Text></Pressable>)}</View></View>; }
function Availability({ label, description, value, onChange }) { return <View style={styles.availability}><View style={styles.availabilityCopy}><Text style={styles.label}>{label}</Text><Text style={styles.availabilityHint}>{description}</Text></View><Switch value={value} onValueChange={onChange} trackColor={{ false: '#D8CCC2', true: '#F7B28D' }} thumbColor={value ? '#F27735' : '#FFFFFF'} /></View>; }

const styles = StyleSheet.create({ page: { flex: 1, backgroundColor: '#FFF9F3' }, content: { padding: 20, paddingBottom: 40 }, loading: { marginTop: 80 }, back: { alignSelf: 'flex-start', paddingVertical: 6 }, backText: { color: '#E86524', fontWeight: '700' }, title: { color: '#29221D', fontSize: 27, fontWeight: '800', marginBottom: 20 }, field: { marginBottom: 14 }, label: { color: '#51463F', fontWeight: '700', marginBottom: 7 }, input: { backgroundColor: '#FFFFFF', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, color: '#29221D', borderWidth: 1, borderColor: '#F0E5DC' }, multiline: { minHeight: 80, textAlignVertical: 'top' }, choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, choice: { backgroundColor: '#FFFFFF', paddingVertical: 10, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, borderColor: '#F0E5DC' }, selected: { backgroundColor: '#F27735', borderColor: '#F27735' }, choiceText: { color: '#51463F' }, selectedText: { color: '#FFFFFF', fontWeight: '700' }, availability: { backgroundColor: '#FFFFFF', borderRadius: 13, paddingHorizontal: 13, paddingVertical: 11, marginBottom: 16, flexDirection: 'row', alignItems: 'center' }, availabilityCopy: { flex: 1, paddingRight: 8 }, availabilityHint: { color: '#857970', fontSize: 12, lineHeight: 16 }, error: { color: '#B83225', marginBottom: 12 }, });

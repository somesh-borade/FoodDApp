import React from 'react';
import { StatusBar, StyleSheet, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import ForgotPasswordScreen from './src/screens/ForgotPasswordScreen';
import CartScreen from './src/screens/CartScreen';
import AddressFormScreen from './src/screens/AddressFormScreen';
import CheckoutScreen from './src/screens/CheckoutScreen';
import PaymentScreen from './src/screens/PaymentScreen';
import OrderConfirmationScreen from './src/screens/OrderConfirmationScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import ChangePasswordScreen from './src/screens/ChangePasswordScreen';
import ManageAddressesScreen from './src/screens/ManageAddressesScreen';
import OrdersScreen from './src/screens/OrdersScreen';
import OrderDetailsScreen from './src/screens/OrderDetailsScreen';
import FoodDetailsScreen from './src/screens/FoodDetailsScreen';
import FoodListScreen from './src/screens/FoodListScreen';
import HomeScreen from './src/screens/HomeScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import RestaurantDetailsScreen from './src/screens/RestaurantDetailsScreen';
import RestaurantListScreen from './src/screens/RestaurantListScreen';
import SplashScreen from './src/screens/SplashScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import AdminLoginScreen from './src/screens/AdminLoginScreen';
import AdminDashboardScreen from './src/screens/AdminDashboardScreen';
import AdminCatalogScreen from './src/screens/AdminCatalogScreen';
import AdminCatalogFormScreen from './src/screens/AdminCatalogFormScreen';
import AdminOrdersScreen from './src/screens/AdminOrdersScreen';
import AdminUsersScreen from './src/screens/AdminUsersScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const tabIcons = { Home: '⌂', Cart: '▣', Orders: '☷', Profile: '○' };

function TabIcon({ name, color }) {
  return <Text style={[styles.tabIcon, { color }]}>{tabIcons[name]}</Text>;
}

const homeTabIcon = ({ color }) => <TabIcon name="Home" color={color} />;
const cartTabIcon = ({ color }) => <TabIcon name="Cart" color={color} />;
const ordersTabIcon = ({ color }) => <TabIcon name="Orders" color={color} />;
const profileTabIcon = ({ color }) => <TabIcon name="Profile" color={color} />;

function CustomerTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#F27735',
        tabBarInactiveTintColor: '#93877E',
        tabBarHideOnKeyboard: true,
        tabBarStyle: { height: 62, paddingTop: 6, paddingBottom: 7, backgroundColor: '#FFFFFF', borderTopColor: '#F1E8E0' },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarIcon: homeTabIcon }} />
      <Tab.Screen name="Cart" component={CartScreen} options={{ tabBarIcon: cartTabIcon }} />
      <Tab.Screen name="Orders" component={OrdersScreen} options={{ tabBarIcon: ordersTabIcon }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarIcon: profileTabIcon }} />
    </Tab.Navigator>
  );
}

function AppNavigation() {
  const { user, isLoading } = useAuth();

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isLoading ? (
          <Stack.Screen name="Splash" component={SplashScreen} />
        ) : user?.role === 'admin' ? (
          <>
            <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />
            <Stack.Screen name="AdminCatalog" component={AdminCatalogScreen} />
            <Stack.Screen name="AdminCatalogForm" component={AdminCatalogFormScreen} />
            <Stack.Screen name="AdminOrders" component={AdminOrdersScreen} />
            <Stack.Screen name="AdminUsers" component={AdminUsersScreen} />
          </>
        ) : user ? (
          <>
            <Stack.Screen name="CustomerTabs" component={CustomerTabs} />
            <Stack.Screen name="Checkout" component={CheckoutScreen} />
            <Stack.Screen name="AddressForm" component={AddressFormScreen} />
            <Stack.Screen name="Payment" component={PaymentScreen} />
            <Stack.Screen name="OrderConfirmation" component={OrderConfirmationScreen} />
            <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
            <Stack.Screen name="ManageAddresses" component={ManageAddressesScreen} />
            <Stack.Screen name="OrderDetails" component={OrderDetailsScreen} />
            <Stack.Screen name="FoodList" component={FoodListScreen} />
            <Stack.Screen name="RestaurantList" component={RestaurantListScreen} />
            <Stack.Screen name="RestaurantDetails" component={RestaurantDetailsScreen} />
            <Stack.Screen name="FoodDetails" component={FoodDetailsScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Onboarding" component={OnboardingScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
            <Stack.Screen name="AdminLogin" component={AdminLoginScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF9F3" />
      <AuthProvider>
        <AppNavigation />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

export default App;

const styles = StyleSheet.create({ tabIcon: { fontSize: 21, fontWeight: '700' } });

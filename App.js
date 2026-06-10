import React, { useState, useEffect } from 'react';
import { View, Image, StyleSheet, StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { CartProvider } from './src/context/CartContext'; 

// --- ALL SCREEN IMPORTS ---
import LoginScreen from './src/screens/LoginScreen';
import SignupScreen from './src/screens/SignupScreen';
import HomeScreen from './src/screens/HomeScreen';
import ContentScreen from './src/screens/ContentScreen';
import CartScreen from './src/screens/CartScreen';
import TrackOrderScreen from './src/screens/TrackOrderScreen';
import OrderHistoryScreen from './src/screens/OrderHistoryScreen';
import VendorHomeScreen from './src/screens/VendorHomeScreen';
import AddProductScreen from './src/screens/AddProductScreen';
import VendorOrdersScreen from './src/screens/VendorOrdersScreen';

const Stack = createStackNavigator();

export default function App() {
  const [isSplashVisible, setIsSplashVisible] = useState(true);

  useEffect(() => {
    // Show splash for 3 seconds, then navigate to Login
    const timer = setTimeout(() => {
      setIsSplashVisible(false);
    }, 3000); 

    return () => clearTimeout(timer);
  }, []);

  // --- SPLASH SCREEN VIEW ---
  if (isSplashVisible) {
    return (
      <View style={styles.splashContainer}>
        <StatusBar hidden />
        <Image 
          source={require('./assets/splashscreen.png')} 
          style={styles.splashImage} 
          resizeMode="cover"
        />
      </View>
    );
  }

  // --- MAIN APP NAVIGATION ---
  return (
    <CartProvider> 
      <NavigationContainer>
        <Stack.Navigator 
          initialRouteName="Login"
          screenOptions={{
            headerStyle: { backgroundColor: '#800000', elevation: 0, shadowOpacity: 0 },
            headerTintColor: '#fff',
            headerTitleStyle: { fontWeight: 'bold' },
            headerTitleAlign: 'center',
          }}
        >
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Signup" component={SignupScreen} options={{ headerShown: false }}/>
          <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'UTeM Eats' }} />
          <Stack.Screen name="ContentScreen" component={ContentScreen} options={{ title: 'Select Food' }} />
          <Stack.Screen name="CartScreen" component={CartScreen} options={{ title: 'My Basket' }} />
          <Stack.Screen name="TrackOrder" component={TrackOrderScreen} options={{ title: 'Live Status' }} />
          <Stack.Screen name="OrderHistory" component={OrderHistoryScreen} options={{ title: 'My Past Orders' }} />
          <Stack.Screen name="VendorHome" component={VendorHomeScreen} options={{ title: 'Vendor Portal' }} />
          <Stack.Screen name="AddProduct" component={AddProductScreen} options={{ title: 'Add Menu Item' }} />
          <Stack.Screen name="VendorOrders" component={VendorOrdersScreen} options={{ title: 'Active Orders' }} />
        </Stack.Navigator>
      </NavigationContainer>
    </CartProvider>
  );
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  splashImage: {
    width: '100%',
    height: '100%',
  },
});
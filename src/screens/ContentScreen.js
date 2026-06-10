import React, { useEffect, useState } from 'react';
import { 
  StyleSheet, View, Text, FlatList, TextInput, 
  TouchableOpacity, ActivityIndicator, SafeAreaView 
} from 'react-native';
import { db } from '../config/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { useCart } from '../context/CartContext'; 

// IMPORT THE PascalCase REUSABLE COMPONENT UNITS [cite: 16, 17]
import BrandHeader from '../components/BrandHeader';
import CategoryItem from '../components/CategoryItem';
import FoodCard from '../components/FoodCard';

// Fixed array schema for data handling categories validation [cite: 51, 53]
const CATEGORIES = ['All', 'Rice', 'Noodles', 'Drinks', 'Snacks'];

export default function ContentScreen({ route, navigation }) {
  const { cafeId, cafeName } = route.params;
  const { addToCart, cartItems } = useCart(); 
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Optional Advanced Requirements States [cite: 57, 58]
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const q = query(collection(db, "products"), where("cafeId", "==", cafeId));
        const querySnapshot = await getDocs(q);
        setMenuItems(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        console.error("Error fetching menu:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, [cafeId]);

  // LIVE INTERACTIVE SELECTION FILTER MATCHING LOGIC [cite: 41, 51]
  const filteredMenu = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || 
      (item.category && item.category.toLowerCase() === selectedCategory.toLowerCase());
    return matchesSearch && matchesCategory;
  });

  return (
    <SafeAreaView style={styles.container}>
      {/* Reusable Brand Custom Header Component [cite: 23, 24] */}
      <BrandHeader title={cafeName} />

      {/* SEARCH INPUT COMPONENT FIELD [cite: 57] */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search food items..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCapitalize="none"
        />
      </View>

      {/* HORIZONTAL SCROLLING CATEGORY FLATLIST COMPONENT LAYOUT [cite: 31, 35, 59] */}
      <View style={styles.categoryWrapper}>
        <FlatList
          data={CATEGORIES}
          horizontal // Makes list scroll sideways
          showsHorizontalScrollIndicator={false}
          keyExtractor={(cat) => cat}
          renderItem={({ item }) => (
            <CategoryItem
              category={item}
              isActive={selectedCategory === item}
              onPress={() => setSelectedCategory(item)}
            />
          )}
          contentContainerStyle={styles.horizontalListPadding}
        />
      </View>
      
      {/* View Cart Button Link */}
      {totalQuantity > 0 && (
        <TouchableOpacity style={styles.cartBar} onPress={() => navigation.navigate('CartScreen')}>
          <Text style={styles.cartBarText}>View Cart ({totalQuantity} items)</Text>
        </TouchableOpacity>
      )}

      {/* MAIN VERTICAL FOOD SELECTION LIST [cite: 31, 35] */}
      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#800000" />
        </View>
      ) : (
        <FlatList
          data={filteredMenu}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const inCart = cartItems.find(cartItem => cartItem.id === item.id);
            return (
              // Reusable Food Detail Card receiving parameters via props [cite: 24, 25]
              <FoodCard 
                item={item} 
                count={inCart ? inCart.quantity : 0} 
                onAdd={() => addToCart(item)} // Restored cleanly to default loop setups
              />
            );
          }}
          // Fulfills Empty Message state condition clause criteria [cite: 37]
          ListEmptyComponent={
            <Text style={styles.emptyText}>No matching menu items found.</Text>
          }
          contentContainerStyle={styles.listBottomPadding}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  searchContainer: { paddingHorizontal: 20, marginTop: 5 },
  searchInput: {
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    fontSize: 15,
    color: '#333',
  },
  categoryWrapper: { marginVertical: 12, height: 42 },
  horizontalListPadding: { paddingHorizontal: 20 },
  cartBar: { 
    backgroundColor: '#2e7d32', 
    padding: 15, 
    borderRadius: 12, 
    marginHorizontal: 20, 
    marginBottom: 15, 
    alignItems: 'center',
    elevation: 4
  },
  cartBarText: { color: '#fff', fontWeight: 'bold', fontSize: 16, letterSpacing: 1 },
  emptyText: { textAlign: 'center', marginTop: 40, color: '#999', fontSize: 15 },
  listBottomPadding: { paddingBottom: 30 }
});
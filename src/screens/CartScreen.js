import React, { useState } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  TouchableOpacity, 
  Alert, 
  ActivityIndicator, 
  StyleSheet,
  SafeAreaView
} from 'react-native';
import { db, auth } from '../config/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore'; 
import { useCart } from '../context/CartContext';

export default function CartScreen({ navigation }) {
  const { cartItems, addToCart, removeFromCart, deleteItemFromCart, getCartTotal, clearCart } = useCart();
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    if (cartItems.length === 0) {
      Alert.alert("Empty Basket", "Please add items first.");
      return;
    }

    setLoading(true);

    try {
      const sharedCafeId = cartItems[0].cafeId; 

      if (!sharedCafeId) {
        Alert.alert("Error", "The items in the cart are missing a valid cafeteria reference ID.");
        setLoading(false);
        return;
      }

      // Generates the completed order payload structured to align perfectly with your data fields
      await addDoc(collection(db, "orders"), {
        studentId: auth.currentUser.uid,
        studentEmail: auth.currentUser.email || "student@utem.edu.my",
        cafeId: sharedCafeId,
        vendorId: sharedCafeId, 
        items: cartItems,
        totalAmount: getCartTotal(),
        status: "pending",
        createdAt: serverTimestamp() 
      });

      Alert.alert("Order Placed", "Your preorder queue has been successfully generated.");
      clearCart();
      navigation.replace('Home');

    } catch (error) {
      console.log("Checkout Pipeline Failure: ", error);
      Alert.alert("Checkout Failed", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Order Summary</Text>
      
      <FlatList
        data={cartItems}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={styles.cartItemRow}>
            <View style={styles.itemInfo}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.itemPricePerUnit}>RM {item.price.toFixed(2)} each</Text>
            </View>

            <View style={styles.quantityControlsContainer}>
              <TouchableOpacity style={styles.controlBtn} onPress={() => removeFromCart(item.id)}>
                <Text style={styles.controlBtnText}>-</Text>
              </TouchableOpacity>
              
              <Text style={styles.quantityText}>{item.quantity}</Text>
              
              <TouchableOpacity style={styles.controlBtn} onPress={() => addToCart(item)}>
                <Text style={styles.controlBtnText}>+</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.deleteBtn} onPress={() => deleteItemFromCart(item.id)}>
                <Text style={styles.deleteBtnText}>🗑️</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.itemPrice}>
              RM {(item.price * item.quantity).toFixed(2)}
            </Text>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Your shopping basket is completely empty.</Text>
          </View>
        }
      />

      {cartItems.length > 0 && (
        <View style={styles.footerContainer}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Payable:</Text>
            <Text style={styles.totalPriceText}>RM {getCartTotal().toFixed(2)}</Text>
          </View>

          <TouchableOpacity 
            style={styles.checkoutBtn}
            onPress={handleCheckout}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.checkoutBtnText}>CONFIRM PREORDER QUEUE</Text>
            )}
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20 },
  header: { fontSize: 24, fontWeight: 'bold', color: '#800000', marginBottom: 20, marginTop: 10 },
  cartItemRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#f5f5f5' },
  itemInfo: { flex: 1.5 },
  itemName: { fontSize: 16, fontWeight: '600', color: '#333' },
  itemPricePerUnit: { fontSize: 12, color: '#888', marginTop: 2 },
  quantityControlsContainer: { flexDirection: 'row', alignItems: 'center', flex: 2, justifyContent: 'center' },
  controlBtn: { backgroundColor: '#eee', width: 30, height: 30, borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginHorizontal: 5 },
  controlBtnText: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  quantityText: { fontSize: 16, fontWeight: '600', minWidth: 20, textAlign: 'center' },
  deleteBtn: { marginLeft: 15, padding: 5 },
  deleteBtnText: { fontSize: 16 },
  itemPrice: { fontSize: 16, fontWeight: 'bold', color: '#333', flex: 1, textAlign: 'right' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 100 },
  emptyText: { color: '#aaa', fontSize: 16, textAlign: 'center' },
  footerContainer: { marginTop: 'auto', borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 15 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  totalLabel: { fontSize: 16, color: '#555', fontWeight: '500' },
  totalPriceText: { fontSize: 22, fontWeight: 'bold', color: '#2e7d32' },
  checkoutBtn: { backgroundColor: '#2e7d32', padding: 16, borderRadius: 12, alignItems: 'center', elevation: 3 },
  checkoutBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});
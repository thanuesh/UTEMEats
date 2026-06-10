import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert
} from 'react-native';
import {
  collection,
  query,
  where,
  onSnapshot,
  doc,
  getDoc,
  updateDoc,
  orderBy
} from 'firebase/firestore';
import { db, auth } from '../config/firebase';

export default function VendorOrdersScreen() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribeOrders = null;

    const initializeVendorStream = async () => {
      try {
        const user = auth.currentUser;
        if (!user) {
          setLoading(false);
          return;
        }

        const userDocRef = doc(db, "users", user.uid);
        const userDocSnap = await getDoc(userDocRef);
        
        let targetFilterId = user.uid; 

        if (userDocSnap.exists() && userDocSnap.data().cafeId) {
          targetFilterId = userDocSnap.data().cafeId;
        }

        // Real-time updates only for active management queues (completed items automatically filter out)
        const q = query(
          collection(db, "orders"),
          where("cafeId", "==", targetFilterId),
          where("status", "in", ["pending", "preparing", "ready"]),
          orderBy("createdAt", "desc")
        );

        unsubscribeOrders = onSnapshot(q, (snapshot) => {
          setOrders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
          setLoading(false);
        }, (error) => {
          console.error("Order stream error:", error);
          setLoading(false);
        });

      } catch (error) {
        console.error("Critical stream fetch exception:", error);
        setLoading(false);
      }
    };

    initializeVendorStream();

    return () => unsubscribeOrders && unsubscribeOrders();
  }, []);

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const orderRef = doc(db, "orders", orderId);
      await updateDoc(orderRef, { status: newStatus });
    } catch (error) {
      Alert.alert("Update Failed", error.message);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'pending': return { color: '#FFA500', backgroundColor: '#FFF3E0' };
      case 'preparing': return { color: '#2196F3', backgroundColor: '#E3F2FD' };
      case 'ready': return { color: '#4CAF50', backgroundColor: '#E8F5E9' };
      default: return { color: '#333', backgroundColor: '#eee' };
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#800000" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Live Incoming Orders</Text>

      <FlatList
        data={orders}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={styles.orderCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.orderId}>ID: ...{item.id.slice(-5)}</Text>
              <View style={[styles.statusBadge, getStatusStyle(item.status)]}>
                <Text style={[styles.statusText, { color: getStatusStyle(item.status).color }]}>
                  {item.status.toUpperCase()}
                </Text>
              </View>
            </View>

            <Text style={styles.customerText}>{item.studentEmail}</Text>

            <View style={styles.foodListContainer}>
              {item.items && item.items.map((food, index) => (
                <Text key={index} style={styles.foodText}>
                  • {food.name} <Text style={styles.qtyText}>(x{food.quantity})</Text>
                </Text>
              ))}
            </View>

            <Text style={styles.totalAmount}>
              Total Amount: RM {item.totalAmount ? Number(item.totalAmount).toFixed(2) : '0.00'}
            </Text>

            {/* PROGRESSION ENGINE LIFECYCLE CONTROLS */}
            <View style={styles.actionRow}>
              {item.status === 'pending' && (
                <TouchableOpacity
                  style={[styles.actionBtn, { backgroundColor: '#2196F3' }]}
                  onPress={() => updateOrderStatus(item.id, "preparing")}
                >
                  <Text style={styles.btnLabel}>👩‍🍳 PREPARE</Text>
                </TouchableOpacity>
              )}

              {item.status === 'preparing' && (
                <TouchableOpacity
                  style={[styles.actionBtn, { backgroundColor: '#4CAF50' }]}
                  onPress={() => updateOrderStatus(item.id, "ready")}
                >
                  <Text style={styles.btnLabel}>🛎️ READY</Text>
                </TouchableOpacity>
              )}

              {item.status === 'ready' && (
                <TouchableOpacity
                  style={[styles.actionBtn, { backgroundColor: '#800000' }]}
                  onPress={() => updateOrderStatus(item.id, "completed")}
                >
                  <Text style={styles.btnLabel}>✅ COMPLETE</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No pending active preorders registered for your canteen profile.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f8f8', padding: 20 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { fontSize: 24, fontWeight: 'bold', color: '#800000', marginBottom: 20 },
  orderCard: { backgroundColor: '#fff', padding: 18, borderRadius: 15, marginBottom: 15, elevation: 3, borderWidth: 1, borderColor: '#eee' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orderId: { color: '#888', fontSize: 12, fontWeight: '500' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  statusText: { fontWeight: 'bold', fontSize: 11 },
  customerText: { fontWeight: 'bold', marginVertical: 10, color: '#444', fontSize: 14 },
  foodListContainer: { marginVertical: 8, borderBottomWidth: 1, borderBottomColor: '#f5f5f5', paddingBottom: 10 },
  foodText: { marginBottom: 5, color: '#333', fontSize: 15, fontWeight: '500' },
  qtyText: { color: '#800000', fontWeight: 'bold' },
  totalAmount: { marginTop: 5, fontWeight: 'bold', fontSize: 16, color: '#2e7d32' },
  actionRow: { flexDirection: 'row', marginTop: 15 },
  actionBtn: { flex: 1, padding: 14, borderRadius: 10, alignItems: 'center', justifyContent: 'center', elevation: 1 },
  btnLabel: { color: '#fff', fontWeight: 'bold', fontSize: 14, letterSpacing: 0.5 },
  emptyText: { textAlign: 'center', marginTop: 50, color: '#999', fontSize: 15 }
});
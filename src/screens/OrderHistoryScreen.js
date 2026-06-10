import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { db, auth } from '../config/firebase';
import { collection, query, where, orderBy, getDocs } from 'firebase/firestore';

export default function OrderHistoryScreen({ navigation }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const q = query(
        collection(db, "orders"),
        where("studentId", "==", auth.currentUser.uid),
        orderBy("createdAt", "desc")
      );
      const querySnapshot = await getDocs(q);
      const list = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setOrders(list);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const renderOrder = ({ item }) => (
    <TouchableOpacity 
      style={styles.card} 
      onPress={() => navigation.navigate('TrackOrder', { orderId: item.id })}
    >
      <View style={styles.row}>
        <Text style={styles.date}>{item.createdAt?.toDate().toLocaleDateString() || 'Recent'}</Text>
        <Text style={[styles.status, { color: item.status === 'ready' ? '#4CAF50' : '#800000' }]}>
          {item.status.toUpperCase()}
        </Text>
      </View>
      <Text style={styles.items} numberOfLines={1}>
        {item.items.map(i => i.name).join(', ')}
      </Text>
      <Text style={styles.total}>Total: RM {item.totalAmount.toFixed(2)}</Text>
    </TouchableOpacity>
  );

  if (loading) return <ActivityIndicator size="large" color="#800000" style={{ marginTop: 50 }} />;

  return (
    <View style={styles.container}>
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        renderItem={renderOrder}
        ListEmptyComponent={<Text style={styles.empty}>You haven't placed any orders yet.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f8f8', padding: 15 },
  card: { backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 12, elevation: 2 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  date: { color: '#888', fontSize: 12 },
  status: { fontWeight: 'bold', fontSize: 14 },
  items: { fontSize: 16, color: '#333', marginVertical: 5 },
  total: { fontWeight: 'bold', fontSize: 15, color: '#800000' },
  empty: { textAlign: 'center', marginTop: 100, color: '#999' }
});
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, FlatList } from 'react-native';
import { db } from '../config/firebase';
import { doc, onSnapshot } from 'firebase/firestore';

export default function TrackOrderScreen({ route, navigation }) {
  const { orderId } = route.params;
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // This is the REAL-TIME MAGIC
    const unsub = onSnapshot(doc(db, "orders", orderId), (doc) => {
      setOrder(doc.data());
      setLoading(false);
    });

    return () => unsub(); // Close the pipe when we leave the screen
  }, [orderId]);

  if (loading) return <ActivityIndicator size="large" color="#800000" style={{marginTop: 50}} />;

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Order Status</Text>
      
      <View style={[styles.statusBox, { backgroundColor: getStatusColor(order?.status) }]}>
        <Text style={styles.statusText}>{order?.status?.toUpperCase()}</Text>
      </View>

      <Text style={styles.subHeader}>Order Details:</Text>
      <FlatList
        data={order?.items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Text style={styles.itemText}>• {item.name} (x{item.quantity})</Text>
        )}
      />

      <Text style={styles.total}>Total: RM {order?.totalAmount?.toFixed(2)}</Text>
    </View>
  );
}

// Helper for dynamic colors
const getStatusColor = (status) => {
  switch(status) {
    case 'pending': return '#FFA500'; // Orange
    case 'preparing': return '#2196F3'; // Blue
    case 'ready': return '#4CAF50'; // Green
    default: return '#800000';
  }
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 30, backgroundColor: '#fff' },
  header: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  statusBox: { padding: 20, borderRadius: 15, alignItems: 'center', marginBottom: 30 },
  statusText: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  subHeader: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  itemText: { fontSize: 16, marginBottom: 5, color: '#444' },
  total: { fontSize: 20, fontWeight: 'bold', marginTop: 30, borderTopWidth: 1, paddingTop: 10 }
});
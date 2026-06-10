import React from 'react';
import { StyleSheet, Text, View, Image, TouchableOpacity } from 'react-native';

export default function FoodCard({ item, onAdd, count }) {
  const isAvailable = item.isAvailable !== false;

  return (
    <View style={[styles.card, !isAvailable && styles.soldOutCard]}>
      <Image 
        source={{ uri: item.imageUrl || 'https://via.placeholder.com/150' }} 
        style={[styles.image, !isAvailable && styles.grayscaleImage]} 
      />
      
      <View style={styles.infoContainer}>
        <Text style={[styles.name, !isAvailable && styles.soldOutText]}>{item.name}</Text>
        
        {/* Category Type Badge */}
        <View style={[styles.badge, isAvailable ? styles.activeBadge : styles.disabledBadge]}>
          <Text style={styles.badgeText}>{item.category || 'General'}</Text>
        </View>

        <Text style={styles.desc} numberOfLines={2}>
          {item.description || "No description provided."}
        </Text>
        
        <Text style={[styles.price, !isAvailable && styles.soldOutText]}>
          RM {item.price ? item.price.toFixed(2) : '0.00'}
        </Text>
      </View>
      
      <TouchableOpacity 
        style={[styles.actionBtn, !isAvailable && styles.soldOutBtn]} 
        onPress={() => onAdd(item)}
        disabled={!isAvailable} // Locks user interactive clicks if sold out [cite: 41]
      >
        <Text style={styles.btnText}>
          {isAvailable ? (count > 0 ? `${count}+` : "+") : "SOLD OUT"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 15,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#f0f0f0',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  soldOutCard: {
    borderColor: '#e0e0e0',
    backgroundColor: '#f9f9f9',
    opacity: 0.75,
  },
  image: { width: 85, height: 85, borderRadius: 12, backgroundColor: '#f5f5f5' },
  grayscaleImage: { opacity: 0.5 },
  infoContainer: { flex: 1, marginLeft: 15, justifyContent: 'center' },
  name: { fontSize: 17, fontWeight: 'bold', color: '#333' },
  soldOutText: { color: '#999' },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, marginVertical: 4 },
  activeBadge: { backgroundColor: '#FFF8E1' },
  disabledBadge: { backgroundColor: '#eaeaea' },
  badgeText: { fontSize: 10, color: '#FFB300', fontWeight: 'bold' },
  desc: { color: '#777', fontSize: 12, marginBottom: 4 },
  price: { fontSize: 16, fontWeight: 'bold', color: '#800000' },
  actionBtn: {
    backgroundColor: '#800000',
    minWidth: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  soldOutBtn: { backgroundColor: '#ccc', borderRadius: 8, minWidth: 75, height: 32 },
  btnText: { color: '#fff', fontSize: 14, fontWeight: 'bold' }
});
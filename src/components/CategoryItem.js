import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

export default function CategoryItem({ category, isActive, onPress }) {
  return (
    <TouchableOpacity 
      // Dynamic visual styles
      style={[styles.categoryBtn, isActive && styles.activeCategoryBtn]} 
      onPress={onPress}
    >
      <Text style={[styles.categoryText, isActive && styles.activeCategoryText]}>
        {category}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  categoryBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
    height: 40,
  },
  activeCategoryBtn: {
    backgroundColor: '#800000',
    borderColor: '#800000',
  },
  categoryText: {
    color: '#666',
    fontWeight: '600',
    fontSize: 14,
  },
  activeCategoryText: {
    color: '#FFB300', // Gold active text [cite: 28]
    fontWeight: 'bold',
  }
});
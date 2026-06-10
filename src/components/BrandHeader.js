import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function BrandHeader({ title }) {
  return (
    <View style={styles.headerContainer}>
      <Text style={styles.headerText}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    backgroundColor: '#800000', // UTeM Maroon [cite: 28]
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 20, // Rounded corners [cite: 28]
    borderBottomRightRadius: 20,
    alignItems: 'center',
    elevation: 4, // Card shadow [cite: 28]
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginBottom: 15,
  },
  headerText: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    letterSpacing: 1,
  }
});
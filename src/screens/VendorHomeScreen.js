import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  Alert, 
  ActivityIndicator, 
  Image,
  ScrollView 
} from 'react-native';
import { db, auth } from '../config/firebase';
import { collection, query, where, getDocs, doc, setDoc } from 'firebase/firestore'; // Swapped addDoc for doc & setDoc

export default function VendorHomeScreen({ navigation }) {
  const [hasCafe, setHasCafe] = useState(false);
  const [cafeData, setCafeData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Registration Form State
  const [cafeName, setCafeName] = useState('');
  const [location, setLocation] = useState('');
  const [cafeImageUrl, setCafeImageUrl] = useState('');

  useEffect(() => {
    // Add a listener for when the screen comes back into focus
    const unsubscribe = navigation.addListener('focus', () => {
      checkVendorStall();
    });

    return unsubscribe;
  }, [navigation]);

  const checkVendorStall = async () => {
    try {
      // Query the cafes collection for a stall owned by this vendor UID
      const q = query(collection(db, "cafes"), where("vendorId", "==", auth.currentUser.uid));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        setHasCafe(true);
        // Save the stall data to state to display it on the dashboard
        setCafeData({ id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() });
      } else {
        setHasCafe(false);
      }
    } catch (error) {
      console.error("Error checking stall:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterStall = async () => {
    if (!cafeName || !location) {
      return Alert.alert("Required Fields", "Please provide at least a name and location for your stall.");
    }
    
    try {
      // FIXED HERE: Force the Document ID to match the Vendor's true authenticated UID string
      const vendorUid = auth.currentUser.uid;
      const cafeDocRef = doc(db, "cafes", vendorUid);

      await setDoc(cafeDocRef, {
        name: cafeName,
        location: location,
        vendorId: vendorUid,
        cafeId: vendorUid, // Keeps fields consistent with student-side item parsing
        imageUrl: cafeImageUrl || 'https://picsum.photos/400/200', // Default if empty
        isOpen: true
      });

      Alert.alert("Success", "Your stall is now live on UTEMEats!");
      checkVendorStall(); // Refresh to show the dashboard
    } catch (error) {
      Alert.alert("Registration Failed", error.message);
    }
  };

  const handleLogout = () => {
    auth.signOut().then(() => navigation.replace('Login'));
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#800000" />
      </View>
    );
  }

  // SCREEN A: Registration Form (If the vendor doesn't have a cafe yet)
  if (!hasCafe) {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.header}>Stall Registration</Text>
        <Text style={styles.sub}>Enter your shop details so students can find you.</Text>
        
        <TextInput 
          style={styles.input} 
          placeholder="Stall Name (e.g. Kak Kiah Nasi Lemak)" 
          onChangeText={setCafeName} 
        />
        <TextInput 
          style={styles.input} 
          placeholder="Location (e.g. FTMK Ground Floor)" 
          onChangeText={setLocation} 
        />
        <TextInput 
          style={styles.input} 
          placeholder="Shop Image URL (Optional)" 
          onChangeText={setCafeImageUrl} 
        />

        <TouchableOpacity style={styles.button} onPress={handleRegisterStall}>
          <Text style={styles.buttonText}>Open My Shop</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.logoutLink} onPress={handleLogout}>
          <Text style={styles.logoutLinkText}>Log Out</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  // SCREEN B: Vendor Dashboard (If the vendor already has a cafe)
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.stallInfoCard}>
        <Image 
          source={{ uri: cafeData?.imageUrl || 'https://picsum.photos/400/200' }} 
          style={styles.stallImage} 
        />
        <View style={styles.stallTextContainer}>
          <Text style={styles.header}>{cafeData?.name}</Text>
          <Text style={styles.locationText}>📍 {cafeData?.location}</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Stall Management</Text>
      
      <TouchableOpacity 
        style={styles.cardBtn} 
        onPress={() => navigation.navigate('AddProduct', { cafeId: cafeData.id })}
      >
        <Text style={styles.cardTitle}>Manage Menu</Text>
        <Text style={styles.cardSub}>Add new food or update prices</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={[styles.cardBtn, { backgroundColor: '#2e7d32' }]}
        onPress={() => navigation.navigate('VendorOrders')}
      >
        <Text style={styles.cardTitle}>Live Orders</Text>
        <Text style={styles.cardSub}>Check incoming student orders</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutLink} onPress={handleLogout}>
        <Text style={styles.logoutLinkText}>Switch Account / Log Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 25, backgroundColor: '#fff', paddingTop: 60 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { fontSize: 28, fontWeight: 'bold', color: '#800000' },
  sub: { fontSize: 16, color: '#666', marginBottom: 30, marginTop: 5 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 15, marginTop: 10 },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 15, borderRadius: 10, marginBottom: 15 },
  button: { backgroundColor: '#800000', padding: 18, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  
  // Dashboard Styles
  stallInfoCard: { flexDirection: 'row', backgroundColor: '#f9f9f9', padding: 15, borderRadius: 15, marginBottom: 30, alignItems: 'center' },
  stallImage: { width: 70, height: 70, borderRadius: 35, backgroundColor: '#ddd' },
  stallTextContainer: { marginLeft: 15, flex: 1 },
  locationText: { color: '#666', fontSize: 14, marginTop: 3 },
  
  cardBtn: { backgroundColor: '#800000', padding: 25, borderRadius: 15, marginBottom: 15, elevation: 3 },
  cardTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  cardSub: { color: '#ffdada', fontSize: 14, marginTop: 5 },
  
  logoutLink: { marginTop: 30, alignSelf: 'center', padding: 10 },
  logoutLinkText: { color: '#800000', fontWeight: '600' }
});
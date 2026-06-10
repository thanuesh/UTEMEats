import React, { useEffect, useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  FlatList, 
  Image, 
  TouchableOpacity, 
  ActivityIndicator, 
  SafeAreaView 
} from 'react-native';
import { db, auth } from '../config/firebase';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore'; // Added doc and getDoc

const HomeScreen = ({ navigation }) => {
  const [cafes, setCafes] = useState([]);
  const [userName, setUserName] = useState('User'); // New state for dynamic user name
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserData();
    fetchCafes();
  }, []);

  // --- NEW LOGIC: Fetch User Name based on Auth credentials ---
  const fetchUserData = async () => {
    try {
      const currentUser = auth.currentUser;
      if (currentUser) {
        const userDocRef = doc(db, "users", currentUser.uid);
        const userDocSnap = await getDoc(userDocRef);

        if (userDocSnap.exists()) {
          const userData = userDocSnap.data();
          if (userData.name) {
            setUserName(userData.name); // Updates "User" to their real name
          }
        }
      }
    } catch (error) {
      console.error("Error fetching user data: ", error);
    }
  };

  const fetchCafes = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "cafes"));
      const list = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setCafes(list);
    } catch (error) {
      console.error("Error fetching cafes: ", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    auth.signOut().then(() => {
      navigation.replace('Login');
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER SECTION - Now featuring dynamic greeting */}
      <View style={styles.headerContainer}>
        <View>
          <Text style={styles.welcomeText}>Hello,</Text>
          <Text style={styles.title}>{userName}</Text> 
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* QUICK ACTIONS */}
      <View style={styles.actionContainer}>
        <TouchableOpacity 
          style={styles.historyBtn} 
          onPress={() => navigation.navigate('OrderHistory')}
        >
          <Text style={styles.historyBtnText}>📜 View My Orders</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Available Cafes</Text>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#800000" />
        </View>
      ) : (
        <FlatList
          data={cafes}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={styles.cafeCard}
              onPress={() => navigation.navigate('ContentScreen', { 
                cafeId: item.id, 
                cafeName: item.name 
              })}
            >
              <Image 
                source={{ uri: item.imageUrl || 'https://picsum.photos/400/200' }} 
                style={styles.cafeImage} 
              />
              <View style={styles.cafeInfo}>
                <Text style={styles.cafeName}>{item.name}</Text>
                <Text style={styles.cafeLocation}>📍 {item.location}</Text>
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No cafes found at the moment.</Text>
          }
        />
      )}
    </SafeAreaView>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 20, paddingTop: 20 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  
  // Header
  headerContainer: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginTop: 20,
    marginBottom: 10 
  },
  welcomeText: { fontSize: 16, color: '#666', fontWeight: '500' },
  title: { fontSize: 28, fontWeight: 'bold', color: '#800000' },
  logoutBtn: { padding: 5 },
  logoutText: { color: '#800000', fontWeight: 'bold', textDecorationLine: 'underline' },

  // Action Buttons
  actionContainer: { marginVertical: 15 },
  historyBtn: { 
    backgroundColor: '#f8f8f8', 
    padding: 15, 
    borderRadius: 12, 
    borderWidth: 1, 
    borderColor: '#eee',
    alignItems: 'center'
  },
  historyBtnText: { color: '#800000', fontWeight: 'bold', fontSize: 15 },

  sectionTitle: { fontSize: 20, fontWeight: 'bold', marginVertical: 15, color: '#333' },

  // Cafe Cards
  cafeCard: { 
    backgroundColor: '#fff', 
    borderRadius: 15, 
    marginBottom: 20, 
    elevation: 4, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    overflow: 'hidden' 
  },
  cafeImage: { width: '100%', height: 160 },
  cafeInfo: { padding: 15 },
  cafeName: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  cafeLocation: { fontSize: 14, color: '#777', marginTop: 4 },
  
  emptyText: { textAlign: 'center', marginTop: 50, color: '#999', fontSize: 16 }
});
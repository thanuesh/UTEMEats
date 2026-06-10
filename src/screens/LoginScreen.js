import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  Image, 
  Alert, 
  ActivityIndicator, 
  KeyboardAvoidingView, 
  Platform,
  StatusBar
} from 'react-native';
import { auth, db } from '../config/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore'; // Re-added from old code

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) return Alert.alert("Error", "Please fill in all fields");
    
    setLoading(true);
    try {
      // 1. Authenticate with Firebase Auth
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. Fetch the User Data (Role and Name) from Firestore
      const docRef = doc(db, "users", user.uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const userData = docSnap.data();
        
        // 3. Conditional Navigation based on Role
        // This ensures Vendors go to VendorHome and Students go to Home
        if (userData.role === 'vendor') {
          navigation.replace('VendorHome'); 
        } else {
          navigation.replace('Home'); 
        }
      } else {
        Alert.alert("Error", "User profile not found in database.");
      }
    } catch (error) {
      // Friendly error message
      Alert.alert("Login Failed", "Invalid email or password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.inner}
      >
        <View style={styles.logoContainer}>
          <Image 
            source={require('../../assets/logo.png')} 
            style={styles.logo} 
            resizeMode="contain"
          />
          <Text style={styles.brandName}>
            UTEM<Text style={styles.goldText}>Eats</Text>
          </Text>
          <Text style={styles.tagline}>Smart Campus Dining</Text>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.welcomeBack}>Welcome Back</Text>
          
          <TextInput 
            style={styles.input} 
            placeholder="Email Address" 
            placeholderTextColor="#999"
            onChangeText={setEmail} 
            keyboardType="email-address"
            autoCapitalize="none"
          />
          
          <TextInput 
            style={styles.input} 
            placeholder="Password" 
            placeholderTextColor="#999"
            onChangeText={setPassword} 
            secureTextEntry 
          />
          
          <TouchableOpacity 
            style={styles.loginBtn} 
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#800000" />
            ) : (
              <Text style={styles.loginText}>LOGIN</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
            <Text style={styles.signupText}>
              New here? <Text style={styles.signupLink}>Create Account</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#800000' }, 
  inner: { flex: 1, justifyContent: 'center', padding: 25 },
  logoContainer: { alignItems: 'center', marginBottom: 35 },
  logo: { 
    width: 160, 
    height: 160,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  brandName: { fontSize: 38, fontWeight: 'bold', color: '#fff', marginTop: 10, letterSpacing: 1 },
  goldText: { color: '#FFB300' }, 
  tagline: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginTop: 5, letterSpacing: 2, textTransform: 'uppercase' },
  formCard: {
    backgroundColor: '#fff',
    padding: 25,
    borderRadius: 25,
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  welcomeBack: { fontSize: 20, fontWeight: 'bold', color: '#333', textAlign: 'center', marginBottom: 20 },
  input: { backgroundColor: '#f8f8f8', padding: 16, borderRadius: 15, marginBottom: 15, fontSize: 16, color: '#333', borderWidth: 1, borderColor: '#eee' },
  loginBtn: { backgroundColor: '#FFB300', padding: 18, borderRadius: 15, alignItems: 'center', marginTop: 10, shadowColor: "#FFB300", shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.4, shadowRadius: 4, elevation: 5 },
  loginText: { color: '#800000', fontWeight: 'bold', fontSize: 18, letterSpacing: 2 },
  signupText: { textAlign: 'center', marginTop: 20, color: '#666', fontSize: 15 },
  signupLink: { color: '#800000', fontWeight: 'bold' }
});
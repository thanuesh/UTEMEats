import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  ScrollView,
  Image
} from 'react-native';
import { auth, db } from '../config/firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';

export default function SignUpScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student'); 
  const [loading, setLoading] = useState(false);

  const handleSignUp = async () => {
    if (!name.trim() || !email.trim() || !password) {
      Alert.alert("Error", "Please fill in all informational fields.");
      return;
    }

    setLoading(true);

    try {
      // 1. Register credentials inside Firebase Authentication 
      const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const user = userCredential.user;

      // 2. Package payload profile properties
      const userProfile = {
        name: name.trim(),
        email: user.email,
        role: role,
        createdAt: new Date()
      };

      // 3. AUTOMATIC LINK STAMPING
      if (role === 'vendor') {
        userProfile.cafeId = user.uid; 
      }

      // 4. Write new user document record out to Cloud Firestore
      await setDoc(doc(db, "users", user.uid), userProfile);

      Alert.alert("Success", "Account created successfully!");
      
      // 5. DEPLOYMENT NAVIGATION ROUTING ROUTE HOOKS
      if (role === 'vendor') {
        try {
          // Attemps to load the Vendor Main Homepage frame safely
          navigation.replace('VendorHome'); 
        } catch (navError) {
          console.log("Navigation target 'VendorHomeScreen' failed, falling back to 'VendorOrdersScreen'");
          // Fallback option if the specific string name is different inside your App.js navigator bundle
          navigation.replace('VendorOrdersScreen'); 
        }
      } else {
        navigation.replace('Home');
      }

    } catch (error) {
      console.log("Registration Pipeline Crash: ", error);
      Alert.alert("Sign Up Failed", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Text style={{ color: '#fff', fontSize: 16 }}>← Back</Text>
      </TouchableOpacity>

      <ScrollView contentContainerStyle={styles.inner} showsVerticalScrollIndicator={false}>
        <View style={styles.logoContainer}>
          <Image 
            source={require('../../assets/logo.png')} 
            style={styles.logo} 
          />
          <Text style={styles.brandName}>UTeM<Text style={styles.goldText}>Eats</Text></Text>
        </View>

        <View style={styles.formCard}>
          <TextInput
            style={styles.input}
            placeholder="Full Name"
            placeholderTextColor="#999"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />

          <TextInput
            style={styles.input}
            placeholder="Email Address"
            placeholderTextColor="#999"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor="#999"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <Text style={styles.label}>Select Account Type:</Text>
          <View style={styles.roleRow}>
            <TouchableOpacity 
              style={[styles.roleBtn, role === 'student' && styles.activeRole]} 
              onPress={() => setRole('student')}
            >
              <Text style={[styles.roleText, role === 'student' && styles.activeText]}>Student</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.roleBtn, role === 'vendor' && styles.activeRole]} 
              onPress={() => setRole('vendor')}
            >
              <Text style={[styles.roleText, role === 'vendor' && styles.activeText]}>Vendor</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.signupBtn} onPress={handleSignUp} disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#800000" />
            ) : (
              <Text style={styles.signupBtnText}>REGISTER</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#800000' },
  backButton: { position: 'absolute', top: 50, left: 20, zIndex: 10 },
  inner: { padding: 25, paddingTop: 60 },
  logoContainer: { alignItems: 'center', marginBottom: 35 },
  logo: { width: 140, height: 140, shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5 },
  brandName: { fontSize: 28, fontWeight: 'bold', color: '#fff', marginTop: 10 },
  goldText: { color: '#FFB300' },
  formCard: { backgroundColor: '#fff', padding: 25, borderRadius: 20 },
  input: { backgroundColor: '#f5f5f5', padding: 15, borderRadius: 12, marginBottom: 15 },
  label: { fontWeight: 'bold', marginBottom: 10, color: '#666' },
  roleRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  roleBtn: { flex: 1, padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#ddd', alignItems: 'center', marginHorizontal: 5 },
  activeRole: { backgroundColor: '#800000', borderColor: '#800000' },
  roleText: { color: '#666', fontWeight: 'bold' },
  activeText: { color: '#fff' },
  signupBtn: { backgroundColor: '#FFB300', padding: 18, borderRadius: 12, alignItems: 'center' },
  signupBtnText: { color: '#800000', fontWeight: 'bold' }
});
import React, { useState, useEffect } from 'react'; 
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, 
  FlatList, Alert, ActivityIndicator, Keyboard, Image, ScrollView
} from 'react-native';
import { db, auth } from '../config/firebase'; 
import { 
  collection, addDoc, getDocs, query, 
  where, doc, deleteDoc, updateDoc, getDoc 
} from 'firebase/firestore';

export default function AddProductScreen({ route }) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState(''); 
  const [category, setCategory] = useState(''); 
  const [imageUrl, setImageUrl] = useState(''); 
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Suggested shortcut categories list
  const suggestedCategories = ['Rice', 'Noodles', 'Drinks', 'Snacks', 'Desserts'];

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchLinkedCafeId = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return null;

      const userDocRef = doc(db, "users", user.uid);
      const userDocSnap = await getDoc(userDocRef);

      if (userDocSnap.exists() && userDocSnap.data().cafeId) {
        return userDocSnap.data().cafeId;
      }

      return user.uid;
    } catch (err) {
      console.error("Failed to execute relational data lookup:", err);
      return auth.currentUser?.uid || null;
    }
  };

  const fetchMenu = async () => {
    try {
      const activeCafeId = await fetchLinkedCafeId();
      if (!activeCafeId) return;
      
      const q = query(collection(db, "products"), where("cafeId", "==", activeCafeId));
      const querySnapshot = await getDocs(q);
      setMenuItems(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error("Error fetching menu items:", error);
    }
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setName(item.name);
    setPrice(item.price.toString());
    setDescription(item.description || ''); 
    setCategory(item.category || ''); 
    setImageUrl(item.imageUrl || '');
  };

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setPrice('');
    setDescription('');
    setCategory(''); 
    setImageUrl('');
    Keyboard.dismiss();
  };

  const handleSaveProduct = async () => {
    if (!name || !price) return Alert.alert("Error", "Fill in Name and Price");
    
    setLoading(true);
    try {
      const targetedCafeMappingId = await fetchLinkedCafeId();

      const productData = {
        name: name.trim(),
        price: parseFloat(price),
        description: description.trim(), 
        category: category.trim() || 'General', 
        imageUrl: imageUrl.trim(),
        cafeId: targetedCafeMappingId,
        isAvailable: editingId ? menuItems.find(i => i.id === editingId).isAvailable : true
      };

      if (editingId) {
        const itemRef = doc(db, "products", editingId);
        await updateDoc(itemRef, productData);
        Alert.alert("Updated", "Item updated successfully!");
      } else {
        await addDoc(collection(db, "products"), productData);
        Alert.alert("Success", "New item added!");
      }
      resetForm();
      fetchMenu();
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const toggleAvailability = async (itemId, currentStatus) => {
    const itemRef = doc(db, "products", itemId);
    await updateDoc(itemRef, { isAvailable: !currentStatus });
    fetchMenu();
  };

  const deleteItem = (itemId) => {
    Alert.alert("Delete Item", "This action cannot be undone.", [
      { text: "Cancel" },
      { text: "Delete", style: 'destructive', onPress: async () => {
          await deleteDoc(doc(db, "products", itemId));
          fetchMenu();
      }}
    ]);
  };

  return (
    <View style={styles.container}>
      <FlatList
        ListHeaderComponent={
          <View style={[styles.addCard, editingId && styles.editingCard]}>
            <Text style={styles.label}>{editingId ? "📝 Edit Menu Item" : "➕ Add New Item"}</Text>
            
            <View style={styles.previewContainer}>
              {imageUrl ? (
                <Image source={{ uri: imageUrl }} style={styles.previewImage} />
              ) : (
                <View style={styles.placeholderBox}>
                  <Text style={styles.placeholderText}>Preview will appear here</Text>
                </View>
              )}
            </View>

            <TextInput 
              style={styles.input} 
              placeholder="Food Name" 
              value={name} 
              onChangeText={setName} 
            />
            
            <TextInput 
              style={styles.input} 
              placeholder="Price (RM)" 
              value={price} 
              onChangeText={setPrice} 
              keyboardType="numeric" 
            />

            <Text style={styles.suggestionTitle}>Suggested Categories:</Text>
            <View style={styles.suggestionsWrapper}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.suggestionsScroll}>
                {suggestedCategories.map((cat) => (
                  <TouchableOpacity 
                    key={cat} 
                    style={[styles.suggestedPill, category.toLowerCase() === cat.toLowerCase() && styles.activeSuggestedPill]}
                    onPress={() => setCategory(cat)}
                  >
                    <Text style={[styles.suggestedPillText, category.toLowerCase() === cat.toLowerCase() && styles.activeSuggestedPillText]}>
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <TextInput 
              style={styles.input} 
              placeholder="Category (or type custom one)" 
              value={category} 
              onChangeText={setCategory} 
            />

            <TextInput 
              style={[styles.input, styles.textArea]} 
              placeholder="Description" 
              value={description} 
              onChangeText={setDescription} 
              multiline={true}
              numberOfLines={3}
            />

            <TextInput 
              style={styles.input} 
              placeholder="Paste Image URL here..." 
              value={imageUrl} 
              onChangeText={setImageUrl} 
              autoCapitalize="none"
              autoCorrect={false}
            />

            <View style={styles.buttonRow}>
              <TouchableOpacity 
                style={[styles.saveBtn, { flex: 2 }]} 
                onPress={handleSaveProduct}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.btnText}>{editingId ? "SAVE CHANGES" : "ADD TO MENU"}</Text>
                )}
              </TouchableOpacity>

              {editingId && (
                <TouchableOpacity style={styles.cancelBtn} onPress={resetForm}>
                  <Text style={styles.cancelBtnText}>CANCEL</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        }
        data={menuItems}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={styles.itemRow}>
            <Image 
              source={{ uri: item.imageUrl || 'https://via.placeholder.com/150' }} 
              style={styles.thumbnail} 
            />
            
            <View style={styles.infoColumn}>
              <Text style={styles.itemName}>{item.name}</Text>
              
              <View style={styles.categoryPill}>
                <Text style={styles.categoryPillText}>{item.category || 'General'}</Text>
              </View>

              <Text style={styles.itemDescription} numberOfLines={1}>{item.description}</Text>
              <Text style={styles.itemPrice}>RM {item.price.toFixed(2)}</Text>
            </View>
            
            <View style={styles.actions}>
              <TouchableOpacity 
                style={[styles.statusTag, { backgroundColor: item.isAvailable ? '#E8F5E9' : '#FFEBEE' }]}
                onPress={() => toggleAvailability(item.id, item.isAvailable)}
              >
                <Text style={{ color: item.isAvailable ? '#2E7D32' : '#C62828', fontSize: 10, fontWeight: 'bold' }}>
                  {item.isAvailable ? 'AVAILABLE' : 'SOLD OUT'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => startEdit(item)} style={styles.iconBtn}>
                <Text style={{ color: '#007BFF', fontWeight: 'bold' }}>Edit</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => deleteItem(item.id)} style={styles.iconBtn}>
                <Text style={{ color: '#FF4444', fontWeight: 'bold' }}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListHeaderComponentStyle={{ marginBottom: 10 }}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f8f8', paddingHorizontal: 20 },
  addCard: { backgroundColor: '#fff', padding: 20, borderRadius: 15, elevation: 4, marginTop: 20, borderWidth: 1, borderColor: '#eee' },
  editingCard: { borderColor: '#800000', borderWidth: 2 },
  label: { fontSize: 18, fontWeight: 'bold', marginBottom: 15, color: '#800000' },
  previewContainer: { height: 120, width: '100%', borderRadius: 12, marginBottom: 15, overflow: 'hidden', backgroundColor: '#f0f0f0', borderWidth: 1, borderColor: '#ddd' },
  previewImage: { width: '100%', height: '100%' },
  placeholderBox: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  placeholderText: { color: '#aaa', fontSize: 12 },
  input: { backgroundColor: '#f9f9f9', padding: 12, borderRadius: 10, marginBottom: 10, borderWidth: 1, borderColor: '#eee' },
  suggestionTitle: { fontSize: 12, fontWeight: 'bold', color: '#666', marginBottom: 5, marginLeft: 2 },
  suggestionsWrapper: { marginBottom: 10 },
  suggestionsScroll: { flexDirection: 'row', gap: 6, paddingVertical: 2 },
  suggestedPill: { backgroundColor: '#f0f0f0', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: '#e0e0e0' },
  activeSuggestedPill: { backgroundColor: '#800000', borderColor: '#800000' },
  suggestedPillText: { color: '#555', fontSize: 12, fontWeight: '600' },
  activeSuggestedPillText: { color: '#fff' },
  textArea: { height: 60, textAlignVertical: 'top' },
  buttonRow: { flexDirection: 'row', gap: 10 },
  saveBtn: { backgroundColor: '#800000', padding: 15, borderRadius: 10, alignItems: 'center' },
  cancelBtn: { flex: 1, backgroundColor: '#eee', padding: 15, borderRadius: 10, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: 'bold' },
  cancelBtnText: { color: '#666', fontWeight: 'bold' },
  itemRow: { flexDirection: 'row', backgroundColor: '#fff', padding: 12, borderRadius: 12, marginBottom: 10, alignItems: 'center', elevation: 2 },
  thumbnail: { width: 60, height: 60, borderRadius: 10, backgroundColor: '#eee' },
  infoColumn: { flex: 1, marginLeft: 12 },
  itemName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  categoryPill: { alignSelf: 'flex-start', backgroundColor: '#FFF8E1', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, marginVertical: 3 },
  categoryPillText: { fontSize: 10, color: '#FFB300', fontWeight: 'bold' },
  itemDescription: { fontSize: 12, color: '#777', marginBottom: 2 },
  itemPrice: { color: '#800000', fontWeight: '600' },
  actions: { flexDirection: 'row', alignItems: 'center' },
  statusTag: { paddingVertical: 5, paddingHorizontal: 8, borderRadius: 6, marginRight: 5 },
  iconBtn: { padding: 5, marginLeft: 5 },
});
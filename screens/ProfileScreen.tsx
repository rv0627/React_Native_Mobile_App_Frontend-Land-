// screens/ProfileScreen.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Image, TouchableOpacity, StyleSheet, Button, Alert, ActionSheetIOS, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';

// Set your backend URL here for easy configuration
const BACKEND_URL = "http://192.168.8.126:8080";

// Helper to construct the profile image URL from the filename
const getProfileImageUrl = (imageUrl: string) => {
  if (!imageUrl) return null;
  const filename = imageUrl.split('/').pop();
  return `${BACKEND_URL}/api/users/images/${filename}`;
};

const ProfileScreen = ({ navigation }: any) => {
  const [user, setUser] = useState<any>(null);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [profileImage, setProfileImage] = useState<any>(null);
  const [imageChanged, setImageChanged] = useState(false);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const userInfoString = await AsyncStorage.getItem('userInfo');
    if (userInfoString) {
      const userInfo = JSON.parse(userInfoString);
      setUser(userInfo);
      setName(userInfo.name);
      setPhone(userInfo.phone);
      setEmail(userInfo.email);
      // Use the helper to get the full profile image URL
      let imageUrl = userInfo.profileImageUrl;
      if (imageUrl) {
        setProfileImage({ uri: getProfileImageUrl(imageUrl) });
      } else {
        setProfileImage(null);
      }
    }
  };

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images, // compatibility
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      setProfileImage({ uri: result.assets[0].uri });
      setImageChanged(true);
    }
  };

  const showImagePickerOptions = () => {
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ['Cancel', 'Take Photo', 'Choose from Gallery'],
          cancelButtonIndex: 0,
        },
        (buttonIndex) => {
          if (buttonIndex === 1) {
            takePhoto();
          } else if (buttonIndex === 2) {
            pickFromGallery();
          }
        }
      );
    } else {
      // For Android, show a simple alert with options
      Alert.alert(
        'Select Image',
        'Choose an option',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Take Photo', onPress: takePhoto },
          { text: 'Choose from Gallery', onPress: pickFromGallery },
        ]
      );
    }
  };

  const takePhoto = async () => {
    // Request camera permissions
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Camera permission is required to take a photo.');
      return;
    }

    let result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setProfileImage({ uri: result.assets[0].uri });
      setImageChanged(true);
    }
  };

  const pickFromGallery = async () => {
    // Request media library permissions
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Media library permission is required to select photos.');
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setProfileImage({ uri: result.assets[0].uri });
      setImageChanged(true);
    }
  };

  const saveProfile = async () => {
    if (!user) return;
    const formData = new FormData();
    formData.append('name', name);
    formData.append('phone', phone);
    formData.append('email', email);
    // Only append image if changed
    if (imageChanged && profileImage && profileImage.uri) {
      const uri = profileImage.uri;
      let filename = uri.split('/').pop() || 'profile.jpg';
      let match = /(\.\w+)$/.exec(filename);
      let type = match ? `image/${match[1].toLowerCase().replace('.', '')}` : `image`;
      // React Native FormData image object
      formData.append('profileImage', { uri, name: filename, type } as any);
    }
    try {
      const response = await fetch(`${BACKEND_URL}/api/users/${user.id}`, {
        method: 'PUT',
        body: formData,
      });
      if (response.ok) {
        const updatedUser = await response.json();
        await AsyncStorage.setItem('userInfo', JSON.stringify(updatedUser));
        Alert.alert('Success', 'Profile updated!');
        setEditing(false);
        setImageChanged(false);
        loadUser();
      } else {
        Alert.alert('Error', 'Failed to update profile');
      }
    } catch (e) {
      Alert.alert('Error', 'Failed to update profile');
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={showImagePickerOptions} disabled={!editing}>
        <View style={styles.avatarContainer}>
        <Image
            source={profileImage ? profileImage : require('../assets/img/default-profile.png')}
          style={styles.avatar}
        />
          {editing && (
            <View style={styles.cameraOverlay}>
              <Text style={styles.cameraIcon}>📷</Text>
            </View>
          )}
        </View>
        {editing && <Text style={styles.editPhotoText}>Tap to change photo</Text>}
      </TouchableOpacity>
      {editing ? (
        <>
          <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Name" />
          <TextInput style={styles.input} value={phone} onChangeText={setPhone} placeholder="Phone" />
          <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="Email" />
          <View style={styles.buttonRow}>
            <TouchableOpacity style={[styles.modernButton, styles.saveButton]} onPress={saveProfile}>
              <Text style={styles.modernButtonText}>Save</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.modernButton, styles.cancelButton]} onPress={() => setEditing(false)}>
              <Text style={styles.modernButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </>
      ) : (
        <>
          <Text style={styles.name}>{user?.name}</Text>
          <Text style={styles.phone}>{user?.phone}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          <TouchableOpacity style={[styles.modernButton, styles.editButton]} onPress={() => setEditing(true)}>
            <Text style={styles.modernButtonText}>Edit Profile</Text>
          </TouchableOpacity>
        </>
      )}
      <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('Setting')}>
        <Text style={styles.buttonText}>Settings</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f4f4f4' },
  avatarContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 10,
    position: 'relative',
  },
  avatar: { width: '100%', height: '100%', borderRadius: 60 },
  cameraOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 60,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraIcon: {
    fontSize: 40,
    color: '#fff',
  },
  editPhotoText: { color: '#2196F3', marginBottom: 10, textAlign: 'center' },
  input: { width: 250, borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, marginBottom: 10, backgroundColor: '#fff' },
  name: { fontSize: 20, fontWeight: 'bold' },
  phone: { fontSize: 16, color: '#555' },
  email: { fontSize: 16, color: '#555', marginBottom: 20 },
  button: { backgroundColor: '#001F3F', paddingHorizontal: 30, paddingVertical: 12, borderRadius: 25, marginTop: 10 },
  buttonText: { color: '#fff', fontSize: 16, textAlign: 'center' },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 10,
    gap: 16,
  },
  modernButton: {
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 25,
    marginTop: 10,
    marginHorizontal: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    alignItems: 'center',
    minWidth: 120,
  },
  modernButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  editButton: {
    backgroundColor: '#007AFF',
  },
  saveButton: {
    backgroundColor: '#28C76F',
  },
  cancelButton: {
    backgroundColor: '#FF3B30',
  },
});

export default ProfileScreen;

import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Picker } from '@react-native-picker/picker';
import * as Linking from 'expo-linking';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AddProperty = ({ navigation }: any) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState('');
  const [area, setArea] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [bathrooms, setBathrooms] = useState('');
  const [selectedImages, setSelectedImages] = useState<any[]>([]);
  const [selectedProperty, setSelectedProperty] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');

  // Example property options
  const propertyOptions = [
    { label: 'Select Property', value: '' },
    { label: 'Apartment', value: 'apartment' },
    { label: 'House', value: 'house' },
    { label: 'Rooms', value: 'rooms' },
    { label: 'Villa', value: 'villa' },
    { label: 'Land', value: 'land' },
    // Add more as needed
  ];

  // Property types that require bedrooms and bathrooms
  const propertyTypesWithRooms = ['apartment', 'house', 'rooms', 'villa'];

  // Check if current property type requires bedrooms and bathrooms
  const requiresRooms = propertyTypesWithRooms.includes(selectedProperty);

  const handleSubmit = async () => {
    // Required field checks
    const requiredFields = [selectedProperty, name, description, price, location, area, latitude, longitude];
    
    // Add bedrooms and bathrooms to required fields only if property type requires them
    if (requiresRooms) {
      requiredFields.push(bedrooms, bathrooms);
    }

    if (requiredFields.some(field => !field)) {
      alert('Please fill all required fields.');
      return;
    }

    if (selectedImages.length === 0) {
      alert('Please select an image.');
      return;
    }

    // Price validation: must be a valid number (integer or decimal)
    if (isNaN(Number(price)) || Number(price) <= 0) {
      alert('Please enter a valid price.');
      return;
    }

    // Latitude/Longitude validation: must be valid doubles
    if (isNaN(Number(latitude)) || isNaN(Number(longitude))) { 
      alert('Please enter valid latitude and longitude.');
      return;
    }

    // Bedrooms and bathrooms validation (only if required)
    if (requiresRooms) {
      if (isNaN(Number(bedrooms)) || Number(bedrooms) < 0) {
        alert('Please enter a valid number of bedrooms.');
        return;
      }
      if (isNaN(Number(bathrooms)) || Number(bathrooms) < 0) {
        alert('Please enter a valid number of bathrooms.');
        return;
      }
    }

    // Get userInfo from AsyncStorage
    const userInfoString = await AsyncStorage.getItem('userInfo');
    if (!userInfoString) {
      alert('User not logged in!');
      return;
    }
    const userInfo = JSON.parse(userInfoString);
    const userId = userInfo.id;
    if (!userId) {
      alert('User ID not found!');
      return;
    }

    const formData = new FormData();
    formData.append('property', JSON.stringify({
      name: name,
      propertyType: selectedProperty,
      description,
      price: price,
      location,
      area,
      bedrooms: requiresRooms && bedrooms ? Number(bedrooms) : null,
      bathrooms: requiresRooms && bathrooms ? Number(bathrooms) : null,
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      owner_id: Number(userId),
    }));

    // Append all selected images
    if (selectedImages.length > 0) {
      selectedImages.forEach((img, index) => {
        formData.append('images', {
          uri: img.uri,
          name: img.uri.split('/').pop() || `photo_${index}.jpg`,
          type: 'image/jpeg',
        } as any);
      });
    }

    try {
      const response = await fetch('http://192.168.8.126:8080/api/properties/upload', {
        method: 'POST',
        body: formData,
        // Do NOT set Content-Type header here!
      });
      //alert('Status: ' + response.status + '\n' + text);
      if (response.ok) {
        alert('Property added successfully!');
        navigation.navigate('Property');
      } else {
        alert('Failed to add property.');
      }
    } catch (error) {
      alert('Error occurred while adding property.');
    }
  };

  const handlePickImage = async () => {
    // Ask for permission
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      alert('Permission to access gallery is required!');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      allowsEditing: true,
      allowsMultipleSelection: true,
      selectionLimit: 5, // optional: limit to 5 images
    });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      setSelectedImages(result.assets);
    }
  };

  const handleTakePhoto = async () => {
    // Ask for permission
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    if (!permissionResult.granted) {
      alert('Permission to access camera is required!');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      allowsEditing: true,
    });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      setSelectedImages([...selectedImages, ...result.assets]);
    }
  };

  const handlePickGoogleLocation = async () => {
    // For simplicity, open Google Maps and ask user to long-press and copy lat/lng
    // In production, use a map picker library
    const url = 'https://www.google.com/maps';
    Linking.openURL(url);
  };

  const handleSeeDirection = () => {
    if (latitude && longitude) {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
      Linking.openURL(url);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Add Property</Text>
      {/* Image Picker Section */}
      <View style={styles.imagePickerRow}>
        <TouchableOpacity style={styles.imagePickerButton} onPress={handlePickImage}>
          <Text style={styles.imagePickerText}>Gallery</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.imagePickerButton} onPress={handleTakePhoto}>
          <Text style={styles.imagePickerText}>Camera</Text>
        </TouchableOpacity>
      </View>
      {selectedImages.length > 0 && (
        <ScrollView horizontal style={{ marginBottom: 15, alignSelf: 'flex-start' }}>
          {selectedImages.map((img, idx) => (
            <Image
              key={img.uri || idx}
              source={{ uri: img.uri }}
              style={styles.previewImage}
            />
          ))}
        </ScrollView>
      )}
      
      {/* Property Type Picker */}
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={selectedProperty}
          onValueChange={(itemValue) => setSelectedProperty(itemValue)}
          style={styles.picker}
        >
          {propertyOptions.map(option => (
            <Picker.Item key={option.value} label={option.label} value={option.value} />
          ))}
        </Picker>
      </View>
      {/* Property Name Input */}
      <TextInput
        style={styles.input}
        placeholder="Property Name"
        value={name}
        onChangeText={setName}
      />
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Description"
        value={description}
        onChangeText={setDescription}
        multiline
        numberOfLines={4}
      />
      <TextInput
        style={styles.input}
        placeholder="Price"
        value={price}
        onChangeText={setPrice}
        keyboardType="numeric" // Only numeric keyboard
      />
      <TextInput
        style={styles.input}
        placeholder="Location"
        value={location}
        onChangeText={setLocation}
      />
      <TextInput
        style={styles.input}
        placeholder="Area (e.g. 1200 sqft)"
        value={area}
        onChangeText={setArea}
      />
      
      {/* Conditional Bedrooms and Bathrooms Fields */}
      {requiresRooms && (
        <View style={styles.row}>
          <TextInput
            style={[styles.input, styles.halfInput]}
            placeholder="Bedrooms"
            value={bedrooms}
            onChangeText={setBedrooms}
            keyboardType="numeric"
          />
          <TextInput
            style={[styles.input, styles.halfInput]}
            placeholder="Bathrooms"
            value={bathrooms}
            onChangeText={setBathrooms}
            keyboardType="numeric"
          />
        </View>
      )}
      
      {/* Google Location Picker */}
      <View style={{ width: '100%', marginBottom: 10 }}>
        <TouchableOpacity
          style={[styles.button, { marginBottom: 5 }]}
          onPress={handlePickGoogleLocation}
        >
          <Text style={styles.buttonText}>Pick Location on Google Maps</Text>
        </TouchableOpacity>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 5 }}>
          <TextInput
            style={[styles.input, { flex: 1, marginBottom: 0, marginRight: 5 }]}
            placeholder="Latitude"
            value={latitude}
            onChangeText={setLatitude}
            keyboardType="numeric"
          />
          <TextInput
            style={[styles.input, { flex: 1, marginBottom: 0 }]}
            placeholder="Longitude"
            value={longitude}
            onChangeText={setLongitude}
            keyboardType="numeric"
          />
        </View>
        {latitude && longitude && (
          <TouchableOpacity style={styles.button} onPress={handleSeeDirection}>
            <Text style={styles.buttonText}>See Direction</Text>
          </TouchableOpacity>
        )}
      </View>
      <TouchableOpacity style={styles.button} onPress={handleSubmit}>
        <Text style={styles.buttonText}>Add Property</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#fff',
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: 20,
    alignSelf: 'flex-start',
  },
  input: {
    width: '100%',
    height: 50,
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    paddingHorizontal: 15,
    fontSize: 16,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
  },
  halfInput: {
    width: '48%',
  },
  button: {
    backgroundColor: '#2196F3',
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 10,
    width: '100%',
    elevation: 2,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
  },
  imagePickerRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    width: '100%',
    marginBottom: 10,
  },
  imagePickerButton: {
    backgroundColor: '#2196F3',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 18,
    marginRight: 10,
  },
  imagePickerText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  previewImage: {
    width: 120,
    height: 120,
    borderRadius: 10,
    marginBottom: 15,
    alignSelf: 'flex-start',
  },
  pickerContainer: {
    width: '100%',
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    overflow: 'hidden',
  },
  picker: {
    width: '100%',
    height: 50,
  },
});

export default AddProperty;

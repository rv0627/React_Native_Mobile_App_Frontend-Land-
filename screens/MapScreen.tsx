import React, { useState } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Text,
  Alert,
} from 'react-native';

const MapScreen = () => {
  const [region, setRegion] = useState({
    latitude: 7.8731,
    longitude: 80.7718,
    latitudeDelta: 1,
    longitudeDelta: 1,
  });

  const [search, setSearch] = useState('');

  // Native-only logic
  let MapView: any = null;
  let Marker: any = null;
  let handleSearch = () => {};
  if (Platform.OS !== 'web') {
    MapView = require('react-native-maps').default;
    Marker = require('react-native-maps').Marker;
    const Geocoder = require('react-native-geocoding').default;
    Geocoder.init('YOUR_GOOGLE_MAPS_API_KEY'); // Replace this!

    handleSearch = async () => {
      try {
        const json = await Geocoder.from(search);
        const location = json.results[0].geometry.location;
        setRegion({
          latitude: location.lat,
          longitude: location.lng,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        });
      } catch (error) {
        Alert.alert('Location not found', 'Try a valid district name.');
      }
    };
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <TextInput
        placeholder="Search district..."
        style={styles.searchBar}
        value={search}
        onChangeText={setSearch}
        onSubmitEditing={handleSearch}
        returnKeyType="search"
      />

      {Platform.OS === 'web' ? (
        <View style={styles.webFallback}>
          <Text>🛑 Map not supported on Web. Use a device or emulator.</Text>
        </View>
      ) : (
        MapView && Marker && (
          <MapView style={styles.map} region={region}>
            <Marker coordinate={region} title="Searched Location" />
          </MapView>
        )
      )}
    </KeyboardAvoidingView>
  );
};

export default MapScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchBar: {
    height: 50,
    backgroundColor: '#fff',
    borderRadius: 10,
    margin: 15,
    paddingHorizontal: 15,
    elevation: 3,
    zIndex: 999,
  },
  map: {
    flex: 1,
  },
  webFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
interface Region {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}

interface MapScreenState {
  region: Region;
  search: string;
}
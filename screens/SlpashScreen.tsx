import React, { useEffect } from 'react';
import { View, StyleSheet, Image, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

// Define RootStackParamList with the routes used in your navigation
type RootStackParamList = {
  Property: undefined;
  Login: undefined;
  Home: undefined;
};

type SplashScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;
import AsyncStorage from '@react-native-async-storage/async-storage';

const SplashScreen = () => {
  const navigation = useNavigation<SplashScreenNavigationProp>();

  useEffect(() => {
    const checkLogin = async () => {
      const userToken = await AsyncStorage.getItem('userToken');
      // Add a small delay for splash effect
      setTimeout(() => {
        if (userToken) {
          navigation.reset({
            index: 0,
            routes: [{ name: 'Property' }],
          });
        } else {
          navigation.reset({
            index: 0,
            routes: [{ name: 'Home' }],
          });
        }
      }, 2000); // 2 seconds splash
    };
    checkLogin();
  }, []);

  return (
    <View style={styles.container}>
      <Image
        source={require('../assets/img/logo.png')}
        style={styles.logoImage}
        resizeMode="contain"
      />
      <ActivityIndicator size="large" color="#2196F3" style={{ marginTop: 20 }} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A2342', // Modern dark blue
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoImage: {
    width: 150,
    height: 150,
    borderRadius: 75, // Make the logo circular
    borderWidth: 4,
    borderColor: '#fff', // Optional: white border for modern look
    backgroundColor: '#fff', // Optional: fallback background
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8, // For Android shadow
  },
});

export default SplashScreen;
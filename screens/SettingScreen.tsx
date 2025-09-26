import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const settingsOptions = [
  { id: '1', label: 'My Profile', screen: 'Profile' },
  { id: '2', label: 'Change Password', screen: 'ChangePassword' },
  { id: '3', label: 'Privacy Policy', screen: 'PrivacyPolicy' },
  { id: '4', label: 'Notifications', screen: 'Notification' },
  { id: '5', label: 'Comments', screen: 'Comment' },
  { id: '6', label: 'Log Out', screen: '' },
];

const SettingScreen = ({ navigation }: any) => {
  const handleLogout = async () => {
    await AsyncStorage.removeItem('userToken');
    await AsyncStorage.removeItem('userInfo');
    // Or use await AsyncStorage.clear(); if you only store user data
    navigation.reset({
      index: 0,
      routes: [{ name: 'Home' }],
    });
  };

  const renderItem = ({ item }: any) => (
    <TouchableOpacity
      style={styles.item}
      onPress={() => {
        if (item.label === 'Log Out') {
          handleLogout();
        } else {
          navigation.navigate(item.screen);
        }
      }}
    >
      <Text style={styles.label}>{item.label}</Text>
      <Ionicons name="chevron-forward" size={22} color="#888" />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Settings</Text>
      <FlatList
        data={settingsOptions}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </View>
  );
};

export default SettingScreen;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 25,
    textAlign: 'center',
  },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 18,
    paddingHorizontal: 10,
    backgroundColor: '#fff',
    borderRadius: 8,
    alignItems: 'center',
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  separator: {
    height: 10,
  },
});

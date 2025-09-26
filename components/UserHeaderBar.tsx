import React, { useEffect, useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

interface UserHeaderBarProps {
  navigation: any;
}

const BACKEND_URL = "http://192.168.8.126:8080";

const getProfileImageUrl = (imageUrl: string) => {
  if (!imageUrl) return null;
  const filename = imageUrl.split('/').pop();
  return `${BACKEND_URL}/api/users/images/${filename}`;
};

const UserHeaderBar: React.FC<UserHeaderBarProps> = ({ navigation }) => {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);

  useFocusEffect(
    React.useCallback(() => {
      loadCurrentUser();
    }, [])
  );

  useEffect(() => {
    if (currentUserId) {
      loadUnreadNotifications();
    }
  }, [currentUserId]);

  // Auto-refresh notifications every 10 seconds
  useEffect(() => {
    if (!currentUserId) return;
    const interval = setInterval(() => {
      loadUnreadNotifications();
    }, 10000); // 10 seconds
    return () => clearInterval(interval);
  }, [currentUserId]);

  const loadCurrentUser = async () => {
    try {
      const userInfoString = await AsyncStorage.getItem('userInfo');
      if (userInfoString) {
        const userInfo = JSON.parse(userInfoString);
        setCurrentUser(userInfo);
        setCurrentUserId(userInfo.id);
      } else {
        setCurrentUser(null);
        setCurrentUserId(1); // For testing
      }
    } catch (error) {
      setCurrentUser(null);
      setCurrentUserId(1); // For testing
    }
  };

  const loadUnreadNotifications = async () => {
    if (!currentUserId) return;
    try {
      const response = await fetch(`http://192.168.8.126:8080/api/notifications/${currentUserId}/unread`);
      if (response.ok) {
        const notifications = await response.json();
        setUnreadNotifications(notifications.length);
      }
    } catch (error) {
      // handle error
    }
  };

  const handleNotificationPress = () => {
    navigation.navigate('Notification');
  };

  const handleFavoritePress = () => {
    navigation.navigate('FavoriteList');
  };

  const handleProfilePress = () => {
    navigation.navigate('Profile');
  };

  return (
    <View style={styles.header}>
      <TouchableOpacity style={styles.profileContainer} onPress={handleProfilePress} activeOpacity={0.7}>
        <Image
          source={
            currentUser && currentUser.profileImageUrl
              ? { uri: getProfileImageUrl(currentUser.profileImageUrl) }
              : require('../assets/img/default-profile.png')
          }
          style={styles.profileImage}
        />
        <Text style={styles.profileName}>
          {currentUser ? currentUser.name : 'User'}
        </Text>
      </TouchableOpacity>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <TouchableOpacity onPress={handleNotificationPress} style={styles.notificationContainer}>
          <Image
            source={require('../assets/img/bell.png')}
            style={styles.notificationIcon}
          />
          {unreadNotifications > 0 && (
            <View style={styles.notificationBadge}>
              <Text style={styles.notificationBadgeText}>
                {unreadNotifications > 99 ? '99+' : unreadNotifications}
              </Text>
            </View>
          )}
        </TouchableOpacity>
        <TouchableOpacity onPress={handleFavoritePress} style={styles.favoriteHeaderContainer}>
          <Ionicons name="heart" size={28} color="#ff4444" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingLeft: 10,
    paddingRight: 10,
    paddingTop: 10,
  },
  profileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 10,
  },
  profileName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  notificationIcon: {
    width: 24,
    height: 24,
    tintColor: '#333',
  },
  notificationContainer: {
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#ff4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  notificationBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  favoriteHeaderContainer: {
    marginLeft: 15,
  },
});

export default UserHeaderBar; 
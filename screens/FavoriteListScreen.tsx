import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const FavoriteListScreen = () => {
  const navigation = useNavigation<any>();
  const [favorites, setFavorites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadCurrentUser();
  }, []);

  useEffect(() => {
    if (currentUserId) {
      fetchFavorites();
    }
  }, [currentUserId]);

  useFocusEffect(
    React.useCallback(() => {
      if (currentUserId) {
        fetchFavorites();
      }
    }, [currentUserId])
  );

  const loadCurrentUser = async () => {
    try {
      const userInfoString = await AsyncStorage.getItem('userInfo');
      if (userInfoString) {
        const userInfo = JSON.parse(userInfoString);
        setCurrentUserId(userInfo.id);
      } else {
        setCurrentUserId(1); // For testing
      }
    } catch (error) {
      setCurrentUserId(1);
    }
  };

  const fetchFavorites = async () => {
    if (!currentUserId) return;
    setLoading(true);
    try {
      const response = await fetch(`http://192.168.8.126:8080/api/favorites/user/${currentUserId}`);
      if (response.ok) {
        const data = await response.json();
        setFavorites(data);
      } else {
        setFavorites([]);
      }
    } catch (error) {
      setFavorites([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async (propertyId: number) => {
    if (!currentUserId) return;
    // Optimistically remove from UI
    const prevFavorites = [...favorites];
    setFavorites(prev => prev.filter(fav => fav.property.id !== propertyId));
    setError(null);
    try {
      const response = await fetch('http://192.168.8.126:8080/api/favorites/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUserId, propertyId }),
      });
      if (response.ok) {
        const data = await response.json();
        if (data.isFavorited) {
          // If still favorited, restore
          setFavorites(prev => prevFavorites);
          setError('Failed to remove from favorites.');
        }
      } else {
        setFavorites(prev => prevFavorites);
        setError('Failed to remove from favorites.');
      }
    } catch (error) {
      setFavorites(prev => prevFavorites);
      setError('Network error. Please try again.');
    }
  };

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.propertyCard}
      onPress={() => navigation.navigate('PropertyDetails', { property: item.property })}
    >
      <Image
        source={item.property.imageUrl ? { uri: `http://192.168.8.126:8080/api/properties/images/${item.property.imageUrl.split('/').pop()}` } : require('../assets/img/house1.jpg')}
        style={styles.propertyImage}
        defaultSource={require('../assets/img/house1.jpg')}
      />
      <View style={styles.propertyInfo}>
        <Text style={styles.propertyName}>{item.property.name}</Text>
        <Text style={styles.propertyPrice}>Rs.{item.property.price}.00</Text>
      </View>
      <TouchableOpacity style={styles.favoriteButton} onPress={() => toggleFavorite(item.property.id)}>
        <Ionicons name={"heart"} size={24} color="#ff4444" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Loading favorites...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>My Favorites</Text>
      {error && (
        <Text style={{ color: 'red', textAlign: 'center', marginBottom: 10 }}>{error}</Text>
      )}
      <FlatList
        data={favorites}
        keyExtractor={item => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="heart-outline" size={60} color="#ccc" />
            <Text style={styles.emptyText}>No favorites yet</Text>
            <Text style={styles.emptySubText}>Tap the heart on a property to add it to your favorites!</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: 40,
  },
  header: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  listContainer: {
    paddingBottom: 20,
  },
  propertyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    marginHorizontal: 15,
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    padding: 10,
    position: 'relative',
  },
  propertyImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: 15,
  },
  propertyInfo: {
    flex: 1,
  },
  propertyName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#333',
  },
  propertyPrice: {
    fontSize: 14,
    color: '#2196F3',
    fontWeight: '600',
  },
  favoriteButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderRadius: 15,
    padding: 5,
    zIndex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 5,
  },
  emptySubText: {
    fontSize: 14,
    color: '#999',
  },
});

export default FavoriteListScreen; 
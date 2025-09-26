import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Image, StyleSheet, TouchableOpacity, ActivityIndicator, Modal } from 'react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import UserHeaderBar from '../components/UserHeaderBar';

const AllPropertyDetailScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [orderBy, setOrderBy] = useState('date');
  const [orderDirection, setOrderDirection] = useState('desc');
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [favorites, setFavorites] = useState<Set<number>>(new Set());
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Get category from route params if available
  const category = route.params?.category || 'all';

  // Property types that have bedrooms and bathrooms
  const propertyTypesWithRooms = ['apartment', 'house', 'rooms', 'villa'];

  // Ordering options
  const orderOptions = [
    { value: 'date', label: 'Date Added', icon: '📅' },
    { value: 'price', label: 'Price', icon: '💰' },
    { value: 'name', label: 'Name', icon: '📝' },
  ];

  // Fetch properties from backend with ordering
  const fetchProperties = async () => {
    try {
      setLoading(true);
      setError(null);
      
      let url = 'http://192.168.8.126:8080/api/properties';
      
      // If a specific category is passed and it's not 'all', filter by type
      if (category && category !== 'all') {
        url = `http://192.168.8.126:8080/api/properties/type/${category}/ordered`;
      } else {
        url = 'http://192.168.8.126:8080/api/properties/ordered';
      }
      
      // Add ordering parameters
      url += `?orderBy=${orderBy}&direction=${orderDirection}`;
      
      console.log('Fetching properties from:', url);
      
      const response = await fetch(url);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Fetched properties:', data);
        setProperties(data);
      } else {
        const errorText = await response.text();
        console.error('Failed to fetch properties:', errorText);
        setError('Failed to load properties');
        setProperties([]);
      }
    } catch (error) {
      console.error('Error fetching properties:', error);
      setError('Network error occurred');
      setProperties([]);
    } finally {
      setLoading(false);
    }
  };

  // Load properties when component mounts or ordering changes
  useEffect(() => {
    fetchProperties();
  }, [category, orderBy, orderDirection]);

  // Load current user and favorites
  useEffect(() => {
    loadCurrentUser();
  }, []);

  useEffect(() => {
    if (currentUserId) {
      loadFavorites();
    }
  }, [currentUserId]);

  // Refresh favorites when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      if (currentUserId) {
        loadFavorites();
      }
    }, [currentUserId])
  );

  const handlePropertyPress = (property: any) => {
    navigation.navigate('PropertyDetails', { property });
  };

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

  const loadFavorites = async () => {
    if (!currentUserId) return;

    try {
      const response = await fetch(`http://192.168.8.126:8080/api/favorites/user/${currentUserId}`);
      if (response.ok) {
        const favoritesData = await response.json();
        const favoriteIds = new Set<number>(favoritesData.map((fav: any) => Number(fav.property.id)));
        setFavorites(favoriteIds);
      }
    } catch (error) {
      console.error('Error loading favorites:', error);
    }
  };

  const toggleFavorite = async (propertyId: number) => {
    if (!currentUserId) return;

    try {
      const response = await fetch('http://192.168.8.126:8080/api/favorites/toggle', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: currentUserId,
          propertyId: propertyId,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setFavorites(prev => {
          const newFavorites = new Set(prev);
          if (data.isFavorited) {
            newFavorites.add(propertyId);
          } else {
            newFavorites.delete(propertyId);
          }
          return newFavorites;
        });
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const handleOrderChange = (newOrderBy: string) => {
    setOrderBy(newOrderBy);
    setShowOrderModal(false);
  };

  const toggleOrderDirection = () => {
    setOrderDirection(orderDirection === 'asc' ? 'desc' : 'asc');
  };

  const getOrderDisplayText = () => {
    const option = orderOptions.find(opt => opt.value === orderBy);
    return option ? `${option.icon} ${option.label}` : 'Sort by';
  };

  const getImageUrl = (imageUrl: string) => {
    if (!imageUrl) return null;
    const filename = imageUrl.split('/').pop();
    return `http://192.168.8.126:8080/api/properties/images/${filename}`;
  };

  const renderPropertyItem = (property: any, index: number) => {
    // Add null check for property
    if (!property) {
      return null;
    }

    // Check if property type requires bedrooms and bathrooms
    const requiresRooms = propertyTypesWithRooms.includes(property.propertyType?.toLowerCase());

    const layout = index % 2 === 0 ? 'left' : 'right';
    const isFavorite = favorites.has(property.id);
    
    return (
      <View 
        key={property.id || index} 
        style={[
          styles.propertyContainer,
          layout === 'right' && styles.reverseLayout
        ]}
      >
        {/* Property Image */}
        <View style={styles.imageContainer}>
          <Image 
            source={property.imageUrl ? { uri: getImageUrl(property.imageUrl) } : require('../assets/img/house1.jpg')} 
            style={styles.propertyImage}
            defaultSource={require('../assets/img/house1.jpg')}
          />
          <TouchableOpacity 
            style={styles.favoriteButton} 
            onPress={() => toggleFavorite(property.id)}
          >
            <Ionicons 
              name={isFavorite ? 'heart' : 'heart-outline'} 
              size={24} 
              color={isFavorite ? '#ff4444' : '#333'} 
            />
          </TouchableOpacity>
        </View>

        {/* Property Details */}
        <View style={styles.detailsContainer}>
          <Text style={styles.propertyName}>{property.name || 'Property Name'}</Text>
          <Text style={styles.propertyPrice}>Rs.{property.price || '0'}.00</Text>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Location:</Text>
            <Text style={styles.detailValue}>{property.location || 'Location not specified'}</Text>
          </View>

          {/* Conditional Bedrooms and Bathrooms Display */}
          {requiresRooms && property.bedrooms != null && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Bedrooms:</Text>
              <Text style={styles.detailValue}>{String(property.bedrooms)}</Text>
            </View>
          )}

          {requiresRooms && property.bathrooms != null && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Bathrooms:</Text>
              <Text style={styles.detailValue}>{String(property.bathrooms)}</Text>
            </View>
          )}

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Area:</Text>
            <Text style={styles.detailValue}>{property.area || 'Area not specified'}</Text>
          </View>

          <TouchableOpacity 
            style={styles.viewButton}
            onPress={() => handlePropertyPress(property)}
          >
            <Text style={styles.viewButtonText}>View Details</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Loading properties...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchProperties}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* User Header Bar */}
      <UserHeaderBar navigation={navigation} />

      {/* Screen Title with Ordering */}
      <View style={styles.titleContainer}>
        <View style={styles.titleRow}>
          <View>
            <Text style={styles.screenTitle}>
              {category === 'all' ? 'All Properties' : `${category.charAt(0).toUpperCase() + category.slice(1)} Properties`}
            </Text>
            <Text style={styles.propertyCount}>{properties ? properties.length : 0} properties found</Text>
          </View>
          <View style={styles.headerActions}>
            {/* Order Button */}
            <TouchableOpacity 
              style={styles.orderButton} 
              onPress={() => setShowOrderModal(true)}
            >
              <Text style={styles.orderButtonText}>{getOrderDisplayText()}</Text>
              <Text style={styles.orderDirectionText}>
                {orderDirection === 'asc' ? '↑' : '↓'}
              </Text>
            </TouchableOpacity>
            
            {/* Direction Toggle */}
            <TouchableOpacity 
              style={styles.directionButton} 
              onPress={toggleOrderDirection}
            >
              <Text style={styles.directionButtonText}>
                {orderDirection === 'asc' ? '↑' : '↓'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Property List with Alternating Layout */}
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {properties && properties.length > 0 ? (
          properties.map((property, index) => renderPropertyItem(property, index))
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No properties found</Text>
            <Text style={styles.emptySubText}>Try adjusting your search criteria</Text>
          </View>
        )}
      </ScrollView>

      {/* Order Modal */}
      <Modal
        visible={showOrderModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowOrderModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Sort Properties By</Text>
            {orderOptions.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.orderOption,
                  orderBy === option.value && styles.selectedOrderOption
                ]}
                onPress={() => handleOrderChange(option.value)}
              >
                <Text style={styles.orderOptionIcon}>{option.icon}</Text>
                <Text style={[
                  styles.orderOptionText,
                  orderBy === option.value && styles.selectedOrderOptionText
                ]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowOrderModal(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 5,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#f8f8f8',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  profileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
  },
  profileName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  notificationIcon: {
    width: 24,
    height: 24,
    tintColor: '#333',
  },
  titleContainer: {
    padding: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  orderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e0e0e0',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
    marginRight: 10,
  },
  orderButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginRight: 5,
  },
  orderDirectionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2196F3',
  },
  directionButton: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
    backgroundColor: '#e0e0e0',
  },
  directionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  propertyCount: {
    fontSize: 14,
    color: '#666',
  },
  scrollContainer: {
    paddingBottom: 20,
  },
  propertyContainer: {
    flexDirection: 'row',
    margin: 15,
    backgroundColor: '#fff',
    borderRadius: 10,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  reverseLayout: {
    flexDirection: 'row-reverse',
  },
  imageContainer: {
    flex: 1,
  },
  propertyImage: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  detailsContainer: {
    flex: 1,
    padding: 15,
    justifyContent: 'center',
  },
  propertyName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#333',
  },
  propertyPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2196F3',
    marginBottom: 10,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  detailLabel: {
    fontWeight: '600',
    color: '#666',
    width: 80,
  },
  detailValue: {
    flex: 1,
    color: '#333',
  },
  viewButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 10,
    borderRadius: 5,
    marginTop: 15,
    alignItems: 'center',
  },
  viewButtonText: {
    color: '#fff',
    fontWeight: '600',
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
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    width: '80%',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  orderOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginBottom: 10,
    backgroundColor: '#f0f0f0',
  },
  selectedOrderOption: {
    backgroundColor: '#2196F3',
    borderWidth: 1,
    borderColor: '#2196F3',
  },
  orderOptionIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  orderOptionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  selectedOrderOptionText: {
    color: '#fff',
  },
  cancelButton: {
    backgroundColor: '#e0e0e0',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginTop: 20,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  favoriteButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderRadius: 15,
    padding: 5,
  },
});

export default AllPropertyDetailScreen;
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Image, TextInput, StyleSheet, FlatList, StatusBar, Modal, RefreshControl } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import UserHeaderBar from '../components/UserHeaderBar';

type RootStackParamList = {
  PropertyDetails: { property: any };
  AllProperty: { category: string; properties: any[] };
  AddProperty: undefined;
};

const PropertyScreen = () => {
  const navigation = useNavigation<any>();
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchText, setSearchText] = useState('');
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [orderBy, setOrderBy] = useState('date');
  const [orderDirection, setOrderDirection] = useState('desc');
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [favorites, setFavorites] = useState<Set<number>>(new Set());
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Sample categories
  const categories = [
    { id: 'all', name: 'All', image: require('../assets/img/house1.jpg') },
    { id: 'land', name: 'Lands', image: require('../assets/img/land1.jpg') },
    { id: 'apartment', name: 'Apartments', image: require('../assets/img/apt1.jpg') },
    { id: 'house', name: 'Houses', image: require('../assets/img/house1.jpg') },
    { id: 'rooms', name: 'Rooms', image: require('../assets/img/room1.jpg') },
    { id: 'villa', name: 'Villa', image: require('../assets/img/house2.jpg') },
  ];

  // Ordering options
  const orderOptions = [
    { value: 'date', label: 'Date Added', icon: '📅' },
    { value: 'price', label: 'Price', icon: '💰' },
    { value: 'name', label: 'Name', icon: '📝' },
  ];

  // Fetch properties from backend with ordering
  const fetchProperties = async (propertyType?: string) => {
    try {
      setLoading(true);
      let url = 'http://192.168.8.126:8080/api/properties';
      
      // If there's a search term, use search endpoint
      if (searchText.trim()) {
        if (propertyType && propertyType !== 'all') {
          url = `http://192.168.8.126:8080/api/properties/search/${propertyType}`;
        } else {
          url = 'http://192.168.8.126:8080/api/properties/search';
        }
        url += `?query=${encodeURIComponent(searchText.trim())}&orderBy=${orderBy}&direction=${orderDirection}`;
      } else {
        // No search term, use regular endpoints
      if (propertyType && propertyType !== 'all') {
        url = `http://192.168.8.126:8080/api/properties/type/${propertyType}/ordered`;
      } else {
        url = 'http://192.168.8.126:8080/api/properties/ordered';
      }
      // Add ordering parameters
      url += `?orderBy=${orderBy}&direction=${orderDirection}`;
      }
      
      console.log('Fetching from URL:', url);
      
      const response = await fetch(url);
      console.log('Response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Fetched properties:', data);
        console.log('Number of properties:', data.length);
        setProperties(data);
      } else {
        const errorText = await response.text();
        console.error('Failed to fetch properties. Status:', response.status, 'Error:', errorText);
        setProperties([]);
      }
    } catch (error) {
      console.error('Error fetching properties:', error);
      setProperties([]);
    } finally {
      setLoading(false);
    }
  };

  // Load current user and notifications
  useEffect(() => {
    loadCurrentUser();
  }, []);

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

  // Load properties when component mounts or category/ordering changes
  useEffect(() => {
    fetchProperties(activeCategory);
  }, [activeCategory, orderBy, orderDirection, searchText]);

  // Refresh notifications when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      if (currentUserId) {
        loadUnreadNotifications();
        loadFavorites();
      }
    }, [currentUserId])
  );

  const handlePropertyPress = (property: any) => {
    navigation.navigate('PropertyDetails', { property });
  };

  const handleSearch = (text: string) => {
    setSearchText(text);
    // The useEffect will automatically trigger a new search when searchText changes
  };

  const clearSearch = () => {
    setSearchText('');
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

  const loadUnreadNotifications = async () => {
    if (!currentUserId) return;

    try {
      const response = await fetch(`http://192.168.8.126:8080/api/notifications/${currentUserId}/unread`);
      if (response.ok) {
        const notifications = await response.json();
        setUnreadNotifications(notifications.length);
      }
    } catch (error) {
      console.error('Error loading notifications:', error);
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
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUserId, propertyId }),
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

  const handleSeeAll = () => {
    navigation.navigate('AllProperty', {
      category: activeCategory,
      properties: properties,
    });
  };

  const handleNotificationPress = () => {
    navigation.navigate('Notification');
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      fetchProperties(activeCategory),
      loadUnreadNotifications(),
      loadFavorites()
    ]);
    setRefreshing(false);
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

  const renderPropertyItem = ({ item }: { item: any }) => {
    // Extract filename from imageUrl
    const getImageUrl = (imageUrl: string) => {
      if (!imageUrl) return null;
      const filename = imageUrl.split('/').pop();
      return `http://192.168.8.126:8080/api/properties/images/${filename}`;
    };

    const isFavorite = favorites.has(item.id);

    return (
      <TouchableOpacity 
        style={styles.propertyCard} 
        onPress={() => handlePropertyPress(item)}
      >
        <Image 
          source={item.imageUrl ? { uri: getImageUrl(item.imageUrl) } : require('../assets/img/house1.jpg')} 
          style={styles.propertyImage} 
          defaultSource={require('../assets/img/house1.jpg')}
          onError={(error) => console.log('Image loading error:', error)}
        />
        <View style={styles.propertyInfo}>
          <Text style={styles.propertyName}>{item.name}</Text>
          <Text style={styles.propertyPrice}>Rs.{item.price}.00</Text>
        </View>
        <TouchableOpacity 
          style={styles.favoriteButton} 
          onPress={() => toggleFavorite(item.id)}
        >
          <Ionicons 
            name={isFavorite ? 'heart' : 'heart-outline'} 
            size={24} 
            color={isFavorite ? '#ff4444' : '#999'} 
          />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  const handleFavoritePress = () => {
    navigation.navigate('FavoriteList');
  };

  return (
    <>
      <StatusBar hidden={false} />
      <View style={styles.fullScreen}>
        <View style={styles.container}>
          {/* User Header Bar */}
          <UserHeaderBar navigation={navigation} />

          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <View style={styles.searchInputContainer}>
              <Ionicons name="search" size={20} color="#999" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search properties..."
              value={searchText}
                onChangeText={handleSearch}
              placeholderTextColor="#999"
            />
              {searchText.length > 0 && (
                <TouchableOpacity onPress={clearSearch} style={styles.clearButton}>
                  <Ionicons name="close-circle" size={20} color="#999" />
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Categories Scroll */}
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.categoryScroll}
          >
            {categories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryButton,
                  activeCategory === category.id && styles.activeCategory
                ]}
                onPress={() => setActiveCategory(category.id)}
              >
                <Image source={category.image} style={styles.categoryImage} />
                <Text style={[
                  styles.categoryText,
                  activeCategory === category.id && styles.activeCategory
                ]}>
                  {category.name}
                </Text>
              </TouchableOpacity>
            ))}
            {/* Add Property Button */}
            <TouchableOpacity
              style={styles.addPropertyButton}
              onPress={() => navigation.navigate('AddProperty')}
            >
              <View style={styles.addPropertyIconContainer}>
                <Image
                  source={require('../assets/img/plus.png')}
                  style={styles.addPropertyIcon}
                />
              </View>
              <Text style={styles.addPropertyText}>Add</Text>
            </TouchableOpacity>
          </ScrollView>

          {/* All Property Header with Ordering */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {searchText.trim() 
                ? `Search Results for "${searchText}" (${properties.length})` 
                : 'All Property'
              }
            </Text>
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
              
              <TouchableOpacity style={styles.seeAllButton} onPress={handleSeeAll}>
                <Text style={styles.seeAllText}>See all</Text>
                <Ionicons 
                  name="chevron-forward" 
                  size={16} 
                  color="#2196F3" 
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Property List */}
          <View style={styles.propertyListWrapper}>
            {loading ? (
              <View style={styles.loadingContainer}>
                <Text style={styles.loadingText}>Loading properties...</Text>
              </View>
            ) : (
              <FlatList
                data={properties}
                renderItem={renderPropertyItem}
                keyExtractor={(item) => item.id.toString()}
                numColumns={2}
                columnWrapperStyle={styles.propertyList}
                contentContainerStyle={styles.propertyListContainer}
                showsVerticalScrollIndicator={false}
                refreshControl={
                  <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
                ListEmptyComponent={
                  <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>
                      {searchText.trim() 
                        ? `No properties found matching "${searchText}"` 
                        : 'No properties found'
                      }
                    </Text>
                  </View>
                }
              />
            )}
          </View>
        </View>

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
    </>
  );
};

const styles = StyleSheet.create({
  fullScreen: {
    flex: 1,
    backgroundColor: '#fff',
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingLeft:10,
    paddingRight:10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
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
  searchContainer: {
    marginBottom: 20,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 5,
    height: 50,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 0,
    height: 40,
  },
  clearButton: {
    padding: 5,
    marginLeft: 5,
  },
  categoryScroll: {
    marginBottom: 10,
    paddingTop: 10,    // Add top padding
    paddingLeft: 10,   // Add left padding
    paddingRight: 10,  // Add right padding
  },
  categoryButton: {
    paddingHorizontal: 0,
    paddingVertical: 0,
    marginRight: 10,
    marginLeft: 0,      // Ensure left margin is controlled by categoryScroll
    borderRadius: 20,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    flexDirection: 'column',
    width: 90,
    height: 90,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  categoryImage: {
    width: '100%',
    height: '100%',
    borderRadius: 0,
    marginBottom: 0,
    resizeMode: 'cover',
    position: 'absolute',
    top: 0,
    left: 0,
  },
  categoryText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    position: 'absolute',
    bottom: 8,
    left: 0,
    right: 0,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.7)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
    zIndex: 2,
  },
  activeCategory: {
    backgroundColor: '#2196F3',
    borderColor: '#ff9800', // Highlight border for active
    transform: [{ scale: 1.18 }], // Increased scale for better effect
    zIndex: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  seeAllText: {
    color: '#2196F3',
    marginRight: 5,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  orderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    paddingVertical: 5,
    paddingHorizontal: 10,
    marginRight: 10,
  },
  orderButtonText: {
    fontSize: 14,
    color: '#333',
    marginRight: 5,
  },
  orderDirectionText: {
    fontSize: 14,
    color: '#2196F3',
    fontWeight: 'bold',
  },
  directionButton: {
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    paddingVertical: 5,
    paddingHorizontal: 10,
    marginRight: 10,
  },
  directionButtonText: {
    fontSize: 14,
    color: '#2196F3',
    fontWeight: 'bold',
  },
  favoriteButton: {
    position: 'absolute',
    top: 5,
    right: 5,
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderRadius: 15,
    padding: 5,
    zIndex: 1,
  },
  propertyListWrapper: {
    height: "50%", // Fixed height for the property list
    
  },
  propertyList: {
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  propertyListContainer: {
    paddingBottom: 20,
  },
  propertyCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    flexDirection: 'column', // Added for layout
    alignItems: 'flex-end', // Align favorite button to the right
  },
  propertyImage: {
    width: '100%',
    height: 120,
    resizeMode: 'cover',
  },
  propertyInfo: {
    padding: 10,
    flex: 1, // Allow info to take available space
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
  addPropertyButton: {
    width: 90,
    height: 90,
    borderRadius: 20,
    backgroundColor: '#e0e0e0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    marginLeft: 0,
  },
  addPropertyIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#2196F3',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 5,
  },
  addPropertyIcon: {
    width: 30,
    height: 30,
    tintColor: '#fff',
  },
  addPropertyText: {
    color: '#2196F3',
    fontWeight: 'bold',
    fontSize: 16,
    marginTop: 2,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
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
    fontSize: 16,
    color: '#666',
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
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    marginBottom: 10,
    backgroundColor: '#f5f5f5',
  },
  selectedOrderOption: {
    backgroundColor: '#2196F3',
    borderColor: '#ff9800',
    borderWidth: 1,
  },
  orderOptionIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  orderOptionText: {
    fontSize: 16,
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
    marginTop: 10,
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#333',
    fontWeight: 'bold',
  },
  favoriteHeaderContainer: {
    marginLeft: 15,
  },
});

export default PropertyScreen;
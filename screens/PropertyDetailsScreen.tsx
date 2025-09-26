// screens/PropertyDetailsScreen.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, ActivityIndicator, Modal, FlatList, Pressable, Linking, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import UserHeaderBar from '../components/UserHeaderBar';

const PropertyDetailsScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const [property, setProperty] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);

  const propertyId = route.params?.property?.id;

  // Property types that have bedrooms and bathrooms
  const propertyTypesWithRooms = ['apartment', 'house', 'rooms', 'villa'];

  const getImageUrl = (imageUrl: string) => {
    if (!imageUrl) return '';
    const filename = imageUrl.split('/').pop();
    return `http://192.168.8.126:8080/api/properties/images/${filename}`;
  };

  const openImage = (imgUrl: string) => {
    setSelectedImage(imgUrl);
    setModalVisible(true);
  };

  const closeImage = () => {
    setModalVisible(false);
    setSelectedImage(null);
  };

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
      console.error('Error loading current user:', error);
      setCurrentUserId(1); // For testing
    }
  };

  const checkFavoriteStatus = async () => {
    if (!currentUserId || !propertyId) return;

    try {
      const response = await fetch(`http://192.168.8.126:8080/api/favorites/check/${currentUserId}/${propertyId}`);
      if (response.ok) {
        const data = await response.json();
        setIsFavorite(data.isFavorited);
      }
    } catch (error) {
      console.error('Error checking favorite status:', error);
    }
  };

  const toggleFavorite = async () => {
    if (!currentUserId || !propertyId) return;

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
        setIsFavorite(data.isFavorited);
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const fetchPropertyDetails = async () => {
    if (!propertyId) {
      setError('Property ID not found');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`http://192.168.8.126:8080/api/properties/${propertyId}`);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Fetched property details:', data);
        setProperty(data);
      } else {
        const errorText = await response.text();
        console.error('Failed to fetch property details:', errorText);
        setError('Failed to load property details');
      }
    } catch (error) {
      console.error('Error fetching property details:', error);
      setError('Network error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPropertyDetails();
  }, [propertyId]);

  // Load current user and check favorite status
  useEffect(() => {
    loadCurrentUser();
  }, []);

  useEffect(() => {
    if (currentUserId && propertyId) {
      checkFavoriteStatus();
    }
  }, [currentUserId, propertyId]);

  // Check if property type requires bedrooms and bathrooms
  const requiresRooms = property && propertyTypesWithRooms.includes(property.propertyType?.toLowerCase());

  // Contact functions
  const handleMessage = () => {
    if (property?.owner) {
      console.log('Property owner data:', property.owner);
      console.log('Owner profile image URL:', property.owner.profileImageUrl);
      
      navigation.navigate('Message2', { 
        user: {
          id: property.owner.id,
          name: property.owner.name,
          profile_image_url: property.owner.profileImageUrl, // Use correct property name
        }
      });
    }
  };

  const handleAudioCall = () => {
    if (property?.owner?.phone) {
      let phoneNumber = property.owner.phone.replace(/\s+/g, '');
      
      // Add Sri Lanka country code if not present
      if (!phoneNumber.startsWith('+94') && !phoneNumber.startsWith('94')) {
        if (phoneNumber.startsWith('0')) {
          phoneNumber = '+94' + phoneNumber.substring(1);
        } else {
          phoneNumber = '+94' + phoneNumber;
        }
      } else if (phoneNumber.startsWith('94') && !phoneNumber.startsWith('+94')) {
        phoneNumber = '+' + phoneNumber;
      }
      
      const phoneUrl = `tel:${phoneNumber}`;
      
      Linking.canOpenURL(phoneUrl)
        .then((supported) => {
          if (supported) {
            return Linking.openURL(phoneUrl);
          } else {
            Alert.alert('Error', 'Could not open phone dialer');
          }
        })
        .catch((err) => {
          Alert.alert('Error', 'Could not make phone call');
        });
    } else {
      Alert.alert('No phone number', 'Owner phone number not available');
    }
  };

  const handleVideoCall = () => {
    if (property?.owner?.phone) {
      let phoneNumber = property.owner.phone.replace(/\s+/g, '');
      
      // Add Sri Lanka country code if not present
      if (!phoneNumber.startsWith('+94') && !phoneNumber.startsWith('94')) {
        if (phoneNumber.startsWith('0')) {
          phoneNumber = '+94' + phoneNumber.substring(1);
        } else {
          phoneNumber = '+94' + phoneNumber;
        }
      } else if (phoneNumber.startsWith('94') && !phoneNumber.startsWith('+94')) {
        phoneNumber = '+' + phoneNumber;
      }
      
      const whatsappVideoUrl = `whatsapp://send?phone=${phoneNumber}&text=Hi, I'm interested in your property. Can we have a video call?`;
      
      Linking.canOpenURL(whatsappVideoUrl)
        .then((supported) => {
          if (supported) {
            return Linking.openURL(whatsappVideoUrl);
          } else {
            Alert.alert('WhatsApp not installed', 'Please install WhatsApp for video calls.');
          }
        })
        .catch((err) => {
          Alert.alert('Error', 'Could not open WhatsApp');
        });
    } else {
      Alert.alert('No phone number', 'Owner phone number not available');
    }
  };

  const handleSeeDirection = () => {
    if (property?.latitude && property?.longitude) {
      const lat = property.latitude;
      const lng = property.longitude;
      const propertyName = property.name || 'Property Location';
      
      // Google Maps URL for directions
      const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&destination_place_id=${propertyName}`;
      
      Linking.canOpenURL(googleMapsUrl)
        .then((supported) => {
          if (supported) {
            return Linking.openURL(googleMapsUrl);
          } else {
            // Fallback to web browser
            const webUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
            return Linking.openURL(webUrl);
          }
        })
        .catch((err) => {
          Alert.alert('Error', 'Could not open Google Maps');
        });
    } else {
      Alert.alert('Location not available', 'Property location coordinates are not available');
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Loading property details...</Text>
      </View>
    );
  }

  if (error || !property) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error || 'Property not found'}</Text>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <>
      <UserHeaderBar navigation={navigation} />
      <ScrollView style={styles.container}>
        <Pressable onPress={() => property.imageUrl && openImage(property.imageUrl)}>
          <Image
            source={property.imageUrl ? { uri: getImageUrl(property.imageUrl) } : require('../assets/img/house1.jpg')}
            style={styles.image}
            defaultSource={require('../assets/img/house1.jpg')}
          />
        </Pressable>
        
        <View style={styles.contentContainer}>
          <View style={styles.titleRow}>
            <View style={styles.titleContainer}>
              <Text style={styles.title}>{property.name ? String(property.name) : 'Property Name'}</Text>
              <Text style={styles.price}>Rs.{property.price ? String(property.price) : '0'}.00</Text>
            </View>
            <TouchableOpacity 
              style={styles.favoriteButton} 
              onPress={toggleFavorite}
            >
              <Ionicons 
                name={isFavorite ? 'heart' : 'heart-outline'} 
                size={28} 
                color={isFavorite ? '#ff4444' : '#333'} 
              />
            </TouchableOpacity>
          </View>

          {/* Property Images Gallery */}
          <View style={styles.imagesSection}>
            <Text style={styles.sectionTitle}>Property Images</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.imagesContainer}>
              {/* Display all property images */}
              {property.images && property.images.length > 0 ? (
                property.images.map((image: any, index: number) => (
                  <Pressable key={image.id || index} onPress={() => openImage(image.imageUrl)} style={styles.imageItem}>
                    <Image
                      source={{ uri: getImageUrl(image.imageUrl) }}
                      style={styles.galleryImage}
                      defaultSource={require('../assets/img/house1.jpg')}
                    />
                  </Pressable>
                ))
              ) : (
                /* Fallback to main image if no images array */
                property.imageUrl ? (
                  <Pressable onPress={() => openImage(property.imageUrl)} style={styles.imageItem}>
                    <Image
                      source={{ uri: getImageUrl(property.imageUrl) }}
                      style={styles.galleryImage}
                      defaultSource={require('../assets/img/house1.jpg')}
                    />
                  </Pressable>
                ) : (
                  /* No images available */
                  <View style={styles.noImageContainer}>
                    <Text style={styles.noImageText}>No images available</Text>
                  </View>
                )
              )}
            </ScrollView>
          </View>

          <View style={styles.detailsSection}>
            <Text style={styles.sectionTitle}>Property Details</Text>
            
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Location:</Text>
              <Text style={styles.detailValue}>{property.location ? String(property.location) : 'Location not specified'}</Text>
            </View>
            
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Type:</Text>
              <Text style={styles.detailValue}>{property.propertyType ? String(property.propertyType) : 'Type not specified'}</Text>
            </View>
            
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Area:</Text>
              <Text style={styles.detailValue}>{property.area ? String(property.area) : 'Area not specified'}</Text>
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

            {/* Location Coordinates */}
            {property.latitude && property.longitude && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Coordinates:</Text>
                <Text style={styles.detailValue}>
                  {property.latitude.toFixed(6)}, {property.longitude.toFixed(6)}
                </Text>
              </View>
            )}
          </View>

          {/* See Direction Button */}
          {property.latitude && property.longitude && (
            <View style={styles.directionSection}>
              <TouchableOpacity style={styles.directionButton} onPress={handleSeeDirection}>
                <Ionicons name="location" size={24} color="#fff" />
                <Text style={styles.directionButtonText}>See Direction on Google Maps</Text>
                <Ionicons name="arrow-forward" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          )}

          {/* Owner Information Section */}
          {property.owner && (
            <View style={styles.ownerSection}>
              <Text style={styles.sectionTitle}>Owner Information</Text>
              
              <View style={styles.ownerCard}>
                <View style={styles.ownerInfo}>
                  <Text style={styles.ownerName}>{property.owner.name ? String(property.owner.name) : 'Owner Name'}</Text>
                  {property.owner.phone && (
                    <View style={styles.contactRow}>
                      <Text style={styles.contactLabel}>Phone:</Text>
                      <Text style={styles.contactValue}>{String(property.owner.phone)}</Text>
                    </View>
                  )}
                  {property.owner.email && (
                    <View style={styles.contactRow}>
                      <Text style={styles.contactLabel}>Email:</Text>
                      <Text style={styles.contactValue}>{String(property.owner.email)}</Text>
                    </View>
                  )}
                </View>
                
                {/* Contact Buttons */}
                <View style={styles.contactButtonsContainer}>
                  <TouchableOpacity style={styles.contactButton} onPress={handleMessage}>
                    <Ionicons name="chatbubble-outline" size={20} color="#fff" />
                    <Text style={styles.contactButtonText}>Message</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity style={[styles.contactButton, styles.audioCallButton]} onPress={handleAudioCall}>
                    <Ionicons name="call-outline" size={20} color="#fff" />
                    <Text style={styles.contactButtonText}>Call</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity style={[styles.contactButton, styles.videoCallButton]} onPress={handleVideoCall}>
                    <Ionicons name="logo-whatsapp" size={20} color="#fff" />
                    <Text style={styles.contactButtonText}>WhatsApp</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
          
          {property.description && (
            <View style={styles.descriptionSection}>
              <Text style={styles.sectionTitle}>Description</Text>
              <Text style={styles.description}>{String(property.description)}</Text>
            </View>
          )}
        </View>

        {/* Fullscreen Modal */}
        <Modal visible={modalVisible} transparent={true}>
          <Pressable style={styles.modalOverlay} onPress={closeImage}>
            {selectedImage && (
              <Image
                source={{ uri: getImageUrl(selectedImage) }}
                style={styles.fullscreenImage}
                resizeMode="contain"
              />
            )}
          </Pressable>
        </Modal>
      </ScrollView>
    </>
  );
};

export default PropertyDetailsScreen;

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
    fontSize: 18,
    color: '#666',
    marginBottom: 20,
  },
  backButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 5,
  },
  backButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  image: {
    width: '100%',
    height: 250,
    resizeMode: 'cover',
  },
  contentContainer: {
    padding: 20,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  price: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2196F3',
  },
  favoriteButton: {
    padding: 5,
  },
  imagesSection: {
    marginBottom: 20,
  },
  imagesContainer: {
    // Add any specific styles for the ScrollView if needed
  },
  imageItem: {
    width: 120,
    height: 120,
    marginRight: 10,
    borderRadius: 8,
    overflow: 'hidden',
  },
  galleryImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  noImageContainer: {
    width: 120,
    height: 120,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  noImageText: {
    color: '#888',
    fontSize: 14,
  },
  detailsSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 10,
    alignItems: 'center',
  },
  detailLabel: {
    fontWeight: '600',
    color: '#666',
    width: 100,
    fontSize: 16,
  },
  detailValue: {
    flex: 1,
    color: '#333',
    fontSize: 16,
  },
  ownerSection: {
    marginBottom: 20,
  },
  ownerCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
    padding: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  ownerInfo: {
    gap: 8,
  },
  ownerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  contactLabel: {
    fontWeight: '600',
    color: '#666',
    width: 60,
    fontSize: 14,
  },
  contactValue: {
    flex: 1,
    color: '#333',
    fontSize: 14,
  },
  descriptionSection: {
    marginBottom: 20,
  },
  description: {
    fontSize: 16,
    color: '#555',
    lineHeight: 24,
  },
  contactButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    flex: 1,
    minWidth: 100,
    maxWidth: '30%',
  },
  contactButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
    marginLeft: 5,
  },
  audioCallButton: {
    backgroundColor: '#4CAF50',
    marginRight: 10,
  },
  videoCallButton: {
    backgroundColor: '#FF9800',
  },

  contactButtonsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 15,
    gap: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullscreenImage: {
    width: '90%',
    height: '70%',
  },
  directionSection: {
    marginBottom: 20,
  },
  directionButton: {
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  directionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },
});

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  Animated,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const MessageScreen1 = ({ navigation }: any) => {
  const [searchText, setSearchText] = useState('');
  const [conversations, setConversations] = useState<any[]>([]);
  const [filteredConversations, setFilteredConversations] = useState<any[]>([]);
  const [animations, setAnimations] = useState<Animated.Value[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);

  // Load current user and conversations
  useEffect(() => {
    loadCurrentUser();
  }, []);

  useEffect(() => {
    if (currentUserId) {
      loadConversations();
    }
  }, [currentUserId]);

  // Refresh conversations when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      if (currentUserId) {
        loadConversations();
      }
    }, [currentUserId])
  );

  useEffect(() => {
    setFilteredConversations(
      conversations.filter((item) =>
        item.otherUserName.toLowerCase().includes(searchText.toLowerCase())
      )
    );
  }, [searchText, conversations]);

  useEffect(() => {
    const anims = filteredConversations.map(() => new Animated.Value(0));
    setAnimations(anims);

    anims.forEach((anim, index) => {
      Animated.timing(anim, {
        toValue: 1,
        duration: 300,
        delay: index * 100,
        useNativeDriver: true,
      }).start();
    });
  }, [filteredConversations]);

  const loadCurrentUser = async () => {
    try {
      const userInfoString = await AsyncStorage.getItem('userInfo');
      if (userInfoString) {
        const userInfo = JSON.parse(userInfoString);
        setCurrentUserId(userInfo.id);
      }
    } catch (error) {
      console.error('Error loading current user:', error);
    }
  };

  const loadConversations = async () => {
    if (!currentUserId) return;

    try {
      setLoading(true);
      const response = await fetch(`http://192.168.8.126:8080/api/messages/recent/${currentUserId}`);
      
      if (response.ok) {
        const messages = await response.json();
        console.log('Fetched messages:', messages);
        
        // Group messages by conversation partner
        const conversationMap = new Map();
        
        messages.forEach((message: any) => {
          const otherUserId = message.senderId === currentUserId ? message.receiverId : message.senderId;
          const otherUserName = message.senderId === currentUserId ? message.receiverName : message.senderName;
          const otherUserProfileImageUrl = message.senderId === currentUserId ? message.receiverProfileImageUrl : message.senderProfileImageUrl;
          
          if (!conversationMap.has(otherUserId)) {
            conversationMap.set(otherUserId, {
              id: otherUserId,
              otherUserId: otherUserId,
              otherUserName: otherUserName,
              otherUserProfileImageUrl: otherUserProfileImageUrl,
              lastMessage: message.text,
              lastMessageTime: message.createdAt,
              unreadCount: 0, // You can implement unread count logic later
            });
          } else {
            const conversation = conversationMap.get(otherUserId);
            if (new Date(message.createdAt) > new Date(conversation.lastMessageTime)) {
              conversation.lastMessage = message.text;
              conversation.lastMessageTime = message.createdAt;
              // Update profile image URL if not already set
              if (!conversation.otherUserProfileImageUrl) {
                conversation.otherUserProfileImageUrl = otherUserProfileImageUrl;
              }
            }
          }
        });
        
        const conversationsList = Array.from(conversationMap.values())
          .sort((a: any, b: any) => new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime());
        
        console.log('Processed conversations:', conversationsList);
        setConversations(conversationsList);
      } else {
        console.error('Failed to load conversations. Status:', response.status);
        setConversations([]);
      }
    } catch (error) {
      console.error('Error loading conversations:', error);
      setConversations([]);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 48) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString();
    }
  };

  // Helper to construct the profile image URL from the filename
  const getProfileImageUrl = (imageUrl: string) => {
    if (!imageUrl) return null;
    const filename = imageUrl.split('/').pop();
    return `http://192.168.8.126:8080/api/users/images/${filename}`;
  };

  const renderItem = ({ item, index }: any) => {
    const profileImageSource = item.otherUserProfileImageUrl 
      ? { uri: getProfileImageUrl(item.otherUserProfileImageUrl) }
      : require('../assets/img/default-profile.png');

    return (
      <Animated.View style={{ 
        opacity: animations[index], 
        transform: [{ 
          translateY: animations[index].interpolate({ 
            inputRange: [0, 1], 
            outputRange: [10, 0] 
          }) 
        }] 
      }}>
        <TouchableOpacity
          style={styles.messageItem}
          onPress={() => navigation.navigate('Message2', { 
            user: {
              id: item.otherUserId,
              name: item.otherUserName,
              profileImageUrl: item.otherUserProfileImageUrl
            }
          })}
        >
          <Image 
            source={profileImageSource} 
            style={styles.profilePic}
            defaultSource={require('../assets/img/default-profile.png')}
          />
          <View style={styles.messageInfo}>
            <Text style={styles.name}>{item.otherUserName}</Text>
            <Text style={styles.messageText} numberOfLines={1}>
              {item.lastMessage}
            </Text>
          </View>
          <View style={styles.timeContainer}>
            <Text style={styles.time}>{formatTime(item.lastMessageTime)}</Text>
            {item.unreadCount > 0 && (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadText}>{item.unreadCount}</Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Loading conversations...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Messages</Text>
      <TextInput
        style={styles.searchBar}
        placeholder="Search conversations..."
        value={searchText}
        onChangeText={setSearchText}
      />
      <FlatList
        data={filteredConversations}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.messageList}
                 ListEmptyComponent={
           <View style={styles.emptyContainer}>
             <Text style={styles.emptyText}>No conversations yet</Text>
             <Text style={styles.emptySubText}>Browse properties and contact owners to start messaging!</Text>
           </View>
         }
      />
    </View>
  );
};

export default MessageScreen1;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f8ff',
    paddingHorizontal: 15,
    paddingTop: 50,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f8ff',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  header: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  searchBar: {
    height: 45,
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 15,
    marginBottom: 15,
    borderColor: '#ccc',
    borderWidth: 1,
  },
  messageList: {
    paddingBottom: 20,
  },
  messageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
    elevation: 1,
  },
  profilePic: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  messageInfo: {
    flex: 1,
  },
  name: {
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 2,
  },
  messageText: {
    color: '#555',
    fontSize: 14,
  },
  timeContainer: {
    alignItems: 'flex-end',
  },
  time: {
    fontSize: 12,
    color: '#888',
    marginBottom: 4,
  },
  unreadBadge: {
    backgroundColor: '#2196F3',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  unreadText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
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

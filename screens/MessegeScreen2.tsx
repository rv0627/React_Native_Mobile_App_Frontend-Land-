import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Image,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Ionicons, FontAwesome } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const MessageScreen2 = ({ route, navigation }: any) => {
  const { user } = route.params;
  console.log('Message2 received user data:', user);
  console.log('User profile image URL:', user.profile_image_url);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);

  // Helper to construct the profile image URL from the filename
  const getProfileImageUrl = (imageUrl: string) => {
    if (!imageUrl) return null;
    const filename = imageUrl.split('/').pop();
    const fullUrl = `http://192.168.8.126:8080/api/users/images/${filename}`;
    console.log('Constructed profile image URL:', fullUrl);
    return fullUrl;
  };

  // Load current user ID on component mount
  useEffect(() => {
    loadCurrentUser();
  }, []);

  // Load messages when current user is loaded
  useEffect(() => {
    if (currentUserId) {
      loadMessages();
    }
  }, [currentUserId]);

  // Refresh messages when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      if (currentUserId) {
        loadMessages();
      }
    }, [currentUserId])
  );

  const loadCurrentUser = async () => {
    try {
      const userInfoString = await AsyncStorage.getItem('userInfo');
      console.log('User info from storage:', userInfoString);
      
      if (userInfoString) {
        const userInfo = JSON.parse(userInfoString);
        console.log('Parsed user info:', userInfo);
        setCurrentUserId(userInfo.id);
        console.log('Set current user ID to:', userInfo.id);
      } else {
        console.log('No user info found in storage');
        // For testing purposes, set a default user ID
        setCurrentUserId(1);
        console.log('Set default user ID to: 1');
      }
    } catch (error) {
      console.error('Error loading current user:', error);
      // For testing purposes, set a default user ID
      setCurrentUserId(1);
      console.log('Set default user ID to: 1 due to error');
    }
  };

  const loadMessages = async () => {
    if (!currentUserId || !user.id) return;

    try {
      setLoading(true);
      console.log('Loading messages between users:', currentUserId, 'and', user.id);
      
      const response = await fetch(`http://192.168.8.126:8080/api/messages/conversation/${currentUserId}/${user.id}`);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Fetched messages:', data);
        console.log('Number of messages:', data.length);
        setMessages(data);
      } else {
        const errorText = await response.text();
        console.error('Failed to load messages. Status:', response.status, 'Error:', errorText);
      }
    } catch (error) {
      console.error('Error loading messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async () => {
    if (newMessage.trim() === '' || !currentUserId || !user.id) return;

    try {
      setSending(true);
      
      const response = await fetch('http://192.168.8.126:8080/api/messages/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          senderId: currentUserId,
          receiverId: user.id,
          text: newMessage.trim(),
        }),
      });

      if (response.ok) {
        const sentMessage = await response.json();
        setMessages(prev => [...prev, sentMessage]);
        setNewMessage('');
      } else {
        console.error('Failed to send message');
      }
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setSending(false);
    }
  };

  const handleAudioCall = () => {
    navigation.navigate('AudioCall', { user });
  };

  const handleVideoCall = () => {
    navigation.navigate('VideoCall', { user });
  };

  const renderMessage = ({ item }: any) => {
    const isMyMessage = item.senderId === currentUserId;
    
    return (
      <View
        style={[
          styles.messageBubble,
          isMyMessage ? styles.myMessage : styles.theirMessage,
        ]}
      >
        <Text style={[
          styles.messageText,
          isMyMessage ? styles.myMessageText : styles.theirMessageText
        ]}>
          {item.text}
        </Text>
        <Text style={styles.messageTime}>
          {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Loading messages...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      {/* Top Bar */}
      <View style={styles.topBar}>
        <View style={styles.profileSection}>
          <Image 
            source={user.profile_image_url ? { uri: getProfileImageUrl(user.profile_image_url) } : require('../assets/img/default-profile.png')} 
            style={styles.profilePic}
            defaultSource={require('../assets/img/default-profile.png')}
            onError={(error) => console.log('Image loading error:', error.nativeEvent)}
            onLoad={() => console.log('Image loaded successfully')}
          />
          <Text style={styles.name}>{user.name}</Text>
        </View>
        <View style={styles.iconGroup}>
          <TouchableOpacity style={styles.iconBtn} onPress={handleAudioCall}>
            <Ionicons name="call" size={22} color="#001F3F" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={handleVideoCall}>
            <Ionicons name="videocam" size={22} color="#001F3F" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Messages */}
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderMessage}
        contentContainerStyle={styles.messageList}
        inverted={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No messages yet</Text>
            <Text style={styles.emptySubText}>Start the conversation by sending a message!</Text>
          </View>
        }
        refreshing={loading}
        onRefresh={loadMessages}
      />

      {/* Bottom Input */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          placeholder="Write text message"
          value={newMessage}
          onChangeText={setNewMessage}
          multiline
          maxLength={500}
        />
        <TouchableOpacity 
          onPress={handleSend} 
          style={[styles.sendButton, sending && styles.sendButtonDisabled]}
          disabled={sending}
        >
          {sending ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Ionicons name="arrow-forward" size={24} color="#fff" />
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

export default MessageScreen2;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f4f7',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f4f7',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#fff',
    justifyContent: 'space-between',
    elevation: 2,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profilePic: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
  },
  name: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  iconGroup: {
    flexDirection: 'row',
  },
  iconBtn: {
    marginLeft: 12,
  },
  messageList: {
    paddingHorizontal: 10,
    paddingVertical: 10,
    flexGrow: 1,
  },
  messageBubble: {
    maxWidth: '75%',
    padding: 12,
    borderRadius: 18,
    marginVertical: 4,
  },
  myMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#2196F3',
    borderBottomRightRadius: 4,
  },
  theirMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#e0e0e0',
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
  },
  myMessageText: {
    color: '#fff',
  },
  theirMessageText: {
    color: '#333',
  },
  messageTime: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: '#fff',
    alignItems: 'flex-end',
  },
  textInput: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    fontSize: 16,
    marginRight: 10,
    maxHeight: 100,
  },
  sendButton: {
    backgroundColor: '#2196F3',
    borderRadius: 25,
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#ccc',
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

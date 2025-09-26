import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MessageStackParamList } from './types';
import MessageScreen1 from '../screens/MessageScreen1';
import MessageScreen2 from '../screens/MessageScreen2';
import AudioCallScreen from '../screens/AudioCallScreen';
import VideoCallScreen from '../screens/VideoCallScreen';

const Stack = createNativeStackNavigator<MessageStackParamList>();

const MessageNavigator = () => {
  return (
    <Stack.Navigator initialRouteName="Message1">
      <Stack.Screen name="Message1" component={MessageScreen1} options={{ title: 'Messages' }} />
      <Stack.Screen name="Message2" component={MessageScreen2} options={{ title: 'Chat' }} />
      <Stack.Screen name="AudioCall" component={AudioCallScreen} options={{ title: 'Call' }} />
      <Stack.Screen name="VideoCall" component={VideoCallScreen} options={{ title: 'Video Call' }} />
    </Stack.Navigator>
  );
};

export default MessageNavigator;
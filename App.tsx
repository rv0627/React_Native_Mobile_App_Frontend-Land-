// App.tsx
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SplashScreen from './screens/SlpashScreen';
import HomeScreen from './screens/HomeScreen';
import LogScreen from './screens/LogScreen';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import ChangePasswordScreen from './screens/ChangePasswordscreen';
import PropertyScreen from './screens/PropertyScreen';
import AllPropertyScreen from './screens/AllPropertyScreen';
import PropertyDetailsScreen from './screens/PropertyDetailsScreen';
import MapScreen from './screens/MapScreen';
import MessageScreen1 from './screens/MessegeScreen1';
import MessageScreen2 from './screens/MessegeScreen2';
import AudioCallScreen from './screens/AudioCallScreen';
import VideoCallScreen from './screens/VideoCallScreen';
import ProfileScreen from './screens/ProfileScreen';
import NotificationScreen from './screens/NotificationScreen';
import CommentScreen from './screens/CommentScreen';
import SettingScreen from './screens/SettingScreen';
import PrivacyPolicyScreen from './screens/PrivacyPolicyScreen';
import LogoutScreen from './screens/LogoutScreen';
import AddProperty from './screens/AddProperty';
import FavoriteListScreen from './screens/FavoriteListScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Splash">
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Log" component={LogScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
        <Stack.Screen name="Property" component={PropertyScreen} />
        <Stack.Screen name="AllProperty" component={AllPropertyScreen} />
        <Stack.Screen name="PropertyDetails" component={PropertyDetailsScreen} />
        <Stack.Screen name="Map" component={MapScreen} />
        <Stack.Screen name="Message1" component={MessageScreen1} />
        <Stack.Screen name="Message2" component={MessageScreen2} />
        <Stack.Screen name="AudioCall" component={AudioCallScreen} />
        <Stack.Screen name="VideoCall" component={VideoCallScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="Notification" component={NotificationScreen} />
        <Stack.Screen name="Comment" component={CommentScreen} />
        <Stack.Screen name="Setting" component={SettingScreen} />
        <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
        <Stack.Screen name="Logout" component={LogoutScreen} />
        <Stack.Screen name="CommentScreen" component={CommentScreen} />
        <Stack.Screen name="AddProperty" component={AddProperty} />
        <Stack.Screen name="FavoriteList" component={FavoriteListScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

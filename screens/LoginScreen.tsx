import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  Modal,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { useAuthRequest as useFacebookAuthRequest, makeRedirectUri, ResponseType } from 'expo-auth-session';
import AsyncStorage from '@react-native-async-storage/async-storage';

const facebookDiscovery = {
  authorizationEndpoint: 'https://www.facebook.com/v17.0/dialog/oauth',
  tokenEndpoint: 'https://graph.facebook.com/v17.0/oauth/access_token',
};

//  Define the LoginScreen component
const LoginScreen = ({ navigation }: any) => {
  //  State for mobile and password inputs
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [forgotModalVisible, setForgotModalVisible] = useState(false);
  const [resetStep, setResetStep] = useState(1); // 1: request, 2: reset
  const [resetEmailOrPhone, setResetEmailOrPhone] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetLoading, setResetLoading] = useState(false);

  //  Handlers
  const handleLogin = async () => {
    // Validation
    if (!mobile.trim()) {
      Alert.alert('Validation Error', 'Mobile number is required.');
      return;
    }
    if (!password) {
      Alert.alert('Validation Error', 'Password is required.');
      return;
    }

    try {
      const response = await fetch('http://192.168.8.126:8080/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phone: mobile,
          password: password,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        // Save token and user info
        await AsyncStorage.setItem('userToken', data.token);
        await AsyncStorage.setItem('userInfo', JSON.stringify({
          id: data.id,
          name: data.name,
          email: data.email,
          phone: data.phone,
          profileImageUrl: data.profileImageUrl, // <-- Add this line
        }));
        //Alert.alert('Success', 'Login successful!');
        navigation.navigate('Property'); // or your next screen
      } else {
        const error = await response.text();
        Alert.alert('Login Failed', error);
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    }
  };

  // Google AuthSession setup (Expo recommended)
  WebBrowser.maybeCompleteAuthSession();

  const [googleRequest, googleResponse, googlePromptAsync] = Google.useAuthRequest({
    clientId: '382085434691-8cd39nm2snaic8adk9k7kueaggpj0vm7.apps.googleusercontent.com',
    // Optionally add iosClientId, androidClientId for native apps
    // iosClientId: 'YOUR_IOS_CLIENT_ID',
    // androidClientId: 'YOUR_ANDROID_CLIENT_ID',
    redirectUri: makeRedirectUri(),
    scopes: ['openid', 'profile', 'email'],
  });

  // Facebook Auth Request setup
  const FACEBOOK_APP_ID = '1451985415826489';
  const FACEBOOK_REDIRECT_URI = makeRedirectUri();
  const [fbRequest, fbResponse, fbPromptAsync] = useFacebookAuthRequest(
    {
      clientId: FACEBOOK_APP_ID,
      redirectUri: FACEBOOK_REDIRECT_URI,
      responseType: ResponseType.Token,
      scopes: ['public_profile', 'email'],
    },
    facebookDiscovery
  );

  useEffect(() => {
    if (googleResponse?.type === 'success' && googleResponse.authentication?.idToken) {
      (async () => {
        try {
          const res = await fetch('http://192.168.8.126:8080/api/auth/social-login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ provider: 'google', token: googleResponse.authentication?.idToken }),
          });
          if (res.ok) {
            const data = await res.json();
            await AsyncStorage.setItem('userToken', data.token);
            await AsyncStorage.setItem('userInfo', JSON.stringify({
              id: data.id,
              name: data.name,
              email: data.email,
              phone: data.phone,
              profileImageUrl: data.profileImageUrl, // <-- Add this line
            }));
            Alert.alert('Success', 'Google login successful!');
            navigation.navigate('Property');
          } else {
            const error = await res.text();
            Alert.alert('Login Failed', error);
          }
        } catch (error) {
          Alert.alert('Error', 'Google login failed');
        }
      })();
    } else if (googleResponse?.type === 'error') {
      Alert.alert('Error', 'Google login failed');
    }
  }, [googleResponse]);

  useEffect(() => {
    const handleFacebookAuthResponse = async () => {
      if (fbResponse?.type === 'success' && fbResponse.params.access_token) {
        try {
          const res = await fetch('http://192.168.8.126:8080/api/auth/social-login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ provider: 'facebook', token: fbResponse.params.access_token }),
          });
          if (res.ok) {
            const data = await res.json();
            await AsyncStorage.setItem('userToken', data.token);
            await AsyncStorage.setItem('userInfo', JSON.stringify({
              id: data.id,
              name: data.name,
              email: data.email,
              phone: data.phone,
              profileImageUrl: data.profileImageUrl, // <-- Add this line
            }));
            Alert.alert('Success', 'Facebook login successful!');
            navigation.navigate('Property');
          } else {
            const error = await res.text();
            Alert.alert('Login Failed', error);
          }
        } catch (error) {
          Alert.alert('Error', 'Facebook login failed');
        }
      } else if (fbResponse?.type === 'error') {
        Alert.alert('Error', 'Facebook login failed');
      }
    };
    handleFacebookAuthResponse();
  }, [fbResponse]);

  const handleGoogleLogin = () => {
    googlePromptAsync();
  };

  const handleFacebookLogin = () => {
    fbPromptAsync();
  };

  const handleForgotPasswordRequest = async () => {
    if (!resetEmailOrPhone.trim()) {
      Alert.alert('Error', 'Please enter your email or phone.');
      return;
    }
    setResetLoading(true);
    try {
      const response = await fetch('http://192.168.8.126:8080/api/users/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `emailOrPhone=${encodeURIComponent(resetEmailOrPhone)}`,
      });
      if (response.ok) {
        const token = await response.text();
        setResetToken(token);
        setResetStep(2);
        Alert.alert('Reset Token', `Your reset token: ${token}`); // For demo
      } else {
        Alert.alert('Error', 'User not found.');
      }
    } catch (e) {
      Alert.alert('Error', 'Something went wrong.');
    } finally {
      setResetLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!resetToken.trim() || !resetNewPassword.trim()) {
      Alert.alert('Error', 'Please enter the token and new password.');
      return;
    }
    setResetLoading(true);
    try {
      const response = await fetch('http://192.168.8.126:8080/api/users/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `token=${encodeURIComponent(resetToken)}&newPassword=${encodeURIComponent(resetNewPassword)}`,
      });
      if (response.ok) {
        Alert.alert('Success', 'Password reset successful!');
        setForgotModalVisible(false);
        setResetStep(1);
        setResetEmailOrPhone('');
        setResetToken('');
        setResetNewPassword('');
      } else {
        Alert.alert('Error', 'Invalid or expired token.');
      }
    } catch (e) {
      Alert.alert('Error', 'Something went wrong.');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView 
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }} 
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>Login here</Text>
          <Text style={styles.subtitle}>Welcome back you've been missed</Text>

          <TextInput
            placeholder="Mobile number"
            style={styles.input}
            keyboardType="phone-pad"
            value={mobile}
            onChangeText={setMobile}
          />
          <TextInput
            placeholder="Password"
            style={styles.input}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <TouchableOpacity
            style={styles.forgotContainer}
            onPress={() => setForgotModalVisible(true)}
          >
            <Text style={styles.forgotText}>Forget your password?</Text>
          </TouchableOpacity>

          <Text style={styles.orText}>OR login with</Text>

          <View style={styles.socialRow}>
            <TouchableOpacity onPress={handleFacebookLogin}>
              <Image
                source={require('../assets/img/facebook.jpg')}
                style={styles.socialIcon}
              />
            </TouchableOpacity>

            <TouchableOpacity onPress={handleGoogleLogin}>
              <Image
                source={require('../assets/img/google.jpg')}
                style={styles.socialIcon}
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
            <Text style={styles.loginButtonText}>Login</Text>
          </TouchableOpacity>

          {/* Add vertical gap before the register link */}
          <View style={{ height: 24 }} />

          {/* Add Go to Register option as a modern text link */}
          <View style={{ alignItems: 'center', flexDirection: 'row', justifyContent: 'center' }}>
            <Text style={{ color: '#333', fontSize: 15 }}>
              Don't have an account?{' '}
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={{ color: '#007AFF', fontSize: 15, fontWeight: 'bold', textDecorationLine: 'underline' }}>
                Create Account
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Forgot Password Modal */}
      <Modal
        visible={forgotModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setForgotModalVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' }}>
          <View style={{ backgroundColor: '#fff', borderRadius: 12, padding: 24, width: '85%' }}>
            {resetStep === 1 ? (
              <>
                <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 16 }}>Forgot Password</Text>
                <TextInput
                  placeholder="Enter your email or phone"
                  style={styles.input}
                  value={resetEmailOrPhone}
                  onChangeText={setResetEmailOrPhone}
                  autoCapitalize="none"
                />
                <TouchableOpacity style={styles.loginButton} onPress={handleForgotPasswordRequest} disabled={resetLoading}>
                  {resetLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.loginButtonText}>Request Reset</Text>}
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setForgotModalVisible(false)} style={{ marginTop: 12, alignItems: 'center' }}>
                  <Text style={{ color: '#007AFF' }}>Cancel</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 16 }}>Reset Password</Text>
                <TextInput
                  placeholder="Enter reset token"
                  style={styles.input}
                  value={resetToken}
                  onChangeText={setResetToken}
                  autoCapitalize="none"
                />
                <TextInput
                  placeholder="Enter new password"
                  style={styles.input}
                  value={resetNewPassword}
                  onChangeText={setResetNewPassword}
                  secureTextEntry
                />
                <TouchableOpacity style={styles.loginButton} onPress={handleResetPassword} disabled={resetLoading}>
                  {resetLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.loginButtonText}>Reset Password</Text>}
                </TouchableOpacity>
                <TouchableOpacity onPress={() => { setResetStep(1); setResetToken(''); setResetNewPassword(''); }} style={{ marginTop: 12, alignItems: 'center' }}>
                  <Text style={{ color: '#007AFF' }}>Back</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default LoginScreen;


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f8fb',
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
  },
  input: {
    height: 50,
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: '#ccc',
    marginBottom: 15,
  },
  forgotContainer: {
    alignItems: 'flex-end',
    marginBottom: 25,
  },
  forgotText: {
    color: '#007AFF',
    fontSize: 14,
  },
  orText: {
    textAlign: 'center',
    marginBottom: 15,
    color: '#666',
  },
  socialRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 25,
  },
socialIcon: {
  width: 45,
  height: 45,
  marginHorizontal: 15,
},
loginButton: {
  backgroundColor: '#001F3F',
  paddingVertical: 15,
  borderRadius: 30,
  alignItems: 'center',
},
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const RegisterScreen = ({ navigation }: any) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleRegister = async () => {
    // Name validation
    if (!name.trim()) {
      Alert.alert('Validation Error', 'Name is required.');
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) {
      Alert.alert('Validation Error', 'Email is required.');
      return;
    }
    if (!emailRegex.test(email)) {
      Alert.alert('Validation Error', 'Please enter a valid email address.');
      return;
    }

    // Mobile validation
    const phoneRegex = /^[0-9]{10,15}$/;
    if (!mobile.trim()) {
      Alert.alert('Validation Error', 'Mobile number is required.');
      return;
    }
    if (!phoneRegex.test(mobile)) {
      Alert.alert('Validation Error', 'Please enter a valid mobile number (10-15 digits).');
      return;
    }

    // Password validation
    if (!password) {
      Alert.alert('Validation Error', 'Password is required.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Validation Error', 'Password must be at least 6 characters.');
      return;
    }

    // Confirm password validation
    if (password !== confirmPassword) {
      Alert.alert('Password Mismatch', 'Passwords do not match.');
      return;
    }

    // If all validations pass, proceed with registration
    try {
      const response = await fetch('http://192.168.8.126:8080/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: name,
          phone: mobile,
          email: email,
          password: password,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        Alert.alert('Success', 'Account created successfully!');
        navigation.navigate('Login');
      } else {
        const error = await response.text();
        Alert.alert('Registration Failed', error);
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    }
  };

  return (
    <ImageBackground
      source={require('../assets/img/download.jpg')} // your background image
      style={styles.background}
      resizeMode="cover"
    >
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <KeyboardAvoidingView
          style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
          <ScrollView contentContainerStyle={styles.overlay} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Register here</Text>
        <Text style={styles.subtitle}>
          Create an account so you can explore all the existing features
        </Text>

        <TextInput
          placeholder="Name"
          style={styles.input}
          value={name}
          onChangeText={setName}
        />
        <TextInput
          placeholder="Email"
          style={styles.input}
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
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
        <TextInput
          placeholder="Confirm Password"
          style={styles.input}
          secureTextEntry
          value={confirmPassword}
          onChangeText={setConfirmPassword}
        />

        <TouchableOpacity style={styles.registerButton} onPress={handleRegister}>
          <Text style={styles.registerButtonText}>Register</Text>
        </TouchableOpacity>

            {/* Add vertical gap before the login link */}
            <View style={{ height: 24 }} />

            {/* Add Go to Login option as a modern text link */}
            <View style={{ alignItems: 'center', flexDirection: 'row', justifyContent: 'center' }}>
              <Text style={{ color: '#eee', fontSize: 15 }}>
                Already have an account?{' '}
              </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text style={{ color: '#007AFF', fontSize: 15, fontWeight: 'bold', textDecorationLine: 'underline' }}>
                  Sign In
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
      </KeyboardAvoidingView>
      </SafeAreaView>
    </ImageBackground>
  );
};

export default RegisterScreen;

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  overlay: {
    flexGrow: 1,
    padding: 20,
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.4)', // dark overlay
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 15,
    color: '#eee',
    textAlign: 'center',
    marginBottom: 25,
  },
  input: {
    height: 50,
    backgroundColor: '#ffffffcc',
    borderRadius: 10,
    paddingHorizontal: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#ccc',
    color: '#000',
  },
  registerButton: {
    backgroundColor: '#001F3F',
    paddingVertical: 15,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 20,
  },
  registerButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

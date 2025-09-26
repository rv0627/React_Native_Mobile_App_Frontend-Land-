import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

const PrivacyPolicyScreen = () => {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>Privacy Policy</Text>

      <Text style={styles.content}>
        By using this app, you agree to follow the rules. You must give true
        information and use the app only to buy or sell land legally. {'\n\n'}
        You are responsible for what you post, like land details and prices. We
        only connect buyers and sellers, so we can’t promise listings are 100%
        correct or that deals will happen. {'\n\n'}
        If you break the rules, we can block your account. We may also change
        the rules, and if you keep using the app, it means you agree to the new
        rules.
      </Text>
    </ScrollView>
  );
};

export default PrivacyPolicyScreen;
 const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#F9F9F9',
    flexGrow: 1,
  },
  header: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#001F3F',
  },
  content: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
  },
});

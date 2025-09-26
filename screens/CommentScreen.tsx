// screens/CommentScreen.tsx
import React, { useState } from 'react';
import { View, Text, TextInput, FlatList, StyleSheet } from 'react-native';

const CommentScreen = () => {
  const [comments, setComments] = useState([
    { id: '1', name: 'Nimesha', text: 'Is this land still for sale?' },
    { id: '2', name: 'Warda', text: 'Yes, it is available now.' },
  ]);
  const [newComment, setNewComment] = useState('');

  const renderItem = ({ item }: any) => (
    <View style={styles.comment}>
      <Text style={styles.commentName}>{item.name}</Text>
      <Text style={styles.commentText}>{item.text}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Comments</Text>
      <FlatList data={comments} keyExtractor={(item) => item.id} renderItem={renderItem} />
      <TextInput
        style={styles.input}
        placeholder="Add a comment..."
        value={newComment}
        onChangeText={setNewComment}
      />
    </View>
  );
};

export default CommentScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7f9fb',
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  comment: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  commentName: {
    fontWeight: 'bold',
    marginBottom: 5,
  },
  commentText: {
    fontSize: 16,
  },
  input: {
    marginTop: 15,
    height: 45,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 25,
    paddingHorizontal: 15,
    backgroundColor: '#fff',
  },
});

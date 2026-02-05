import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, Button, ScrollView, View, ActivityIndicator, Alert } from 'react-native';
import { askCareerCoach } from '../../api';
import { Header } from '../../components/Header';

export default function CoachScreen() {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);

  const askCoach = async () => {
    if (!question.trim()) return;
    
    setLoading(true);
    setAnswer("");

    try {
      const data = await askCareerCoach(question);
      setAnswer(data.answer);
    } catch (error) {
      Alert.alert("Error", "Coach is offline. Check your backend.");
    }
    setLoading(false);
  };

  return (
    <View style={styles.screenContainer}>
      <Header />

      <ScrollView contentContainerStyle={styles.scroll}>
        <TextInput 
          style={styles.input} 
          placeholder="E.g., How do I negotiate a higher salary?" 
          placeholderTextColor="#888"
          multiline
          numberOfLines={3}
          value={question}
          onChangeText={setQuestion}
        />

        <Button title={loading ? "Thinking..." : "Ask Coach"} onPress={askCoach} color="#6200EE" />

        {loading && <ActivityIndicator size="large" color="#6200EE" style={{marginTop: 20}} />}

        {answer ? (
          <View style={styles.bubble}>
            <Text style={styles.bubbleText}>{answer}</Text>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screenContainer: { flex: 1, backgroundColor: '#FAFAFA' },
  scroll: { padding: 20 },
  input: { backgroundColor: 'white', padding: 15, borderRadius: 10, marginBottom: 20, borderWidth: 1, borderColor: '#ddd', height: 80, textAlignVertical: 'top' },
  bubble: { marginTop: 20, padding: 20, backgroundColor: '#E0E0FF', borderRadius: 15, borderBottomLeftRadius: 0 },
  bubbleText: { fontSize: 16, lineHeight: 24, color: '#333' },
});
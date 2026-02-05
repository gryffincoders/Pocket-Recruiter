import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, Button, ScrollView, ActivityIndicator, View, Alert } from 'react-native';
import { getInterviewQuestions } from '../../api'; 
import { Header } from '../../components/Header';

export default function InterviewScreen() {
  const [jobUrl, setJobUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState('');

  const handleGenerate = async () => {
    if (!jobUrl) {
      Alert.alert("Missing Info", "Please paste a Job URL.");
      return;
    }

    setLoading(true);
    setQuestions("");

    try {
      const data = await getInterviewQuestions(jobUrl);
      const result = typeof data.questions === 'string' 
        ? data.questions 
        : JSON.stringify(data.questions, null, 2);

      setQuestions(result);

    } catch (error) {
      Alert.alert("Error", "Could not fetch interview questions.");
    }
    setLoading(false);
  };

  return (
    <View style={styles.screenContainer}>
      <Header />
      
      <ScrollView contentContainerStyle={styles.scroll}>
        <TextInput 
          style={styles.input} 
          placeholder="https://linkedin.com/jobs/..." 
          placeholderTextColor="#888"
          value={jobUrl}
          onChangeText={setJobUrl}
          autoCapitalize="none"
        />

        <Button title={loading ? "Generating..." : "Get Questions"} onPress={handleGenerate} />

        {loading && <ActivityIndicator size="large" color="#007AFF" style={{marginTop: 20}} />}

        {questions ? (
          <View style={styles.card}>
            <Text style={styles.cardText}>{questions}</Text>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screenContainer: { flex: 1, backgroundColor: '#F0F4F8' },
  scroll: { padding: 20 },
  input: { backgroundColor: 'white', padding: 15, borderRadius: 10, marginBottom: 20, borderWidth: 1, borderColor: '#ddd' },
  card: { marginTop: 20, padding: 20, backgroundColor: 'white', borderRadius: 10, elevation: 3 },
  cardText: { fontSize: 16, lineHeight: 24, color: '#333' },
});
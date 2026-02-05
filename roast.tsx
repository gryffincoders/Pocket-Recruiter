import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, Button, ScrollView, ActivityIndicator, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { roastResume } from '../../api';
import { Header } from '../../components/Header';

export default function RoastScreen() {
  const [jobUrl, setJobUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [roastData, setRoastData] = useState<any>(null);
  const [resumeText, setResumeText] = useState('');

  useEffect(() => {
    const loadResume = async () => {
      const savedResume = await AsyncStorage.getItem('resume_text');
      if (savedResume) {
        setResumeText(savedResume);
      }
    };
    loadResume();
  }, []);

  const handleRoast = async () => {
    if (!resumeText) {
      Alert.alert("No Resume", "Go to Home tab and generate an application first!");
      return;
    }
    if (!jobUrl) {
      Alert.alert("Missing Info", "Please paste a Job URL.");
      return;
    }

    setLoading(true);
    setRoastData(null);

    try {
      const data = await roastResume(resumeText, jobUrl);
      setRoastData(data);
    } catch (error) {
      Alert.alert("Error", "Could not connect to the AI Roaster.");
    }
    setLoading(false);
  };

  return (
    <View style={styles.screenContainer}>
      <Header />

      <ScrollView contentContainerStyle={styles.scroll}>
        {!resumeText && <Text style={styles.warning}>⚠️ No Resume Found (Go to Home first)</Text>}

        <Text style={styles.label}>Paste Job URL to Compare:</Text>
        <TextInput 
          style={styles.input} 
          placeholder="https://linkedin.com/jobs/..." 
          placeholderTextColor="#999"
          value={jobUrl}
          onChangeText={setJobUrl}
          autoCapitalize="none"
        />

        <Button title={loading ? "Roasting..." : "Roast My Resume"} onPress={handleRoast} color="#FF4500" />
        
        {loading && <ActivityIndicator size="large" color="#FF4500" style={{marginTop: 20}} />}

        {roastData && (
          <View style={styles.resultBox}>
            <Text style={styles.score}>Match Score: {roastData.score}%</Text>
            
            <Text style={styles.sectionHeader}>❌ Red Flags:</Text>
            {roastData.red_flags?.map((flag: string, i: number) => (
              <Text key={i} style={styles.bullet}>• {flag}</Text>
            ))}
            
            <Text style={styles.sectionHeader}>✅ Missing Keywords:</Text>
            {roastData.missing_keywords?.map((kw: string, i: number) => (
              <Text key={i} style={styles.bullet}>• {kw}</Text>
            ))}
            
            <Text style={styles.sectionHeader}>💡 Advice:</Text>
            <Text style={styles.bodyText}>{roastData.advice}</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screenContainer: { flex: 1, backgroundColor: '#121212' },
  scroll: { padding: 20 },
  label: { color: 'white', marginBottom: 10, fontSize: 16 },
  warning: { color: 'yellow', marginBottom: 15, textAlign: 'center', fontWeight: 'bold' },
  input: { backgroundColor: '#333', color: 'white', padding: 15, borderRadius: 10, marginBottom: 20 },
  resultBox: { marginTop: 30, padding: 20, backgroundColor: '#1E1E1E', borderRadius: 15 },
  score: { fontSize: 28, fontWeight: 'bold', color: '#4CAF50', textAlign: 'center', marginBottom: 20 },
  sectionHeader: { fontSize: 18, fontWeight: 'bold', color: '#FFD700', marginTop: 15, marginBottom: 5 },
  bullet: { color: '#ddd', fontSize: 16, marginLeft: 10, marginBottom: 2 },
  bodyText: { color: 'white', fontSize: 16, marginTop: 5, lineHeight: 22 },
});
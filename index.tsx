import { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ActivityIndicator, ScrollView, Alert } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { DocumentPickerAsset } from 'expo-document-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { generateApplication } from '../../api'; 
import { Header } from '../../components/Header'; 

export default function HomeScreen() {
  const [jobUrl, setJobUrl] = useState('');
  const [resume, setResume] = useState<DocumentPickerAsset | null>(null);
  const [loading, setLoading] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');

  const pickResume = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
      });

      if (result.canceled === false) {
        setResume(result.assets[0]);
      }
    } catch (err) {
      Alert.alert("Error", "Could not pick file");
    }
  };

  const handleGenerate = async () => {
    if (!resume || !jobUrl) {
      Alert.alert("Missing Info", "Please upload a resume and paste a Job URL.");
      return;
    }

    setLoading(true);
    setCoverLetter('');
    
    try {
      const data = await generateApplication(resume.uri, jobUrl);
      
      if (data.cover_letter) {
        setCoverLetter(data.cover_letter);

        // Save parsed resume for Roast tab
        if (data.parsed_resume) {
          await AsyncStorage.setItem('resume_text', data.parsed_resume);
        }
      } else {
        Alert.alert("Error", "Server did not return a cover letter.");
      }

    } catch (error) {
      Alert.alert("Connection Failed", "Check IP address in api.ts");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Smart Header handles its own title */}
      <Header />

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.card}>
          <Text style={styles.label}>1. Upload Resume (PDF)</Text>
          <TouchableOpacity style={styles.uploadBtn} onPress={pickResume}>
            <Text style={styles.btnText}>
              {resume ? `📄 ${resume.name}` : "Tap to Upload Resume"}
            </Text>
          </TouchableOpacity>

          <Text style={styles.label}>2. Paste LinkedIn Job URL</Text>
          <TextInput
            style={styles.input}
            placeholder="https://linkedin.com/jobs/..."
            placeholderTextColor="#999"
            value={jobUrl}
            onChangeText={setJobUrl}
            autoCapitalize="none"
          />

          <TouchableOpacity 
            style={[styles.runBtn, loading && styles.disabled]} 
            onPress={handleGenerate}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.runText}>Generate Application</Text>}
          </TouchableOpacity>
        </View>

        {coverLetter ? (
          <View style={styles.resultCard}>
            <Text style={styles.resultTitle}>Your Cover Letter:</Text>
            <Text style={styles.letterText}>{coverLetter}</Text>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f6f8' },
  scroll: { padding: 20 },
  card: { backgroundColor: '#fff', padding: 20, borderRadius: 16, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, elevation: 5 },
  label: { fontSize: 14, fontWeight: '600', color: '#666', marginBottom: 8, marginTop: 10 },
  input: { backgroundColor: '#f0f2f5', padding: 15, borderRadius: 12, fontSize: 16, color: '#333' },
  uploadBtn: { backgroundColor: '#e3f2fd', padding: 15, borderRadius: 12, borderStyle: 'dashed', borderWidth: 2, borderColor: '#2196f3', alignItems: 'center' },
  btnText: { color: '#2196f3', fontWeight: '600' },
  runBtn: { backgroundColor: '#2196f3', padding: 18, borderRadius: 12, alignItems: 'center', marginTop: 20 },
  runText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  disabled: { opacity: 0.7 },
  resultCard: { marginTop: 20, backgroundColor: '#fff', padding: 20, borderRadius: 16, marginBottom: 40 },
  resultTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  letterText: { fontSize: 15, lineHeight: 24, color: '#333' },
});
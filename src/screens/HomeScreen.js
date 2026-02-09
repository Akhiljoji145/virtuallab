import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ImageBackground,
  Alert
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

const HomeScreen = ({ navigation }) => {
  const [algorithm, setAlgorithm] = useState('');
  const [serverUrl, setServerUrl] = useState('http://192.168.1.5:8000'); // Default suggestion


  const handleStart = () => {
    if (!algorithm.trim()) {
      Alert.alert("Input Required", "Please enter an algorithm name (e.g., Bubble Sort)");
      return;
    }
    navigation.navigate('Visualization', {
      algorithmName: algorithm,
      serverUrl: serverUrl
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.background}>
        {/* Abstract background shapes could be placed here or use an image */}
        <View style={styles.orb1} />
        <View style={styles.orb2} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.content}
      >
        <View style={styles.glassCard}>
          <Text style={styles.subtitle}>ALGORITHM A.I.</Text>
          <Text style={styles.title}>What do you want to learn today?</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>ENTER A COMPUTER SCIENCE TOPIC</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Bubble Sort, SQL JOIN, Stack..."
              placeholderTextColor="rgba(255,255,255,0.4)"
              value={algorithm}
              onChangeText={setAlgorithm}
              autoCapitalize="words"
            />
          </View>

          <TouchableOpacity style={styles.button} onPress={handleStart}>
            <Text style={styles.buttonText}>Visualize Topic</Text>
          </TouchableOpacity>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>SERVER URL (For Mobile)</Text>
            <TextInput
              style={styles.input}
              placeholder="http://192.168.1.X:8000"
              placeholderTextColor="rgba(255,255,255,0.4)"
              value={serverUrl}
              onChangeText={setServerUrl}
              autoCapitalize="none"
            />
          </View>

          <Text style={styles.hint}>
            Try: "Bubble Sort", "SQL JOIN", "Stack", "Queue"
          </Text>

        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a', // Slate 900
    alignItems: 'center',
    justifyContent: 'center',
  },
  background: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  orb1: {
    position: 'absolute',
    top: -100,
    left: -100,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: '#6366f1', // Indigo 500
    opacity: 0.4,
    transform: [{ scale: 1.5 }],
  },
  orb2: {
    position: 'absolute',
    bottom: -50,
    right: -50,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: '#ec4899', // Pink 500
    opacity: 0.3,
  },
  content: {
    width: '100%',
    padding: 20,
    alignItems: 'center',
  },
  glassCard: {
    width: '100%',
    maxWidth: 400,
    padding: 30,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
    alignItems: 'center',
  },
  subtitle: {
    color: '#818cf8', // Indigo 400
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#f8fafc',
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 34,
  },
  inputContainer: {
    width: '100%',
    marginBottom: 20,
  },
  label: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
    marginLeft: 4,
  },
  input: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 16,
    padding: 16,
    fontSize: 18,
    color: '#fff',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  button: {
    width: '100%',
    backgroundColor: '#6366f1',
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: "#6366f1",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  hint: {
    marginTop: 20,
    color: 'rgba(255,255,255,0.4)',
    fontSize: 14,
  }
});

export default HomeScreen;

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import {
    Alert,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

export default function Settings() {
  const [salary, setSalary] = useState('');
  const [salaryDate, setSalaryDate] = useState('');
  const [swipeFee, setSwipeFee] = useState('');

  const saveSettings = async () => {
    if (!salary || !salaryDate || !swipeFee) {
      Alert.alert('Fill all fields');
      return;
    }

    const settings = {
      salary,
      salaryDate,
      swipeFee,
    };

    await AsyncStorage.setItem('settings', JSON.stringify(settings));
    Alert.alert('Settings Saved');
  };

  const loadSettings = async () => {
    const data = await AsyncStorage.getItem('settings');
    if (data) {
      const parsed = JSON.parse(data);
      setSalary(parsed.salary);
      setSalaryDate(parsed.salaryDate);
      setSwipeFee(parsed.swipeFee);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Financial Settings</Text>

      <TextInput
        style={styles.input}
        placeholder="Monthly Salary"
        keyboardType="numeric"
        value={salary}
        onChangeText={setSalary}
      />

      <TextInput
        style={styles.input}
        placeholder="Salary Credit Date (e.g. 1)"
        keyboardType="numeric"
        value={salaryDate}
        onChangeText={setSalaryDate}
      />

      <TextInput
        style={styles.input}
        placeholder="Swipe Fee % (e.g. 2.5)"
        keyboardType="numeric"
        value={swipeFee}
        onChangeText={setSwipeFee}
      />

      <Pressable style={styles.button} onPress={saveSettings}>
        <Text style={styles.buttonText}>Save Settings</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    marginBottom: 15,
    borderRadius: 6,
  },
  button: {
    backgroundColor: '#1e90ff',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});
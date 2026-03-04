import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import {
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

export default function Cards() {
  const [bank, setBank] = useState('');
  const [limit, setLimit] = useState('');
  const [available, setAvailable] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [billDate, setBillDate] = useState('');
  const [cards, setCards] = useState<any[]>([]);

  const saveCards = async (updatedCards: any[]) => {
    setCards(updatedCards);
    await AsyncStorage.setItem('cards', JSON.stringify(updatedCards));
  };

  const loadCards = async () => {
    const data = await AsyncStorage.getItem('cards');
    if (data) {
      setCards(JSON.parse(data));
    }
  };

  useEffect(() => {
    loadCards();
  }, []);

  const addCard = () => {
    if (!bank || !limit || !available || !dueDate || !billDate) return;

    const newCard = {
      id: Date.now().toString(),
      bank,
      limit,
      available,
      dueDate,
      billDate,
    };

    const updatedCards = [...cards, newCard];
    saveCards(updatedCards);

    setBank('');
    setLimit('');
    setAvailable('');
    setDueDate('');
    setBillDate('');
  };

  const deleteCard = (id: string) => {
    const updatedCards = cards.filter((card) => card.id !== id);
    saveCards(updatedCards);
  };

  const totalLimit = cards.reduce(
    (sum, card) => sum + Number(card.limit || 0),
    0
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Add Credit Card</Text>

      <TextInput
        style={styles.input}
        placeholder="Bank Name"
        value={bank}
        onChangeText={setBank}
      />

      <TextInput
        style={styles.input}
        placeholder="Credit Limit"
        keyboardType="numeric"
        value={limit}
        onChangeText={setLimit}
      />

      <TextInput
        style={styles.input}
        placeholder="Available Limit"
        keyboardType="numeric"
        value={available}
        onChangeText={setAvailable}
      />

      <TextInput
        style={styles.input}
        placeholder="Due Date"
        value={dueDate}
        onChangeText={setDueDate}
      />

      <TextInput
        style={styles.input}
        placeholder="Bill Generation Date"
        value={billDate}
        onChangeText={setBillDate}
      />

      <Pressable style={styles.button} onPress={addCard}>
        <Text style={styles.buttonText}>Add Card</Text>
      </Pressable>

      <Text style={{ fontSize: 16, marginBottom: 10 }}>
        Total Credit Limit: ₹{totalLimit}
      </Text>

      <FlatList
        data={cards}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.cardBox}>
            <Text style={styles.bankText}>{item.bank}</Text>
            <Text>Limit: ₹{item.limit}</Text>
            <Text>Available: ₹{item.available}</Text>
            <Text>Due: {item.dueDate}</Text>
            <Text>Bill: {item.billDate}</Text>

            <Pressable
              style={styles.deleteBtn}
              onPress={() => deleteCard(item.id)}
            >
              <Text style={{ color: 'white' }}>Delete</Text>
            </Pressable>
          </View>
        )}
      />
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
    marginBottom: 10,
    borderRadius: 6,
  },
  button: {
    backgroundColor: '#1e90ff',
    padding: 12,
    borderRadius: 6,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  cardBox: {
    backgroundColor: '#f1f1f1',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  bankText: {
    fontWeight: 'bold',
    marginBottom: 5,
  },
  deleteBtn: {
    backgroundColor: 'red',
    padding: 6,
    marginTop: 10,
    borderRadius: 4,
    alignItems: 'center',
  },
});
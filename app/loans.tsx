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

export default function Loans() {
  const [lender, setLender] = useState('');
  const [principal, setPrincipal] = useState('');
  const [emi, setEmi] = useState('');
  const [totalTenure, setTotalTenure] = useState('');
  const [remainingMonths, setRemainingMonths] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [loans, setLoans] = useState<any[]>([]);
  const [salary, setSalary] = useState(0);
const [totalLimit, setTotalLimit] = useState(0);
const [showForm, setShowForm] = useState(false);

  const saveLoans = async (updatedLoans: any[]) => {
    setLoans(updatedLoans);
    await AsyncStorage.setItem('loans', JSON.stringify(updatedLoans));
  };

  const loadLoans = async () => {
    const data = await AsyncStorage.getItem('loans');
    if (data) {
      setLoans(JSON.parse(data));
    }

    const loadFinancialContext = async () => {
  const settingsData = await AsyncStorage.getItem('settings');
  const cardData = await AsyncStorage.getItem('cards');

  if (settingsData) {
    setSalary(Number(JSON.parse(settingsData).salary || 0));
  }

  if (cardData) {
    const cards = JSON.parse(cardData);
    const limitSum = cards.reduce(
      (sum: number, card: any) =>
        sum + Number(card.limit || 0),
      0
    );
    setTotalLimit(limitSum);
  }
};
  };

  useEffect(() => {
    loadLoans();
  }, []);

  const addLoan = () => {
    if (
      !lender ||
      !principal ||
      !emi ||
      !totalTenure ||
      !remainingMonths ||
      !dueDate
    ) {
      alert('Fill all fields');
      return;
    }

    const newLoan = {
      id: Date.now().toString(),
      lender,
      principal: Number(principal),
      emi: Number(emi),
      totalTenure: Number(totalTenure),
      remainingMonths: Number(remainingMonths),
      dueDate,
    };

    const updatedLoans = [...loans, newLoan];
    saveLoans(updatedLoans);

    setLender('');
    setPrincipal('');
    setEmi('');
    setTotalTenure('');
    setRemainingMonths('');
    setDueDate('');
  };

  const deleteLoan = (id: string) => {
    const updatedLoans = loans.filter((loan) => loan.id !== id);
    saveLoans(updatedLoans);
  };

  const totalEmi = loans.reduce(
    (sum, loan) => sum + Number(loan.emi || 0),
    0
  );

  // Highest EMI loan
const highestEmiLoan =
  loans.length > 0
    ? [...loans].sort((a, b) => b.emi - a.emi)[0]
    : null;

// Simulate removing highest EMI loan
let simulatedEmi = totalEmi;
if (highestEmiLoan) {
  simulatedEmi = totalEmi - highestEmiLoan.emi;
}
//simulated emi
const simulatedDeficit = simulatedEmi - salary;

const simulatedRunway =
  simulatedDeficit > 0
    ? totalLimit / simulatedDeficit
    : Infinity;

// Smallest remaining commitment
const smallestCommitmentLoan =
  loans.length > 0
    ? [...loans].sort(
        (a, b) =>
          a.emi * a.remainingMonths -
          b.emi * b.remainingMonths
      )[0]
    : null;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Add Loan</Text>
    {/* Toggle Add Loan Form */}
<Pressable
  style={styles.toggleButton}
  onPress={() => setShowForm(!showForm)}
>
  <Text style={styles.buttonText}>
    {showForm ? "Hide Add Loan" : "Add New Loan"}
  </Text>
</Pressable>

{showForm && (
  <View style={{ marginTop: 15 }}>
    <TextInput
      style={styles.input}
      placeholder="Lender Name"
      value={lender}
      onChangeText={setLender}
    />

    <TextInput
      style={styles.input}
      placeholder="Principal Amount"
      keyboardType="numeric"
      value={principal}
      onChangeText={setPrincipal}
    />

    <TextInput
      style={styles.input}
      placeholder="Monthly EMI"
      keyboardType="numeric"
      value={emi}
      onChangeText={setEmi}
    />

    <TextInput
      style={styles.input}
      placeholder="Total Tenure (months)"
      keyboardType="numeric"
      value={totalTenure}
      onChangeText={setTotalTenure}
    />

    <TextInput
      style={styles.input}
      placeholder="Remaining Months"
      keyboardType="numeric"
      value={remainingMonths}
      onChangeText={setRemainingMonths}
    />

    <TextInput
      style={styles.input}
      placeholder="Due Date (e.g. 5)"
      value={dueDate}
      onChangeText={setDueDate}
    />

    <Pressable
      style={styles.button}
      onPress={() => {
        addLoan();
        setShowForm(false);
      }}
    >
      <Text style={styles.buttonText}>Save Loan</Text>
    </Pressable>
  </View>
)}

<Text style={{ fontSize: 16, marginVertical: 10 }}>
  Total Monthly EMI: ₹{totalEmi}
</Text>

{highestEmiLoan && (
  <>
    <View style={styles.strategyBox}>
      <Text style={styles.strategyTitle}>
        ⭐ Recommended Strategy
      </Text>

      <Text>
        🔥 Kill Highest EMI First:{" "}
        {highestEmiLoan.lender} (₹{highestEmiLoan.emi})
      </Text>

      <Text style={{ marginTop: 5 }}>
        🟢 Quick Win Option:{" "}
        {smallestCommitmentLoan?.lender}
      </Text>
    </View>

    <View style={styles.simulationBox}>
      <Text style={{ fontWeight: 'bold', marginBottom: 5 }}>
        📊 If You Close {highestEmiLoan.lender}
      </Text>

      <Text>New EMI: ₹{simulatedEmi}</Text>
      <Text>
        New Deficit: ₹
        {simulatedDeficit > 0 ? simulatedDeficit : 0}
      </Text>
      <Text>
        New Runway:{" "}
        {simulatedRunway === Infinity
          ? "No Deficit"
          : simulatedRunway.toFixed(1) + " months"}
      </Text>
    </View>
  </>
)}

      

      <FlatList
        data={loans}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const remainingObligation =
            item.emi * item.remainingMonths;

          return (
            <View style={styles.loanCard}>
              <Text style={styles.loanText}>{item.lender}</Text>
              <Text>Principal: ₹{item.principal}</Text>
              <Text>EMI: ₹{item.emi}</Text>
              <Text>
                Remaining: {item.remainingMonths} months
              </Text>
              <Text>
                Remaining Obligation: ₹{remainingObligation}
              </Text>

              <Pressable
                style={styles.deleteBtn}
                onPress={() => deleteLoan(item.id)}
              >
                <Text style={{ color: 'white' }}>Delete</Text>
              </Pressable>
            </View>
          );
        }}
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
  loanCard: {
    backgroundColor: '#f1f1f1',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  loanText: {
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
  strategyBox: {
  backgroundColor: '#e6f2ff',
  padding: 15,
  borderRadius: 8,
  marginBottom: 15,
},

strategyTitle: {
  fontWeight: 'bold',
  marginBottom: 8,
},

simulationBox: {
  backgroundColor: '#fff4e6',
  padding: 15,
  borderRadius: 8,
  marginBottom: 15,
},
toggleButton: {
  backgroundColor: '#1e90ff',
  padding: 12,
  borderRadius: 8,
  alignItems: 'center',
  marginBottom: 10,
}
});
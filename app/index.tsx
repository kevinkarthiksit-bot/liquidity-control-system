import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';


export default function Home() {
  const [totalEmi, setTotalEmi] = useState(0);
  const [totalLimit, setTotalLimit] = useState(0);
  const [pressureLevel, setPressureLevel] = useState('Stable');
  const [deficit, setDeficit] = useState(0);
  const [swipeCost, setSwipeCost] = useState(0);
  const [annualSwipeCost, setAnnualSwipeCost] = useState(0);
  const [runway, setRunway] = useState(0);

const loadData = async () => {
  const loanData = await AsyncStorage.getItem('loans');
  const cardData = await AsyncStorage.getItem('cards');
  const settingsData = await AsyncStorage.getItem('settings');

  let emiSum = 0;
  let limitSum = 0;
  let salary = 0;

  // Loans
  if (loanData) {
    const loans = JSON.parse(loanData);
    emiSum = loans.reduce(
      (sum: number, loan: any) => sum + Number(loan.emi || 0),
      0
    );
  }

  // Cards
  if (cardData) {
    const cards = JSON.parse(cardData);
    limitSum = cards.reduce(
      (sum: number, card: any) => sum + Number(card.limit || 0),
      0
    );
  }

  // Settings
  if (settingsData) {
    salary = Number(JSON.parse(settingsData).salary || 0);
  }

  setTotalEmi(emiSum);
  setTotalLimit(limitSum);
// emi deficit
  const emiDeficit = emiSum - salary;
  setDeficit(emiDeficit > 0 ? emiDeficit : 0);
  let swipeFeePercent = 0;

  // run away months 
  let runwayMonths = 0;

if (emiDeficit > 0) {
  runwayMonths = limitSum / emiDeficit;
}

setRunway(runwayMonths);

if (settingsData) {
  swipeFeePercent = Number(
    JSON.parse(settingsData).swipeFee || 0
  );
}
// swipe cost
const monthlySwipeCost =
  emiDeficit > 0
    ? (emiDeficit * swipeFeePercent) / 100
    : 0;

setSwipeCost(monthlySwipeCost);

  if (emiDeficit <= 0) {
    setPressureLevel('Stable');
  } else {
    const ratio = emiDeficit / (limitSum || 1);

    if (ratio < 0.3) {
      setPressureLevel('Manageable');
    } else if (ratio < 0.7) {
      setPressureLevel('Tight');
    } else {
      setPressureLevel('Fragile');
    }
  }
  // annual swipe cost
  const annualSwipeCost = monthlySwipeCost * 12;
  setAnnualSwipeCost(annualSwipeCost);
};

useFocusEffect(
  useCallback(() => {
    loadData();
  }, [])
);

return (
  <View style={styles.container}>
    <Text style={styles.title}>EMI Dashboard</Text>

    <View style={styles.summaryBox}>
    <Text>Total Monthly EMI: ₹{totalEmi}</Text>
    <Text>Total Credit Limit: ₹{totalLimit}</Text>

    <Text style={{ marginTop: 10 }}>
    Deficit: ₹{deficit}
    </Text>

    <Text style={{ marginTop: 5 }}>
     Estimated Monthly Swipe Cost: ₹{Math.round(swipeCost)}
    </Text>

    <Text style={{ marginTop: 5 }}>
    Estimated Annual Swipe Cost: ₹{Math.round(annualSwipeCost)}
    </Text>

    <Text style={{ marginTop: 5 }}>
    Liquidity Runway: {runway.toFixed(1)} months
    </Text>

    <Text
    style={{
      marginTop: 5,
      fontWeight: 'bold',
      color:
        pressureLevel === 'Stable'
          ? 'green'
          : pressureLevel === 'Manageable'
          ? 'orange'
          : pressureLevel === 'Tight'
          ? 'red'
          : 'darkred',
    }}
  >
    Liquidity Status: {pressureLevel}
  </Text>
</View>

    <Pressable
      style={styles.button}
      onPress={() => router.push('/loans')}
    >
      <Text style={styles.buttonText}>Loans / EMIs</Text>
    </Pressable>

    <Pressable
      style={styles.button}
      onPress={() => router.push('/cards')}
    >
      <Text style={styles.buttonText}>Credit Cards</Text>
    </Pressable>

    <Pressable
      style={styles.button}
      onPress={() => router.push('/settings')}
    >
      <Text style={styles.buttonText}>Settings</Text>
    </Pressable>
    <Pressable
  style={styles.button}
  onPress={() => router.push('/calendar')}
>
  <Text style={styles.buttonText}>Liquidity Calendar</Text>
</Pressable>
  </View>
);
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 30,
    textAlign: 'center',
  },
  summaryBox: {
    backgroundColor: '#f1f1f1',
    padding: 20,
    borderRadius: 8,
    marginBottom: 40,
  },
  button: {
    backgroundColor: '#1e90ff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});
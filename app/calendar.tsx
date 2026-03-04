import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Calendar } from 'react-native-calendars';

export default function LiquidityCalendar() {
  const [markedDates, setMarkedDates] = useState<any>({});
  const [eventsByDate, setEventsByDate] = useState<any>({});
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const loadCalendar = async () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();

    const loansData = await AsyncStorage.getItem('loans');
    const cardsData = await AsyncStorage.getItem('cards');
    const settingsData = await AsyncStorage.getItem('settings');

    const marks: any = {};
    const events: any = {};

    const addEvent = (dateStr: string, label: string, color: string) => {
      if (!marks[dateStr]) {
        marks[dateStr] = { dots: [] };
      }
      marks[dateStr].dots.push({ color });

      if (!events[dateStr]) {
        events[dateStr] = [];
      }
      events[dateStr].push({ label, color });
    };

    // Salary
    if (settingsData) {
      const settings = JSON.parse(settingsData);
      const salaryDay = Number(settings.salaryDate);

      if (salaryDay) {
        const dateStr = formatDate(year, month, salaryDay);
        addEvent(dateStr, `Salary Credited`, 'green');
      }
    }

    // EMIs
    if (loansData) {
      const loans = JSON.parse(loansData);
      loans.forEach((loan: any) => {
        const day = extractNumber(loan.dueDate);
        if (day) {
          const dateStr = formatDate(year, month, day);
          addEvent(dateStr, `EMI - ${loan.lender} ₹${loan.emi}`, 'red');
        }
      });
    }

    // Cards
    if (cardsData) {
      const cards = JSON.parse(cardsData);
      cards.forEach((card: any) => {
  const dueDay = extractNumber(card.dueDate);
  const billDay = extractNumber(card.billDate);

  if (dueDay && billDay) {
    const floatDays =
      dueDay > billDay
        ? dueDay - billDay
        : 30 - billDay + dueDay;

    const dueDateStr = formatDate(year, month, dueDay);
    const billDateStr = formatDate(year, month, billDay);

    // Suggested swipe day = day after bill generation
    const swipeDay =
      billDay + 1 > 30 ? 1 : billDay + 1;

    const swipeDateStr = formatDate(year, month, swipeDay);

    addEvent(
      dueDateStr,
      `Card Due - ${card.bank} (Float: ${floatDays} days)`,
      'orange'
    );

    addEvent(
      billDateStr,
      `Bill Generated - ${card.bank}`,
      'blue'
    );

    addEvent(
      swipeDateStr,
      `Suggested Swipe - ${card.bank}`,
      'purple'
    );
  }
});
    }

    setMarkedDates(marks);
    setEventsByDate(events);
  };

  useEffect(() => {
    loadCalendar();
  }, []);

return (
  <View style={styles.container}>
    <Calendar
      markingType={'multi-dot'}
      markedDates={{
        ...markedDates,
        ...(selectedDate && {
          [selectedDate]: {
            ...markedDates[selectedDate],
            selected: true,
            selectedColor: '#000',
          },
        }),
      }}
      onDayPress={(day) => setSelectedDate(day.dateString)}
    />

    {/* Legend */}
    <View style={styles.legendContainer}>
      <View style={styles.legendItem}>
        <View style={[styles.dot, { backgroundColor: 'green' }]} />
        <Text>Salary</Text>
      </View>

      <View style={styles.legendItem}>
        <View style={[styles.dot, { backgroundColor: 'red' }]} />
        <Text>EMI Due</Text>
      </View>

      <View style={styles.legendItem}>
        <View style={[styles.dot, { backgroundColor: 'blue' }]} />
        <Text>Bill Generated</Text>
      </View>

      <View style={styles.legendItem}>
        <View style={[styles.dot, { backgroundColor: 'orange' }]} />
        <Text>Card Due</Text>
      </View>
      <View style={styles.legendItem}>
         <View style={[styles.dot, { backgroundColor: 'purple' }]} />
         <Text>Suggested Swipe</Text>
        </View>
    </View>

    {/* Events Section */}
    <ScrollView style={styles.eventBox}>
      {selectedDate && eventsByDate[selectedDate] ? (
        <>
          <Text style={styles.eventTitle}>
            Events on {selectedDate}
          </Text>

          {eventsByDate[selectedDate].map(
            (event: any, index: number) => (
              <Text
                key={index}
                style={{
                  color: event.color,
                  marginBottom: 8,
                  fontWeight: '500',
                }}
              >
                • {event.label}
              </Text>
            )
          )}
        </>
      ) : (
        <Text style={{ marginTop: 10 }}>
          Select a date to see events
        </Text>
      )}
    </ScrollView>
  </View>
);
}

function formatDate(year: number, month: number, day: number) {
  const mm = month + 1;
  return `${year}-${String(mm).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function extractNumber(text: string) {
  const match = text?.match(/\d+/);
  return match ? Number(match[0]) : null;
}

const styles = StyleSheet.create({
    legendContainer: {
  flexDirection: 'row',
  flexWrap: 'wrap',
  justifyContent: 'space-around',
  paddingVertical: 10,
},

legendItem: {
  flexDirection: 'row',
  alignItems: 'center',
  marginBottom: 6,
},
eventTitle: {
  fontSize: 16,
  fontWeight: 'bold',
  marginBottom: 10,
},
dot: {
  width: 10,
  height: 10,
  borderRadius: 5,
  marginRight: 6,
},
  container: {
    flex: 1,
    paddingTop: 40,
  },
  eventBox: {
    padding: 20,
  },
});

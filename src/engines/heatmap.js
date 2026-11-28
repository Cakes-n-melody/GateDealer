import { StyleSheet, Text, View } from 'react-native';

export default function HeatMap({ history }) {
  function getPastDateStrings(numDays = 14) {
    const dates = [];
    for (let i = numDays - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dates.push(d.toDateString());
    }
    return dates;
  }

  function getSquareColor(dateStr) {
    const entry = history?.[dateStr];
    if (!entry || (entry.cardsCompleted === 0 && entry.tollsPaid === 0)) {
      return '#2c2c2c';
    }
    let netScore = entry.cardsCompleted - entry.tollsPaid;
    if (netScore >= 3) {
      return '#22C55E';
    } else if (netScore === 2) {
      return '#15803D';
    } else if (netScore === 1) {
      return '#5e8015';
    } else if (netScore === 0) {
      return '#EAB308';
    } else {
      return '#EF4444';
    }
  }

  const pastDates = getPastDateStrings(14);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.title}>Last 14 Days (Cards vs. Scroll Tolls)</Text>
      <View style={styles.grid}>
        {pastDates.map((dateStr) => (
          <View
            key={dateStr}
            style={[
              styles.square,
              { backgroundColor: getSquareColor(dateStr) },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 24,
    padding: 16,
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
  },
  title: {
    color: '#AAAAAA',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  square: {
    width: 28,
    height: 28,
    borderRadius: 6,
  },
});

import AsyncStorage from '@react-native-async-storage/async-storage';

export async function saveDailySession(session) {
  try {
    await AsyncStorage.setItem('dailySession', JSON.stringify(session));
  } catch (error) {
    console.error('Error saving daily session:', error);
  }
}

export async function getDailySession() {
  const todayStr = new Date().toDateString();
  try {
    const session = await AsyncStorage.getItem('dailySession');
    const parsedSession = session ? JSON.parse(session) : null;
    if (session && parsedSession.date === todayStr) {
      return parsedSession;
    }
  } catch (error) {
    console.error('Error getting daily session:', error);
  }
  return {
    date: todayStr,
    scrollTollTier: 1,
    cardsCompleted: 0,
    tollsPaid: 0,
    skippedSchool: false,
    scrollPassExpiry: 0,
    lockedPuzzle: null,
  };
}

export async function updateHeatmapHistory(type) {
  const todayStr = new Date().toDateString();
  try {
    const history = await AsyncStorage.getItem('heatmapHistory');
    const parsedHistory = history ? JSON.parse(history) : {};
    if (!parsedHistory[todayStr]) {
      parsedHistory[todayStr] = { cardsCompleted: 0, tollsPaid: 0 };
    }

    if (type === 'COMPLETED') {
      parsedHistory[todayStr].cardsCompleted++;
    } else if (type === 'TOLL') {
      parsedHistory[todayStr].tollsPaid++;
    }

    console.log('Updated heatmap history:', parsedHistory);

    await AsyncStorage.setItem('heatmapHistory', JSON.stringify(parsedHistory));
    return parsedHistory;
  } catch (error) {
    console.error('Error updating heatmap history:', error);
    return {};
  }
}

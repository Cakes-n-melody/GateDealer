import AsyncStorage from '@react-native-async-storage/async-storage';

export async function saveDailySession(session) {
  try {
    await AsyncStorage.setItem('dailySession', JSON.stringify(session));
  } catch (error) {
    console.error('Error saving daily session:', error);
  }
}

export async function saveBlocks(blocks) {
  try {
    await AsyncStorage.setItem('blocks', JSON.stringify(blocks));
  } catch (error) {
    console.error('Error saving blocks:', error);
  }
}

export async function getBlocks() {
  try {
    const blocks = await AsyncStorage.getItem('blocks');
    return blocks ? JSON.parse(blocks) : [];
  } catch (error) {
    console.error('Error getting blocks:', error);
    return [];
  }
}

export async function deleteBlock(title) {
  try {
    const blocks = await getBlocks();
    const updated = blocks.filter((b) => b.name !== title);
    await saveBlocks(updated);
  } catch (error) {
    console.error('Error deleting block:', error);
  }
}

export async function saveCards(cards) {
  try {
    await AsyncStorage.setItem('cards', JSON.stringify(cards));
  } catch (error) {
    console.error('Error saving cards:', error);
  }
}

export async function getCards() {
  try {
    const cards = await AsyncStorage.getItem('cards');
    return cards ? JSON.parse(cards) : [];
  } catch (error) {
    console.error('Error getting cards:', error);
    return [];
  }
}

export async function deleteCard(title) {
  try {
    const cards = await getCards();
    const updated = cards.filter((c) => c.title !== title);
    await saveCards(updated);
  } catch (error) {
    console.error('Error deleting card:', error);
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
    skippedBlocks: [],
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

import { requireNativeModule } from 'expo';
import { useEffect, useState } from 'react';
import {
  Alert,
  AppState,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import HeatMap from '../engines/heatmap';
import { generateMathToll } from '../engines/mathEngine';
import {
  activities,
  blocks,
  dealActivityCard,
  getCurrentMinutes,
  getGapStatus,
} from '../engines/scheduleEngine';
import {
  getDailySession,
  saveDailySession,
  updateHeatmapHistory,
} from '../storage/storageHandler';

const Proofgate = requireNativeModule('Proofgate');

function syncPassExpiryToNative(expiryMs) {
  Proofgate.setPassExpiry(expiryMs);
}

export default function Home() {
  const todayStr = new Date().toDateString();

  const [session, setSession] = useState({
    date: todayStr,
    skippedSchool: false,
    scrollTollTier: 1,
    cardsCompleted: 0,
    tollsPaid: 0,
    scrollPassExpiry: 0,
    lockedPuzzle: null,
  });
  const [currentCard, setCurrentCard] = useState(null);
  const [activePuzzle, setActivePuzzle] = useState(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [heatmapHistory, setHeatmapHistory] = useState({});
  const [passSecondsLeft, setPassSecondsLeft] = useState('');
  const [appState, setAppState] = useState(AppState.currentState);

  const gapStatus = getGapStatus(
    getCurrentMinutes(),
    blocks,
    session.skippedSchool,
  );

  useEffect(() => {
    async function load() {
      const dailySession = await getDailySession();
      const history = await updateHeatmapHistory();

      if (Proofgate.consumeInterceptionFlag()) {
        if (dailySession.lockedPuzzle) {
          setActivePuzzle(dailySession.lockedPuzzle);
        } else {
          const puzzle = generateMathToll(dailySession.scrollTollTier || 1);
          dailySession.lockedPuzzle = puzzle;
          setActivePuzzle(puzzle);
          saveDailySession(dailySession);
        }
      }

      syncPassExpiryToNative(dailySession.scrollPassExpiry || 0);

      if (new Date().toDateString().startsWith('Sun')) {
        const updateSession = { ...dailySession };
        updateSession.skippedSchool = true;
        setSession(updateSession);
        saveDailySession(updateSession);
      } else {
        setSession(dailySession);
      }

      setHeatmapHistory(history);
    }

    load();

    const subscription = AppState.addEventListener(
      'change',
      async (nextAppState) => {
        if (nextAppState === 'active') {
          if (Proofgate.consumeInterceptionFlag()) {
            const latestSession = await getDailySession();
            if (latestSession.lockedPuzzle) {
              setActivePuzzle(latestSession.lockedPuzzle);
            } else {
              const puzzle = generateMathToll(
                latestSession.scrollTollTier || 1,
              );
              latestSession.lockedPuzzle = puzzle;
              setSession(latestSession);
              setActivePuzzle(puzzle);
              saveDailySession(latestSession);
            }
          }
        }
      },
    );

    return () => subscription.remove();
  }, []);

  useEffect(() => {
    async function loadPassSeconds() {
      const passSeconds = getRemainingPassSeconds(session.scrollPassExpiry);
      if (passSeconds <= 0) {
        setPassSecondsLeft('');
        return;
      }
      const mins = Math.floor(passSeconds / 60);
      const seconds = (passSeconds % 60).toString().padStart(2, '0');
      setPassSecondsLeft(`${mins}:${seconds}`);
    }

    loadPassSeconds();

    const timer = setInterval(loadPassSeconds, 1000);

    return () => clearInterval(timer);
  }, [session.scrollPassExpiry]);

  function handleSelectEnergy(energyLevel) {
    let dealtCard = dealActivityCard(
      gapStatus.minutesLeft,
      energyLevel,
      activities,
    );

    setCurrentCard(dealtCard);
  }

  async function handleSubmitMathToll() {
    if (
      userAnswer.trim() !== '' &&
      Number(userAnswer) === Number(activePuzzle.answer)
    ) {
      const updatedSession = { ...session };
      updatedSession.scrollTollTier += 1;
      updatedSession.tollsPaid += 1;
      updatedSession.lockedPuzzle = null;
      updatedSession.scrollPassExpiry = Date.now() + 15 * 60 * 1000;
      syncPassExpiryToNative(updatedSession.scrollPassExpiry);
      setSession(updatedSession);
      await saveDailySession(updatedSession);
      const updateHeatmap = await updateHeatmapHistory('TOLL');
      setHeatmapHistory(updateHeatmap);
      setActivePuzzle(null);
      setUserAnswer('');
      setCurrentCard(null);
    } else {
      Alert.alert('Try again!');
      setUserAnswer('');
    }
  }

  async function handleRejectCard() {
    if (session.lockedPuzzle === null) {
      setActivePuzzle(session.lockedPuzzle);
    } else {
      const puzzle = generateMathToll(session.scrollTollTier);
      const updateSession = { ...session };
      updateSession.lockedPuzzle = puzzle;
      setSession(updateSession);
      saveDailySession(updateSession);
      setActivePuzzle(puzzle);
    }
  }

  async function handleCompleteCard() {
    const updatedSession = { ...session };
    updatedSession.cardsCompleted += 1;
    setSession(updatedSession);
    await saveDailySession(updatedSession);
    const updateHistory = await updateHeatmapHistory('COMPLETED');
    setHeatmapHistory(updateHistory);
    setCurrentCard(null);
  }

  async function toggleSkipSchool() {
    const updatedSession = { ...session };
    updatedSession.skippedSchool = !updatedSession.skippedSchool;
    setSession(updatedSession);
    await saveDailySession(updatedSession);
  }

  function getRemainingPassSeconds(expiryTimeStamp) {
    if (!expiryTimeStamp) return 0;
    let diff = expiryTimeStamp - Date.now();
    return Math.max(0, Math.floor(diff / 1000));
  }

  return (
    <View style={styles.container}>
      <View style={styles.banner}>
        {passSecondsLeft !== '' && (
          <Text
            style={{
              color: '#F59E0B',
              fontWeight: 'bold',
              marginTop: 8,
              marginBottom: 8,
            }}
          >
            Scroll Pass Active: {passSecondsLeft} remaining
          </Text>
        )}

        <Text style={styles.statusLabel}>{gapStatus.status}</Text>
        <Text style={styles.minutesText}>
          {gapStatus.minutesLeft} mins left (
          {gapStatus.nextEvent || gapStatus.currentEvent})
        </Text>
        <TouchableOpacity style={styles.skipBtn} onPress={toggleSkipSchool}>
          <Text style={styles.skipBtnText}>
            Skipped School Today: {session.skippedSchool ? 'YES' : 'NO'}
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.scoreText}>
        Cards Done: {session.cardsCompleted} | Scroll Tolls Paid:{' '}
        {session.tollsPaid} (Tier {session.scrollTollTier})
      </Text>

      <Text style={styles.sectionTitle}>Tap Your Current Energy:</Text>
      <View style={styles.row}>
        {['FRIED', 'OKAY', 'SHARP'].map((level) => (
          <TouchableOpacity
            key={level}
            style={styles.energyBtn}
            onPress={() => handleSelectEnergy(level)}
          >
            <Text style={styles.energyBtnText}>{level}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {currentCard && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{currentCard.title}</Text>
          <Text style={styles.cardMeta}>
            Minimum Time: {currentCard.minTime} mins
          </Text>

          <TouchableOpacity
            style={styles.completeBtn}
            onPress={handleCompleteCard}
          >
            <Text style={styles.btnText}>Done! Log Activity</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.rejectBtn} onPress={handleRejectCard}>
            <Text style={styles.btnText}>
              Reject & Scroll (Pay Tier {session.scrollTollTier} Math Toll)
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <HeatMap history={heatmapHistory || {}} />

      <Modal
        visible={activePuzzle !== null}
        animationType='slide'
        transparent={true}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalCategory}>
              {activePuzzle?.category} (Tier {session.scrollTollTier})
            </Text>
            <Text style={styles.modalQuestion}>{activePuzzle?.question}</Text>

            <TextInput
              style={styles.input}
              placeholder='Enter answer (round figures only)...'
              placeholderTextColor='#888'
              keyboardType='numeric'
              value={userAnswer}
              onChangeText={setUserAnswer}
            />

            <TouchableOpacity
              style={styles.submitBtn}
              onPress={handleSubmitMathToll}
            >
              <Text style={styles.btnText}>Unlock Scroll Break</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => {
                setActivePuzzle(null);
                setUserAnswer('');
              }}
            >
              <Text style={styles.skipBtnText}>Back to Activity Card</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    padding: 20,
    justifyContent: 'center',
  },
  banner: {
    backgroundColor: '#1E1E1E',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  statusLabel: { color: '#4CAF50', fontSize: 14, fontWeight: 'bold' },
  minutesText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    marginVertical: 6,
  },
  skipBtn: {
    backgroundColor: '#2C2C2C',
    padding: 10,
    borderRadius: 8,
    marginTop: 8,
    alignItems: 'center',
  },
  skipBtnText: { color: '#CCCCCC', fontSize: 14 },
  scoreText: {
    color: '#AAAAAA',
    textAlign: 'center',
    marginBottom: 20,
    fontSize: 14,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    marginBottom: 10,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  energyBtn: {
    flex: 1,
    backgroundColor: '#2A2A2A',
    padding: 14,
    marginHorizontal: 4,
    borderRadius: 10,
    alignItems: 'center',
  },
  energyBtnText: { color: '#FFFFFF', fontWeight: 'bold' },
  card: { backgroundColor: '#1E293B', padding: 20, borderRadius: 14 },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  cardMeta: { color: '#94A3B8', fontSize: 14, marginBottom: 16 },
  completeBtn: {
    backgroundColor: '#16A34A',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  rejectBtn: {
    backgroundColor: '#DC2626',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  btnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 15 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    padding: 20,
  },
  modalBox: { backgroundColor: '#1E1E1E', padding: 24, borderRadius: 16 },
  modalCategory: {
    color: '#F59E0B',
    fontWeight: 'bold',
    fontSize: 14,
    marginBottom: 8,
  },
  modalQuestion: {
    color: '#FFFFFF',
    fontSize: 18,
    marginBottom: 16,
    lineHeight: 26,
  },
  input: {
    backgroundColor: '#2C2C2C',
    color: '#FFFFFF',
    padding: 14,
    borderRadius: 10,
    fontSize: 18,
    marginBottom: 16,
  },
  submitBtn: {
    backgroundColor: '#2563EB',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  cancelBtn: { padding: 10, alignItems: 'center' },
});

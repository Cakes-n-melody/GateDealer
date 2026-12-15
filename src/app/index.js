import { requireOptionalNativeModule } from 'expo';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  AppState,
  Modal,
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
  getBlocks,
  getCards,
  getDailySession,
  saveDailySession,
  updateHeatmapHistory,
} from '../storage/storageHandler';
import { styles } from './styles.js';

const Proofgate = requireOptionalNativeModule('Proofgate');

function syncPassExpiryToNative(expiryMs) {
  Proofgate.setPassExpiry(expiryMs);
}

export default function Home() {
  const todayStr = new Date().toDateString();

  const [session, setSession] = useState({
    date: todayStr,
    skippedBlocks: [],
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
  const [cards, setCards] = useState([...activities]);
  const [currentBlocks, setCurrentBlocks] = useState([...blocks]);
  const [currentMinutes, setCurrentMinutes] = useState(getCurrentMinutes());
  const [appState, setAppState] = useState(AppState.currentState);

  const gapStatus = getGapStatus(
    currentMinutes,
    currentBlocks,
    session.skippedBlocks || [],
  );

  const router = useRouter();

  useEffect(() => {
    async function load() {
      const dailySession = await getDailySession();
      const history = await updateHeatmapHistory();

      const allCards = await getCards();
      const savedList = Object.values(allCards || {});
      setCards(savedList.length > 0 ? savedList : [...activities]);

      const allBlocks = await getBlocks();
      const savedBlocks = Object.values(allBlocks || {});
      const baseBlocks = savedBlocks.length > 0 ? savedBlocks : [...blocks];
      const updateBlocks = baseBlocks.map((b) => {
        if (b.name && b.name.toLowerCase() === 'coaching') {
          return {
            ...b,
            startMinutes: new Date().toDateString().startsWith('Sun')
              ? 480
              : 960,
            endMinutes: new Date().toDateString().startsWith('Sun')
              ? 600
              : new Date().toDateString().startsWith('Mon') ||
                  new Date().toDateString().startsWith('Wed') ||
                  new Date().toDateString().startsWith('Fri')
                ? 1320
                : 1080,
          };
        } else {
          return b;
        }
      });
      setCurrentBlocks(updateBlocks);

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

      if (new Date().getDay() === 0) {
        const existingSkipped = dailySession.skippedBlocks || [];
        const updateSession = {
          ...dailySession,
          skippedBlocks: existingSkipped.includes('SCHOOL')
            ? existingSkipped
            : [...existingSkipped, 'SCHOOL'],
        };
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

  useEffect(() => {
    const tick = () => {
      setCurrentMinutes(getCurrentMinutes());
    };

    const interval = setInterval(tick, 15000);

    const appStateSub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        tick();
      }
    });

    return () => {
      clearInterval(interval);
      appStateSub.remove();
    };
  }, []);

  function handleSelectEnergy(energyLevel) {
    let dealtCard = dealActivityCard(gapStatus.minutesLeft, energyLevel, cards);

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
    if (session.lockedPuzzle) {
      setActivePuzzle(session.lockedPuzzle);
    } else {
      const puzzle = generateMathToll(session.scrollTollTier);
      const updateSession = { ...session };
      updateSession.lockedPuzzle = puzzle;
      setSession(updateSession);
      setCurrentCard(null);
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

  async function toggleSkipBlock() {
    const targetBlock = gapStatus.currentEvent || gapStatus.nextEvent;
    if (!gapStatus.canSkip || !targetBlock || targetBlock === 'BEDTIME') {
      Alert.alert('No skippable block right now.');
      return;
    }

    const currentSkipped = session.skippedBlocks || [];
    let updatedSkipped = currentSkipped.includes(targetBlock)
      ? currentSkipped.filter((name) => name !== targetBlock)
      : [...currentSkipped, targetBlock];

    const updatedSession = { ...session, skippedBlocks: updatedSkipped };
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
        <TouchableOpacity style={styles.skipBtn} onPress={toggleSkipBlock}>
          <Text style={styles.skipBtnText}>
            Skipped {gapStatus.currentEvent || gapStatus.nextEvent} Today:{' '}
            {session.skippedBlocks?.includes(
              gapStatus.currentEvent || gapStatus.nextEvent,
            )
              ? 'YES'
              : 'NO'}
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

      <View style={styles.row}>
        <TouchableOpacity
          style={[styles.skipBtn, { width: '49%' }]}
          onPress={() => {
            router.push('/handleBlocks');
          }}
        >
          <Text style={styles.btnText}>Time Blocks</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.skipBtn, { width: '49%' }]}
          onPress={() => {
            router.push('/handleCards');
          }}
        >
          <Text style={styles.btnText}>Activity Cards</Text>
        </TouchableOpacity>
      </View>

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

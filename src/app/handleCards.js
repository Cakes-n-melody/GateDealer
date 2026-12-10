import { useEffect, useState } from 'react';
import {
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { activities } from '../engines/scheduleEngine.js';
import { deleteCard, getCards, saveCards } from '../storage/storageHandler.js';
import { styles } from './styles.js';

export default function HandleCards() {
  const [cards, setCards] = useState([]);
  const [addCard, setAddCard] = useState(false);
  const [card, setCard] = useState({
    title: '',
    minTime: 0,
    energy: '',
    weight: 0,
  });

  useEffect(() => {
    async function fetchCards() {
      const storedCards = await getCards();
      const rawCards = Object.values(storedCards || {});
      const source = rawCards.length > 0 ? rawCards : activities;

      const formatted = source.map((activity) => ({
        title: activity.title,
        minTime: activity.minTime,
        energy: activity.energy,
        weight: activity.weight,
      }));

      formatted.sort((a, b) => a.title.localeCompare(b.title));
      setCards(formatted);
      setAddCard(false);
    }
    fetchCards();
  }, []);

  return (
    <View style={styles.container}>
      <Text
        style={[
          styles.minutesText,
          {
            padding: 16,
            textAlign: 'center',
          },
        ]}
      >
        Activity Cards
      </Text>

      <TouchableOpacity
        style={styles.skipBtn}
        onPress={() => {
          setAddCard(true);
        }}
      >
        <Text style={styles.btnText}>Add Activity</Text>
      </TouchableOpacity>

      <ScrollView style={[styles.scroll, { marginTop: 16 }]}>
        {cards.length === 0 ? (
          <Text style={styles.empty}>No entries yet</Text>
        ) : (
          cards.map((card) => (
            <View key={card.title} style={styles.banner}>
              <Text style={styles.entryDate}>Title: {card.title}</Text>

              <Text style={styles.entryText}>
                {card.minTime !== undefined
                  ? `Min Time: ${card.minTime} mins`
                  : 'No min time added.'}
              </Text>

              <Text style={styles.entryText}>
                {card.energy !== undefined
                  ? `Energy: ${card.energy}`
                  : 'No energy level added.'}
              </Text>

              <Text style={styles.entryText}>
                {card.weight !== undefined
                  ? `Weight: ${card.weight}`
                  : 'No weight added.'}
              </Text>

              <TouchableOpacity
                style={[styles.rejectBtn, { padding: 6 }]}
                onPress={async () => {
                  await deleteCard(card.title);
                  setCards((prev) =>
                    prev.filter((c) => c.title !== card.title),
                  );
                }}
              >
                <Text style={styles.btnText}>Delete</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>

      <Modal
        visible={addCard === true}
        animationType='slide'
        transparent={true}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalCategory}>Activity Card Details</Text>
            <Text style={styles.modalQuestion}>Title?</Text>

            <TextInput
              style={styles.input}
              placeholder='Enter title...'
              placeholderTextColor='#888'
              value={card.title}
              onChangeText={(text) => setCard({ ...card, title: text })}
            />

            <Text style={styles.modalQuestion}>Min Time (mins)?</Text>

            <TextInput
              style={styles.input}
              placeholder='Enter min time in minutes...'
              placeholderTextColor='#888'
              keyboardType='numeric'
              value={card.minTime.toString()}
              onChangeText={(text) =>
                setCard({ ...card, minTime: Number(text) })
              }
            />

            <Text style={styles.modalQuestion}>Energy Level?</Text>

            <View style={styles.row}>
              {['FRIED', 'OKAY', 'SHARP'].map((level) => (
                <TouchableOpacity
                  key={level}
                  style={styles.energyBtn}
                  onPress={() => setCard({ ...card, energy: level })}
                >
                  <Text style={styles.energyBtnText}>{level}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.modalQuestion}>Weight?</Text>

            <TextInput
              style={styles.input}
              placeholder='Enter weight...'
              placeholderTextColor='#888'
              keyboardType='numeric'
              value={card.weight.toString()}
              onChangeText={(text) =>
                setCard({ ...card, weight: Number(text) })
              }
            />

            <TouchableOpacity
              style={styles.submitBtn}
              onPress={async () => {
                await saveCards([...cards, card]);
                setCard({ title: '', minTime: 0, energy: '', weight: 0 });
                setCards((prev) => [...prev, card]);
                setAddCard(false);
              }}
            >
              <Text style={styles.btnText}>Add Card</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => {
                setCard({ title: '', minTime: 0, energy: '', weight: 0 });
                setAddCard(false);
              }}
            >
              <Text style={styles.skipBtnText}>Back to Activity Cards</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

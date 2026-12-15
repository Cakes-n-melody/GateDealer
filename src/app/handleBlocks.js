import { useEffect, useState } from 'react';
import {
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { blocks } from '../engines/scheduleEngine.js';
import {
  deleteBlock,
  getBlocks,
  saveBlocks,
} from '../storage/storageHandler.js';
import { styles } from './styles.js';

export default function HandleBlocks() {
  const [currentBlocks, setCurrentBlocks] = useState([]);
  const [addBlock, setAddBlock] = useState(false);
  const [block, setBlock] = useState({
    name: '',
    startMinutes: 0,
    endMinutes: 0,
    daysOfTheWeek: [0, 1, 2, 3, 4, 5, 6],
    canSkip: false,
  });

  useEffect(() => {
    async function fetchBlocks() {
      const storedBlocks = await getBlocks();
      const rawBlocks = Object.values(storedBlocks || {});
      const source = rawBlocks.length > 0 ? rawBlocks : blocks;

      const formatted = source.map((block) => ({
        name: block.name,
        startMinutes: block.startMinutes,
        endMinutes: block.endMinutes,
        daysOfTheWeek: block.daysOfTheWeek,
        canSkip: block.canSkip,
      }));

      formatted.sort((a, b) => a.name.localeCompare(b.name));
      setCurrentBlocks(formatted);
      setAddBlock(false);
    }
    fetchBlocks();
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
        Time Blocks
      </Text>

      <TouchableOpacity
        style={styles.skipBtn}
        onPress={() => {
          setAddBlock(true);
        }}
      >
        <Text style={styles.btnText}>Add Block</Text>
      </TouchableOpacity>

      <ScrollView style={[styles.scroll, { marginTop: 16 }]}>
        {currentBlocks.length === 0 ? (
          <Text style={styles.empty}>No entries yet</Text>
        ) : (
          currentBlocks.map((block) => (
            <View key={block.name} style={styles.banner}>
              <Text style={styles.entryDate}>Name: {block.name}</Text>

              <Text style={styles.entryText}>
                {block.startMinutes !== undefined
                  ? `Start Time: ${block.startMinutes} mins`
                  : 'No start time added.'}
              </Text>

              <Text style={styles.entryText}>
                {block.endMinutes !== undefined
                  ? `End Time: ${block.endMinutes} mins`
                  : 'No end time added.'}
              </Text>

              <Text style={styles.entryText}>
                {block.daysOfTheWeek !== undefined &&
                block.daysOfTheWeek.length > 0
                  ? `Days of the Week: ${block.daysOfTheWeek
                      .map((d) => {
                        switch (d) {
                          case 0:
                            return 'Sun';
                          case 1:
                            return 'Mon';
                          case 2:
                            return 'Tue';
                          case 3:
                            return 'Wed';
                          case 4:
                            return 'Thu';
                          case 5:
                            return 'Fri';
                          case 6:
                            return 'Sat';
                          default:
                            return '';
                        }
                      })
                      .join(', ')}`
                  : 'No days of the week added.'}
              </Text>

              <Text style={styles.entryText}>
                {block.canSkip !== undefined
                  ? `Can Skip: ${block.canSkip ? 'YES' : 'NO'}`
                  : 'No skip info added.'}
              </Text>

              <TouchableOpacity
                style={[styles.rejectBtn, { padding: 6 }]}
                onPress={async () => {
                  await deleteBlock(block.name);
                  setCurrentBlocks((prev) =>
                    prev.filter((b) => b.name !== block.name),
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
        visible={addBlock === true}
        animationType='slide'
        transparent={true}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalCategory}>Block Details</Text>
            <Text style={styles.modalQuestion}>Name?</Text>

            <TextInput
              style={styles.input}
              placeholder='Enter name of block...'
              placeholderTextColor='#888'
              value={block.name}
              onChangeText={(text) => setBlock({ ...block, name: text })}
            />

            <Text style={styles.modalQuestion}>Start Time (mins)?</Text>

            <TextInput
              style={styles.input}
              placeholder='Enter start time in minutes after midnight...'
              placeholderTextColor='#888'
              keyboardType='numeric'
              value={block.startMinutes.toString()}
              onChangeText={(text) =>
                setBlock({
                  ...block,
                  startMinutes: Number(text),
                })
              }
            />

            <Text style={styles.modalQuestion}>End Time (mins)?</Text>

            <TextInput
              style={styles.input}
              placeholder='Enter end time in minutes after midnight...'
              placeholderTextColor='#888'
              keyboardType='numeric'
              value={block.endMinutes.toString()}
              onChangeText={(text) =>
                setBlock({ ...block, endMinutes: Number(text) })
              }
            />

            <Text style={styles.modalQuestion}>Days of the Week?</Text>

            <View style={styles.row}>
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(
                (day, index) => (
                  <TouchableOpacity
                    key={day}
                    style={[
                      styles.dayBtn,
                      block.daysOfTheWeek.includes(index) &&
                        styles.dayBtnSelected,
                    ]}
                    onPress={() =>
                      setBlock({
                        ...block,
                        daysOfTheWeek: block.daysOfTheWeek.includes(index)
                          ? block.daysOfTheWeek.filter((d) => d !== index)
                          : [...block.daysOfTheWeek, index],
                      })
                    }
                  >
                    <Text style={styles.dayBtnText}>{day}</Text>
                  </TouchableOpacity>
                ),
              )}
            </View>

            <Text style={styles.modalQuestion}>Can I skip this block?</Text>

            <View style={styles.row}>
              {['YES', 'NO'].map((level) => (
                <TouchableOpacity
                  key={level}
                  style={[
                    styles.energyBtn,
                    ((level === 'YES' && block.canSkip) ||
                      (level === 'NO' && !block.canSkip)) &&
                      styles.energyBtnSelected,
                  ]}
                  onPress={() =>
                    setBlock({ ...block, canSkip: level === 'YES' })
                  }
                >
                  <Text style={styles.energyBtnText}>{level}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={styles.submitBtn}
              onPress={async () => {
                const newBlock = {
                  ...block,
                  daysOfTheWeek: block.daysOfTheWeek.sort((a, b) => a - b),
                };
                await saveBlocks([...currentBlocks, newBlock]);
                setBlock({
                  name: '',
                  startMinutes: 0,
                  endMinutes: 0,
                  daysOfTheWeek: [0, 1, 2, 3, 4, 5, 6],
                  canSkip: false,
                });
                setCurrentBlocks((prev) => [...prev, newBlock]);
                setAddBlock(false);
              }}
            >
              <Text style={styles.btnText}>Add Block</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => {
                setBlock({
                  name: '',
                  startMinutes: 0,
                  endMinutes: 0,
                  daysOfTheWeek: [0, 1, 2, 3, 4, 5, 6],
                  canSkip: false,
                });
                setAddBlock(false);
              }}
            >
              <Text style={styles.skipBtnText}>Back to Blocks</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

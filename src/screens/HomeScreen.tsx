import * as ImagePicker from 'expo-image-picker';
import { Dispatch, SetStateAction, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Image,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Card } from '../components/Card';
import { SectionTitle } from '../components/SectionTitle';
import { colors } from '../theme/colors';
import { AppState } from '../types';
import { formatAmount, formatTimeAgo } from '../utils/hydration';
import * as Haptics from 'expo-haptics';

const BOTTLE_TOP = 24;
const BOTTLE_BOTTOM = 336;

export function HomeScreen({
  state,
  todayTotal,
  lastLog,
  updateState,
  addLog,
}: {
  state: AppState;
  todayTotal: number;
  lastLog: AppState['logs'][number] | null;
  updateState: (patch: Partial<AppState>) => void;
  addLog: (amount: number, nextLevel: number) => void;
}) {
  const [draftCapacity, setDraftCapacity] = useState(String(state.bottleCapacity));
  const [draftGoal, setDraftGoal] = useState(String(state.dailyGoal));
  const [previewLevel, setPreviewLevel] = useState<number | null>(null);
  const dragStartLevel = useRef(1);

  const activeLevel = previewLevel ?? state.currentLevel;
  const remainingAmount = activeLevel * state.bottleCapacity;
  const previewConsumed = previewLevel === null ? 0 : Math.max(0, (state.currentLevel - previewLevel) * state.bottleCapacity);
  const progress = state.dailyGoal > 0 ? Math.min(1, todayTotal / state.dailyGoal) : 0;

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: () => {
          dragStartLevel.current = state.currentLevel;
          setPreviewLevel(state.currentLevel);
        },
        onPanResponderMove: (_, gestureState) => {
          const range = BOTTLE_BOTTOM - BOTTLE_TOP;
          const next = Math.min(1, Math.max(0, dragStartLevel.current + gestureState.dy / range));
          setPreviewLevel(next);
        },
        onPanResponderRelease: () => {
          if (previewLevel === null || previewLevel >= state.currentLevel) setPreviewLevel(null);
        },
        onPanResponderTerminate: () => setPreviewLevel(null),
      }),
    [previewLevel, state.currentLevel]
  );

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Waterlogged needs photo library access so you can choose your bottle image.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 1,
      allowsEditing: true,
      aspect: [3, 4],
    });
    if (!result.canceled) updateState({ imageUri: result.assets[0].uri });
  };

  const saveSetup = () => {
    const capacity = Number(draftCapacity);
    const goal = Number(draftGoal);
    if (!capacity || capacity <= 0) return Alert.alert('Bottle size required', 'Enter a valid bottle capacity first.');
    if (!goal || goal <= 0) return Alert.alert('Daily goal required', 'Enter a valid daily goal first.');
    updateState({ bottleCapacity: capacity, dailyGoal: goal });
  };

  const confirmLog = async () => {
    if (previewLevel === null) return;
    const consumed = (state.currentLevel - previewLevel) * state.bottleCapacity;
    if (consumed <= 0) return setPreviewLevel(null);
    addLog(consumed, previewLevel);
    setPreviewLevel(null);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const refillBottle = async () => {
    updateState({ currentLevel: 1 });
    setPreviewLevel(null);
    await Haptics.selectionAsync();
  };

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Card>
        <Text style={styles.eyebrow}>Waterlogged</Text>
        <Text style={styles.title}>Drink tracking that actually feels physical.</Text>
        <Text style={styles.subtitle}>Use your real bottle, drag the water line down, confirm the drink, refill when needed.</Text>
      </Card>

      <Card>
        <SectionTitle>Bottle setup</SectionTitle>
        <Pressable style={styles.imagePicker} onPress={pickImage}>
          {state.imageUri ? (
            <Image source={{ uri: state.imageUri }} style={styles.bottlePreview} />
          ) : (
            <View style={styles.placeholderBottle}><Text style={styles.placeholderBottleText}>Add bottle image</Text></View>
          )}
        </Pressable>
        <View style={styles.inlineRow}>
          <View style={styles.inputWrap}>
            <Text style={styles.inputLabel}>Bottle size</Text>
            <TextInput value={draftCapacity} onChangeText={setDraftCapacity} keyboardType="numeric" style={styles.input} placeholder="32" placeholderTextColor={colors.textSoft} />
          </View>
          <View style={styles.unitWrap}>
            <Text style={styles.inputLabel}>Unit</Text>
            <View style={styles.segmentedControl}>
              {(['oz', 'ml'] as const).map((unit) => (
                <Pressable key={unit} onPress={() => updateState({ unit })} style={[styles.segment, state.unit === unit && styles.segmentActive]}>
                  <Text style={[styles.segmentText, state.unit === unit && styles.segmentTextActive]}>{unit.toUpperCase()}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>
        <View style={styles.inputWrap}>
          <Text style={styles.inputLabel}>Daily goal</Text>
          <TextInput value={draftGoal} onChangeText={setDraftGoal} keyboardType="numeric" style={styles.input} placeholder="80" placeholderTextColor={colors.textSoft} />
        </View>
        <Pressable style={styles.primaryButton} onPress={saveSetup}><Text style={styles.primaryButtonText}>Save bottle setup</Text></Pressable>
      </Card>

      <Card>
        <View style={styles.mainHeader}>
          <View>
            <Text style={styles.sectionTitle}>Today</Text>
            <Text style={styles.metricValue}>{formatAmount(todayTotal)} {state.unit}</Text>
          </View>
          <View style={styles.goalPill}>
            <Text style={styles.goalPillLabel}>Goal</Text>
            <Text style={styles.goalPillValue}>{formatAmount(state.dailyGoal)} {state.unit}</Text>
          </View>
        </View>
        <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${progress * 100}%` }]} /></View>
        <View style={styles.bottleStage}>
          <View style={styles.bottleShell}>
            {state.imageUri ? <Image source={{ uri: state.imageUri }} style={styles.bottleImage} /> : <View style={styles.generatedBottle} />}
            <View style={[styles.waterOverlay, { top: BOTTLE_TOP + activeLevel * (BOTTLE_BOTTOM - BOTTLE_TOP), height: BOTTLE_BOTTOM - (BOTTLE_TOP + activeLevel * (BOTTLE_BOTTOM - BOTTLE_TOP)) }]} />
            <View style={[styles.dragLine, { top: BOTTLE_TOP + activeLevel * (BOTTLE_BOTTOM - BOTTLE_TOP) - 10 }]} {...panResponder.panHandlers}>
              <View style={styles.dragKnob} />
              <Text style={styles.dragLabel}>Drag water line</Text>
            </View>
          </View>
        </View>
        <View style={styles.metricsRow}>
          <View style={styles.metricCard}><Text style={styles.metricLabel}>Remaining in bottle</Text><Text style={styles.metricStat}>{formatAmount(remainingAmount)} {state.unit}</Text></View>
          <View style={styles.metricCard}><Text style={styles.metricLabel}>Last drink</Text><Text style={styles.metricStat}>{lastLog ? formatTimeAgo(lastLog.timestamp) : 'None yet'}</Text></View>
        </View>
        {previewLevel !== null && previewConsumed > 0 ? (
          <View style={styles.previewCard}>
            <Text style={styles.previewLabel}>Preview</Text>
            <Text style={styles.previewValue}>Drink {formatAmount(previewConsumed)} {state.unit}</Text>
            <Pressable style={styles.primaryButton} onPress={confirmLog}><Text style={styles.primaryButtonText}>Confirm log</Text></Pressable>
          </View>
        ) : null}
        <Pressable style={styles.secondaryButton} onPress={refillBottle}><Text style={styles.secondaryButtonText}>Refill bottle</Text></Pressable>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 18, gap: 18, paddingBottom: 120 },
  eyebrow: { color: colors.accent, fontSize: 13, letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 10 },
  title: { color: colors.text, fontSize: 30, fontWeight: '700', lineHeight: 34, marginBottom: 10 },
  subtitle: { color: colors.textMuted, fontSize: 15, lineHeight: 22 },
  imagePicker: { alignItems: 'center', justifyContent: 'center' },
  bottlePreview: { width: 160, height: 220, borderRadius: 24, resizeMode: 'cover' },
  placeholderBottle: { width: 160, height: 220, borderRadius: 28, backgroundColor: colors.cardAlt, borderWidth: 1, borderColor: colors.borderStrong, alignItems: 'center', justifyContent: 'center' },
  placeholderBottleText: { color: colors.textSoft, fontSize: 15 },
  inlineRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-end' },
  inputWrap: { flex: 1, gap: 8 },
  unitWrap: { width: 130, gap: 8 },
  inputLabel: { color: colors.textSoft, fontSize: 13, textTransform: 'uppercase', letterSpacing: 0.8 },
  input: { backgroundColor: colors.cardAlt, borderRadius: 16, borderWidth: 1, borderColor: colors.borderStrong, color: colors.text, paddingHorizontal: 16, paddingVertical: 14, fontSize: 16 },
  segmentedControl: { flexDirection: 'row', backgroundColor: colors.cardAlt, borderRadius: 16, padding: 4, borderWidth: 1, borderColor: colors.borderStrong },
  segment: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
  segmentActive: { backgroundColor: colors.accent },
  segmentText: { color: colors.textSoft, fontWeight: '600', fontSize: 13 },
  segmentTextActive: { color: colors.dark },
  primaryButton: { backgroundColor: colors.accent, borderRadius: 18, paddingVertical: 15, alignItems: 'center' },
  primaryButtonText: { color: colors.dark, fontSize: 16, fontWeight: '700' },
  mainHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  sectionTitle: { color: colors.text, fontSize: 22, fontWeight: '700' },
  metricValue: { color: colors.text, fontSize: 28, fontWeight: '700', marginTop: 6 },
  goalPill: { backgroundColor: colors.cardAlt, borderRadius: 18, paddingHorizontal: 14, paddingVertical: 12, borderWidth: 1, borderColor: colors.borderStrong, alignItems: 'flex-end' },
  goalPillLabel: { color: colors.textSoft, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.8 },
  goalPillValue: { color: colors.text, fontSize: 16, fontWeight: '700', marginTop: 4 },
  progressTrack: { height: 12, backgroundColor: colors.border, borderRadius: 999, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.accent, borderRadius: 999 },
  bottleStage: { alignItems: 'center', justifyContent: 'center', paddingVertical: 8 },
  bottleShell: { width: 230, height: 380, borderRadius: 34, overflow: 'hidden', backgroundColor: colors.cardAlt, borderWidth: 1, borderColor: colors.borderStrong, position: 'relative' },
  bottleImage: { width: '100%', height: '100%', position: 'absolute' },
  generatedBottle: { position: 'absolute', inset: 18, borderRadius: 26, backgroundColor: '#212938' },
  waterOverlay: { position: 'absolute', left: 24, right: 24, backgroundColor: 'rgba(115, 221, 255, 0.45)', borderBottomLeftRadius: 22, borderBottomRightRadius: 22 },
  dragLine: { position: 'absolute', left: 18, right: 18, height: 20, justifyContent: 'center' },
  dragKnob: { height: 4, borderRadius: 999, backgroundColor: colors.text },
  dragLabel: { position: 'absolute', right: 0, top: -18, color: '#d5ddeb', fontSize: 11, backgroundColor: 'rgba(11,13,18,0.7)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 },
  metricsRow: { flexDirection: 'row', gap: 12 },
  metricCard: { flex: 1, backgroundColor: colors.cardAlt, borderRadius: 18, padding: 14, borderWidth: 1, borderColor: colors.borderStrong },
  metricLabel: { color: colors.textSoft, fontSize: 12, marginBottom: 8 },
  metricStat: { color: colors.text, fontSize: 18, fontWeight: '700' },
  previewCard: { backgroundColor: colors.cardAlt, borderRadius: 22, padding: 16, borderWidth: 1, borderColor: colors.borderStrong, gap: 12 },
  previewLabel: { color: colors.accent, fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.8 },
  previewValue: { color: colors.text, fontSize: 20, fontWeight: '700' },
  secondaryButton: { borderRadius: 18, paddingVertical: 15, alignItems: 'center', borderWidth: 1, borderColor: '#2a374c', backgroundColor: '#141922' },
  secondaryButtonText: { color: '#dbe4f1', fontSize: 16, fontWeight: '600' },
});

import { ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { Card } from '../components/Card';
import { SectionTitle } from '../components/SectionTitle';
import { colors } from '../theme/colors';
import { AppState } from '../types';

export function SettingsScreen({ state, updateState }: { state: AppState; updateState: (patch: Partial<AppState>) => void }) {
  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Card>
        <SectionTitle>Settings</SectionTitle>
        <Text style={styles.subtitle}>Keep the editable preferences here so the core tracking flow stays clean.</Text>
      </Card>
      <Card>
        <Text style={styles.label}>Bottle capacity</Text>
        <TextInput value={String(state.bottleCapacity)} onChangeText={(value) => updateState({ bottleCapacity: Number(value) || 0 })} keyboardType="numeric" style={styles.input} placeholder="32" placeholderTextColor={colors.textSoft} />
        <Text style={styles.label}>Daily goal</Text>
        <TextInput value={String(state.dailyGoal)} onChangeText={(value) => updateState({ dailyGoal: Number(value) || 0 })} keyboardType="numeric" style={styles.input} placeholder="80" placeholderTextColor={colors.textSoft} />
      </Card>
      <Card>
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Notifications enabled</Text>
            <Text style={styles.subtle}>Stored preference for reminder behavior</Text>
          </View>
          <Switch value={state.notificationsEnabled} onValueChange={(notificationsEnabled) => updateState({ notificationsEnabled })} trackColor={{ false: colors.borderStrong, true: colors.accent }} thumbColor={state.notificationsEnabled ? colors.dark : '#dfe5f1'} />
        </View>
      </Card>
      <Card>
        <Text style={styles.label}>Current bottle fill state</Text>
        <Text style={styles.subtle}>{Math.round(state.currentLevel * 100)}% full</Text>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 18, gap: 18, paddingBottom: 120 },
  subtitle: { color: colors.textMuted, fontSize: 15, lineHeight: 22 },
  label: { color: colors.text, fontSize: 16, fontWeight: '600' },
  subtle: { color: colors.textSoft, fontSize: 13, marginTop: 5 },
  input: { backgroundColor: colors.cardAlt, borderRadius: 16, borderWidth: 1, borderColor: colors.borderStrong, color: colors.text, paddingHorizontal: 16, paddingVertical: 14, fontSize: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16 },
});

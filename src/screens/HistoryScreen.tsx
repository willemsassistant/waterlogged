import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Card } from '../components/Card';
import { SectionTitle } from '../components/SectionTitle';
import { colors } from '../theme/colors';
import { IntakeLog, Unit } from '../types';
import { dateLabel, formatAmount } from '../utils/hydration';

export function HistoryScreen({ history, logs, unit }: { history: { day: number; total: number }[]; logs: IntakeLog[]; unit: Unit }) {
  const recentLogs = [...logs].sort((a, b) => b.timestamp - a.timestamp).slice(0, 12);
  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Card>
        <SectionTitle>History</SectionTitle>
        <Text style={styles.subtitle}>Recent daily totals and individual drink logs so the app feels trustworthy, not fuzzy.</Text>
      </Card>
      <Card>
        <SectionTitle>Daily totals</SectionTitle>
        {history.length ? history.map((entry) => (
          <View key={entry.day} style={styles.row}>
            <Text style={styles.label}>{dateLabel(entry.day)}</Text>
            <Text style={styles.value}>{formatAmount(entry.total)} {unit}</Text>
          </View>
        )) : <Text style={styles.empty}>No history yet.</Text>}
      </Card>
      <Card>
        <SectionTitle>Recent logs</SectionTitle>
        {recentLogs.length ? recentLogs.map((log) => (
          <View key={log.id} style={styles.row}>
            <View>
              <Text style={styles.label}>{new Date(log.timestamp).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</Text>
              <Text style={styles.subtle}>{dateLabel(log.timestamp)}</Text>
            </View>
            <Text style={styles.value}>+{formatAmount(log.amount)} {log.unit}</Text>
          </View>
        )) : <Text style={styles.empty}>Start logging water and your drink history will show up here.</Text>}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 18, gap: 18, paddingBottom: 120 },
  subtitle: { color: colors.textMuted, fontSize: 15, lineHeight: 22 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderStrong },
  label: { color: colors.text, fontSize: 15, fontWeight: '600' },
  subtle: { color: colors.textSoft, fontSize: 12, marginTop: 3 },
  value: { color: colors.accent, fontSize: 15, fontWeight: '700' },
  empty: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
});

import { Alert, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Card } from '../components/Card';
import { SectionTitle } from '../components/SectionTitle';
import { colors } from '../theme/colors';
import * as Notifications from 'expo-notifications';
import { useEffect, useState } from 'react';

export function RemindersScreen({
  enabled,
  reminderMinutes,
  onToggle,
}: {
  enabled: boolean;
  reminderMinutes: number;
  onToggle: (value: boolean) => void;
}) {
  const [permissionLabel, setPermissionLabel] = useState('Checking notification permission…');

  useEffect(() => {
    (async () => {
      const settings = await Notifications.getPermissionsAsync();
      setPermissionLabel(settings.granted ? 'Notifications are allowed.' : 'Notifications are not enabled yet.');
    })();
  }, []);

  const requestPermission = async () => {
    const settings = await Notifications.requestPermissionsAsync();
    setPermissionLabel(settings.granted ? 'Notifications are allowed.' : 'Notifications are still off.');
    if (!settings.granted) Alert.alert('Notifications disabled', 'Turn notifications on in iOS settings if you want inactivity nudges to actually fire.');
  };

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Card>
        <SectionTitle>Reminders</SectionTitle>
        <Text style={styles.subtitle}>This screen owns the inactivity reminder behavior so Home can stay focused on drinking, not settings clutter.</Text>
      </Card>
      <Card>
        <View style={styles.rowTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>90-minute inactivity nudges</Text>
            <Text style={styles.subtle}>Current interval: {reminderMinutes} minutes</Text>
          </View>
          <Switch value={enabled} onValueChange={onToggle} trackColor={{ false: colors.borderStrong, true: colors.accent }} thumbColor={enabled ? colors.dark : '#dfe5f1'} />
        </View>
        <Text style={styles.note}>When this is on, the app should eventually reschedule a reminder whenever you log water. That plumbing is the next piece to wire fully.</Text>
      </Card>
      <Card>
        <SectionTitle>Permission status</SectionTitle>
        <Text style={styles.note}>{permissionLabel}</Text>
        <Text onPress={requestPermission} style={styles.link}>Request / refresh notification permission</Text>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 18, gap: 18, paddingBottom: 120 },
  subtitle: { color: colors.textMuted, fontSize: 15, lineHeight: 22 },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  label: { color: colors.text, fontSize: 17, fontWeight: '600' },
  subtle: { color: colors.textSoft, fontSize: 13, marginTop: 5 },
  note: { color: colors.textMuted, fontSize: 14, lineHeight: 21 },
  link: { color: colors.accent, fontSize: 15, fontWeight: '600' },
});

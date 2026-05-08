import 'react-native-gesture-handler';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView, StyleSheet, Text } from 'react-native';
import { HomeScreen } from './src/screens/HomeScreen';
import { HistoryScreen } from './src/screens/HistoryScreen';
import { RemindersScreen } from './src/screens/RemindersScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { useWaterlogged } from './src/state/useWaterlogged';
import { colors } from './src/theme/colors';
import { RootTabParamList } from './src/types';

const Tab = createBottomTabNavigator<RootTabParamList>();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.bg,
    card: colors.card,
    text: colors.text,
    border: colors.border,
    primary: colors.accent,
    notification: colors.accent,
  },
};

function IconLabel({ text, focused }: { text: string; focused: boolean }) {
  return <Text style={{ color: focused ? colors.accent : colors.textSoft, fontSize: 11, fontWeight: focused ? '700' : '500' }}>{text}</Text>;
}

export default function App() {
  const water = useWaterlogged();

  if (!water.loaded) {
    return (
      <SafeAreaView style={styles.loadingScreen}>
        <StatusBar style="light" />
        <Text style={styles.loadingText}>Loading Waterlogged…</Text>
      </SafeAreaView>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      <StatusBar style="light" />
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: styles.tabBar,
          tabBarShowLabel: false,
        }}
      >
        <Tab.Screen
          name="Home"
          options={{ tabBarIcon: ({ focused }) => <IconLabel text="HOME" focused={focused} /> }}
        >
          {() => (
            <HomeScreen
              state={water.state}
              todayTotal={water.todayTotal}
              lastLog={water.lastLog}
              updateState={water.updateState}
              addLog={water.addLog}
            />
          )}
        </Tab.Screen>
        <Tab.Screen
          name="History"
          options={{ tabBarIcon: ({ focused }) => <IconLabel text="HISTORY" focused={focused} /> }}
        >
          {() => <HistoryScreen history={water.history} logs={water.state.logs} unit={water.state.unit} />}
        </Tab.Screen>
        <Tab.Screen
          name="Reminders"
          options={{ tabBarIcon: ({ focused }) => <IconLabel text="REMIND" focused={focused} /> }}
        >
          {() => (
            <RemindersScreen
              enabled={water.state.notificationsEnabled}
              reminderMinutes={water.state.reminderMinutes}
              onToggle={(notificationsEnabled) => water.updateState({ notificationsEnabled })}
            />
          )}
        </Tab.Screen>
        <Tab.Screen
          name="Settings"
          options={{ tabBarIcon: ({ focused }) => <IconLabel text="SETTINGS" focused={focused} /> }}
        >
          {() => <SettingsScreen state={water.state} updateState={water.updateState} />}
        </Tab.Screen>
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingScreen: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: colors.text, fontSize: 18 },
  tabBar: {
    backgroundColor: colors.card,
    borderTopColor: colors.border,
    height: 86,
    paddingBottom: 18,
    paddingTop: 12,
  },
});

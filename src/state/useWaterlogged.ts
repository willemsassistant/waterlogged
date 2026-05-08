import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useMemo, useState } from 'react';
import { AppState, IntakeLog } from '../types';
import { groupedHistory, startOfDay } from '../utils/hydration';

export const STORAGE_KEY = 'waterlogged-state-v2';

export const DEFAULT_STATE: AppState = {
  imageUri: null,
  bottleCapacity: 32,
  dailyGoal: 80,
  unit: 'oz',
  currentLevel: 1,
  logs: [],
  notificationsEnabled: true,
  reminderMinutes: 90,
};

export function useWaterlogged() {
  const [state, setState] = useState<AppState>(DEFAULT_STATE);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as AppState;
          setState({ ...DEFAULT_STATE, ...parsed });
        }
      } catch (error) {
        console.error('Failed to load state', error);
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch((error) => {
      console.error('Failed to save state', error);
    });
  }, [loaded, state]);

  const todayStart = startOfDay(Date.now());
  const todaysLogs = useMemo(
    () => state.logs.filter((log) => log.timestamp >= todayStart).sort((a, b) => b.timestamp - a.timestamp),
    [state.logs, todayStart]
  );
  const todayTotal = useMemo(() => todaysLogs.reduce((sum, log) => sum + log.amount, 0), [todaysLogs]);
  const history = useMemo(() => groupedHistory(state.logs).slice(0, 14), [state.logs]);
  const lastLog = todaysLogs[0] ?? null;

  const updateState = (patch: Partial<AppState>) => {
    setState((current) => ({ ...current, ...patch }));
  };

  const addLog = (amount: number, nextLevel: number) => {
    const log: IntakeLog = {
      id: `${Date.now()}`,
      timestamp: Date.now(),
      amount: Number(amount.toFixed(2)),
      unit: state.unit,
    };
    setState((current) => ({
      ...current,
      currentLevel: Number(nextLevel.toFixed(4)),
      logs: [...current.logs, log],
    }));
  };

  return {
    state,
    loaded,
    todayTotal,
    todaysLogs,
    history,
    lastLog,
    updateState,
    addLog,
  };
}

export type Unit = 'oz' | 'ml';

export type IntakeLog = {
  id: string;
  timestamp: number;
  amount: number;
  unit: Unit;
};

export type AppState = {
  imageUri: string | null;
  bottleCapacity: number;
  dailyGoal: number;
  unit: Unit;
  currentLevel: number;
  logs: IntakeLog[];
  notificationsEnabled: boolean;
  reminderMinutes: number;
};

export type RootTabParamList = {
  Home: undefined;
  History: undefined;
  Reminders: undefined;
  Settings: undefined;
};


import { DiaryEntry, MoodRecord, Habit, HealthRecord, Resolution, WeeklyReport, Transaction, Account, SavingsGoal } from '../types';

const STORAGE_KEYS = {
  DIARY: 'ls_diary',
  MOOD: 'ls_mood',
  HABITS: 'ls_habits',
  HEALTH: 'ls_health',
  RESOLUTIONS: 'ls_resolutions',
  WEEKLY_REPORTS: 'ls_weekly_reports',
  FINANCE_TXS: 'ls_finance_txs',
  FINANCE_ACCS: 'ls_finance_accs',
  FINANCE_GOALS: 'ls_finance_goals',
  FINANCE_BUDGET: 'ls_finance_budget'
};

const get = <T>(key: string, defaultValue: T): T => {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : defaultValue;
  } catch (e) {
    return defaultValue;
  }
};

const set = <T>(key: string, value: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e: any) {
    if (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED') {
       throw new Error("STORAGE_FULL");
    }
    throw e;
  }
};

export const calculateStreak = (dates: string[]): number => {
  if (!dates.length) return 0;
  const sorted = [...dates].sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
  const unique = Array.from(new Set(sorted));
  const today = new Date().toLocaleDateString('en-CA');
  const yesterday = new Date(Date.now() - 86400000).toLocaleDateString('en-CA');
  if (unique[0] !== today && unique[0] !== yesterday) return 0;
  let streak = 1;
  let current = new Date(unique[0]);
  for (let i = 1; i < unique.length; i++) {
    const prevDate = new Date(unique[i]);
    const diffTime = Math.abs(current.getTime() - prevDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    if (diffDays === 1) {
      streak++;
      current = prevDate;
    } else {
      break;
    }
  }
  return streak;
};

export const getStorageUsage = () => {
  let total = 0;
  for (const key in localStorage) {
    if (localStorage.hasOwnProperty(key)) {
      total += (localStorage[key].length + key.length) * 2;
    }
  }
  const sizeMB = total / 1024 / 1024;
  const limitMB = 5; 
  const percentage = Math.min(100, (sizeMB / limitMB) * 100);
  return { used: sizeMB.toFixed(2), percent: percentage.toFixed(1), isFull: percentage > 90 };
};

export const diaryService = {
  getAll: () => get<DiaryEntry[]>(STORAGE_KEYS.DIARY, []),
  save: (entries: DiaryEntry[]) => set(STORAGE_KEYS.DIARY, entries),
  add: (entry: DiaryEntry) => {
    const entries = diaryService.getAll();
    set(STORAGE_KEYS.DIARY, [entry, ...entries]);
  },
  update: (entry: DiaryEntry) => {
    const entries = diaryService.getAll();
    const updated = entries.map(e => e.id === entry.id ? entry : e);
    set(STORAGE_KEYS.DIARY, updated);
  },
  delete: (id: string) => {
    const entries = diaryService.getAll();
    set(STORAGE_KEYS.DIARY, entries.filter(e => e.id !== id));
  }
};

export const moodService = {
  getAll: () => get<MoodRecord[]>(STORAGE_KEYS.MOOD, []),
  save: (records: MoodRecord[]) => set(STORAGE_KEYS.MOOD, records),
};

export const habitService = {
  getAll: () => get<Habit[]>(STORAGE_KEYS.HABITS, []),
  save: (habits: Habit[]) => set(STORAGE_KEYS.HABITS, habits),
};

export const healthService = {
  getAll: () => get<HealthRecord[]>(STORAGE_KEYS.HEALTH, []),
  save: (records: HealthRecord[]) => set(STORAGE_KEYS.HEALTH, records),
};

export const weeklyReportService = {
  getAll: () => get<WeeklyReport[]>(STORAGE_KEYS.WEEKLY_REPORTS, []),
  save: (reports: WeeklyReport[]) => set(STORAGE_KEYS.WEEKLY_REPORTS, reports),
};

export const miscService = {
  getResolutions: () => get<Resolution[]>(STORAGE_KEYS.RESOLUTIONS, []),
  saveResolutions: (res: Resolution[]) => set(STORAGE_KEYS.RESOLUTIONS, res),
};

// Added financeService to resolve errors in FinanceHealth.tsx
export const financeService = {
  getTransactions: () => get<Transaction[]>(STORAGE_KEYS.FINANCE_TXS, []),
  saveTransactions: (txs: Transaction[]) => set(STORAGE_KEYS.FINANCE_TXS, txs),
  getAccounts: () => get<Account[]>(STORAGE_KEYS.FINANCE_ACCS, []),
  saveAccounts: (accs: Account[]) => set(STORAGE_KEYS.FINANCE_ACCS, accs),
  getGoals: () => get<SavingsGoal[]>(STORAGE_KEYS.FINANCE_GOALS, []),
  saveGoals: (goals: SavingsGoal[]) => set(STORAGE_KEYS.FINANCE_GOALS, goals),
  getBudgets: () => get<{ monthly: number }>(STORAGE_KEYS.FINANCE_BUDGET, { monthly: 0 }),
  saveBudgets: (b: { monthly: number }) => set(STORAGE_KEYS.FINANCE_BUDGET, b),
};

export const dataService = {
  exportData: () => {
    const data = {
      diary: diaryService.getAll(),
      mood: moodService.getAll(),
      habits: habitService.getAll(),
      health: healthService.getAll(),
      resolutions: miscService.getResolutions(),
      weekly_reports: weeklyReportService.getAll(),
      finance_txs: financeService.getTransactions(),
      finance_accs: financeService.getAccounts(),
      finance_goals: financeService.getGoals(),
      finance_budget: financeService.getBudgets()
    };
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lifesync_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  },
  importData: (file: File) => {
    return new Promise<void>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target?.result as string);
          if (data.diary) set(STORAGE_KEYS.DIARY, data.diary);
          if (data.mood) set(STORAGE_KEYS.MOOD, data.mood);
          if (data.habits) set(STORAGE_KEYS.HABITS, data.habits);
          if (data.health) set(STORAGE_KEYS.HEALTH, data.health);
          if (data.resolutions) set(STORAGE_KEYS.RESOLUTIONS, data.resolutions);
          if (data.weekly_reports) set(STORAGE_KEYS.WEEKLY_REPORTS, data.weekly_reports);
          if (data.finance_txs) set(STORAGE_KEYS.FINANCE_TXS, data.finance_txs);
          if (data.finance_accs) set(STORAGE_KEYS.FINANCE_ACCS, data.finance_accs);
          if (data.finance_goals) set(STORAGE_KEYS.FINANCE_GOALS, data.finance_goals);
          if (data.finance_budget) set(STORAGE_KEYS.FINANCE_BUDGET, data.finance_budget);
          resolve();
        } catch (err) {
          reject(err);
        }
      };
      reader.readAsText(file);
    });
  },
  clearAll: () => {
    localStorage.clear();
    window.location.reload();
  }
};

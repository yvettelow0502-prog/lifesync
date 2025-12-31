
export interface DiaryEntry {
  id: string;
  date: string; // ISO string
  content: string;
  weather: 'sunny' | 'cloudy' | 'rainy' | 'snowy';
  location: string;
  tags: string[];
  sentiment?: string; // AI Generated
}

export interface MoodRecord {
  id: string;
  date: string;
  level: 1 | 2 | 3 | 4 | 5; // 1 (Bad) to 5 (Great)
  note: string;
}

export interface Habit {
  id: string;
  title: string;
  category: 'health' | 'learning' | 'mindfulness' | 'other';
  frequency: 'daily' | 'weekly';
  completedDates: string[]; // ISO date strings (YYYY-MM-DD)
}

export interface HealthRecord {
  id: string;
  date: string;
  weight: number;
  height: number;
}

// Added finance interfaces to resolve errors in FinanceHealth.tsx
export interface Transaction {
  id: string;
  date: string;
  amount: number;
  type: 'expense' | 'income' | 'transfer';
  category: string;
  description: string;
  accountId: string;
  toAccountId?: string;
  toGoalId?: string;
}

export interface Account {
  id: string;
  name: string;
  type: 'cash' | 'bank' | 'wallet' | 'credit';
  initialBalance: number;
  isLiability?: boolean;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
}

export type ResolutionCategory = 'health' | 'finance' | 'learning' | 'travel' | 'relationships' | 'career' | 'other';
export type ResolutionStatus = 'active' | 'completed';

export interface Resolution {
  id: string;
  title: string;
  description?: string;
  category: ResolutionCategory;
  createdAt: string; // ISO Date
  status: ResolutionStatus;
  completedAt?: string; // ISO Date
  reflection?: string; // Thoughts after completion
}

export interface WeeklyReport {
  id: string;
  generatedDate: string; // ISO string
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  headline: string;
  article: string;
}

export type View = 'dashboard' | 'diary' | 'mood' | 'habits' | 'health' | 'calendar' | 'report' | 'settings' | 'resolutions';

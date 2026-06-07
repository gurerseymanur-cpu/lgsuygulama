export interface ExamSubject {
  correct: number;
  incorrect: number;
  net: number;
}

export interface ExamHistoryItem {
  id: string; // unique timestamp
  name: string;
  date: string;
  subjects: {
    [key: string]: ExamSubject;
  };
  totalNet: number;
  verbalNet: number;
  numericalNet: number;
  score: number;
  weakTopics: string[];
}

export interface PlannerTask {
  id: string;
  subject: string;
  topic: string;
  desc: string;
  xp: number;
  isWeakTopicTarget?: boolean;
}

export interface WeeklySchedule {
  [key: string]: PlannerTask[];
}

export interface NotificationItem {
  id: string;
  text: string;
  time: string;
  unread: boolean;
  icon: string;
}

export interface Badge {
  id: string;
  name: string;
  desc: string;
  icon: string;
  howToGet: string;
  xpReward: number;
}

export interface UserState {
  isLoggedIn: boolean;
  username: string;
  school: string;
  targetScore: number;
  level: number;
  xp: number;
  streak: number;
  lastActiveDate: string;
  unlockedBadges: string[];
  examsHistory: ExamHistoryItem[];
  weakTopics: string[];
  completedPlanTasks: string[];
  notifications: NotificationItem[];
  theme?: string;
}

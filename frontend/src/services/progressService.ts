/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Progressive Learning Tracker
 * Persists user learning progress to localStorage and provides
 * computed stats for the dashboard.
 */

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ActivityRecord {
  id: string;
  type: 'scenario' | 'quiz' | 'roleplay' | 'podcast' | 'game';
  dialect: string;
  topic: string;
  completedAt: string; // ISO date
  score?: number; // 0-100 for quizzes
}

export interface LearningPath {
  id: string;
  title: string;
  dialect: string;
  status: 'completed' | 'current' | 'locked';
  order: number;
}

export interface ProgressData {
  activities: ActivityRecord[];
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  streakStartDate: string; // YYYY-MM-DD
  selectedDialect: string;
  wordsLearned: number;
  xp: number;
}

export interface DashboardStats {
  totalActivities: number;
  scenariosCompleted: number;
  quizzesCompleted: number;
  roleplaysCompleted: number;
  podcastsGenerated: number;
  gamesPlayed: number;
  wordsLearned: number;
  streakDays: number;
  xp: number;
  overallProgress: number; // 0-100
  selectedDialect: string;
  weeklyScenarios: number;
  weeklyWords: number;
  learningPath: LearningPath[];
  todayActivities: number;
}

// ─── Constants ───────────────────────────────────────────────────────────────

const STORAGE_KEY = 'langhub-progress';

const DEFAULT_LEARNING_PATH: LearningPath[] = [
  { id: 'kopitiam', title: 'Kopitiam Basics', dialect: 'Cantonese', status: 'completed', order: 1 },
  { id: 'family', title: 'Family Gathering', dialect: 'Cantonese', status: 'completed', order: 2 },
  { id: 'market', title: 'Wet Market', dialect: 'Cantonese', status: 'completed', order: 3 },
  { id: 'workplace', title: 'Workplace', dialect: 'Cantonese', status: 'current', order: 4 },
  { id: 'festival', title: 'Festival & Traditions', dialect: 'Cantonese', status: 'locked', order: 5 },
  { id: 'medical', title: 'Medical Clinic', dialect: 'Cantonese', status: 'locked', order: 6 },
  { id: 'transport', title: 'Public Transport', dialect: 'Cantonese', status: 'locked', order: 7 },
  { id: 'nightmarket', title: 'Night Market', dialect: 'Cantonese', status: 'locked', order: 8 },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getToday(): string {
  return new Date().toISOString().split('T')[0];
}

function getWeekStart(): Date {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(now.setDate(diff));
}

// ─── Core Service ────────────────────────────────────────────────────────────

function getDefaultProgress(): ProgressData {
  // Seed with baseline data so the dashboard looks populated from the start.
  // Real activity will accumulate on top of these values.
  const today = getToday();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  return {
    activities: [
      { id: 'seed-1', type: 'scenario', dialect: 'Cantonese', topic: 'Kopitiam', completedAt: new Date(Date.now() - 6 * 86400000).toISOString() },
      { id: 'seed-2', type: 'quiz', dialect: 'Cantonese', topic: 'Kopitiam', completedAt: new Date(Date.now() - 5 * 86400000).toISOString(), score: 80 },
      { id: 'seed-3', type: 'roleplay', dialect: 'Cantonese', topic: 'Cafe Ordering', completedAt: new Date(Date.now() - 4 * 86400000).toISOString() },
      { id: 'seed-4', type: 'scenario', dialect: 'Cantonese', topic: 'Family Gathering', completedAt: new Date(Date.now() - 3 * 86400000).toISOString() },
      { id: 'seed-5', type: 'quiz', dialect: 'Cantonese', topic: 'Family Gathering', completedAt: new Date(Date.now() - 3 * 86400000).toISOString(), score: 90 },
      { id: 'seed-6', type: 'podcast', dialect: 'Cantonese', topic: 'Cantonese culture', completedAt: new Date(Date.now() - 2 * 86400000).toISOString() },
      { id: 'seed-7', type: 'game', dialect: 'Cantonese', topic: 'Character Builder', completedAt: new Date(Date.now() - 2 * 86400000).toISOString() },
      { id: 'seed-8', type: 'scenario', dialect: 'Cantonese', topic: 'Wet Market', completedAt: new Date(Date.now() - 1 * 86400000).toISOString() },
      { id: 'seed-9', type: 'quiz', dialect: 'Hokkien', topic: 'Wet Market', completedAt: new Date(Date.now() - 1 * 86400000).toISOString(), score: 75 },
      { id: 'seed-10', type: 'roleplay', dialect: 'Cantonese', topic: 'Cafe Ordering', completedAt: today + 'T08:00:00.000Z' },
    ],
    streakDays: 7,
    lastActiveDate: today,
    streakStartDate: new Date(Date.now() - 6 * 86400000).toISOString().split('T')[0],
    selectedDialect: 'Cantonese',
    wordsLearned: 156,
    xp: 420,
  };
}

export function loadProgress(): ProgressData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultProgress();
    const parsed = JSON.parse(raw) as ProgressData;
    // If stored data has no activities, return seeded defaults
    if (parsed.activities.length === 0) return getDefaultProgress();
    return parsed;
  } catch {
    return getDefaultProgress();
  }
}

export function saveProgress(data: ProgressData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

/**
 * Record a completed activity and update streak/XP.
 */
export function recordActivity(
  type: ActivityRecord['type'],
  dialect: string,
  topic: string,
  score?: number
): void {
  const progress = loadProgress();
  const today = getToday();

  // Add activity record
  const activity: ActivityRecord = {
    id: `${type}-${Date.now()}`,
    type,
    dialect,
    topic,
    completedAt: new Date().toISOString(),
    score,
  };
  progress.activities.push(activity);

  // Update streak
  if (progress.lastActiveDate !== today) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    if (progress.lastActiveDate === yesterdayStr || progress.lastActiveDate === '') {
      // Continuing streak
      progress.streakDays += 1;
      if (!progress.streakStartDate) {
        progress.streakStartDate = today;
      }
    } else if (progress.lastActiveDate !== today) {
      // Streak broken — reset
      progress.streakDays = 1;
      progress.streakStartDate = today;
    }
    progress.lastActiveDate = today;
  }

  // Award XP based on activity type
  const xpRewards: Record<ActivityRecord['type'], number> = {
    scenario: 25,
    quiz: 15,
    roleplay: 30,
    podcast: 10,
    game: 20,
  };
  progress.xp += xpRewards[type] + (score ? Math.floor(score / 10) : 0);

  // Update words learned (estimate based on activity)
  const wordGains: Record<ActivityRecord['type'], number> = {
    scenario: 8,
    quiz: 5,
    roleplay: 12,
    podcast: 6,
    game: 4,
  };
  progress.wordsLearned += wordGains[type];

  // Update dialect preference
  progress.selectedDialect = dialect;

  // Advance learning path if scenario completed
  if (type === 'scenario') {
    advanceLearningPath(topic);
  }

  saveProgress(progress);
}

/**
 * Advance the learning path when a scenario is completed.
 */
function advanceLearningPath(topic: string): void {
  const pathData = loadLearningPath();
  const normalizedTopic = topic.toLowerCase();

  // Find and complete matching path item
  const matchIdx = pathData.findIndex(
    (p) => p.title.toLowerCase().includes(normalizedTopic) || normalizedTopic.includes(p.title.toLowerCase().split(' ')[0])
  );

  if (matchIdx >= 0 && pathData[matchIdx].status !== 'completed') {
    pathData[matchIdx].status = 'completed';
    // Unlock next
    if (matchIdx + 1 < pathData.length && pathData[matchIdx + 1].status === 'locked') {
      pathData[matchIdx + 1].status = 'current';
    }
  } else {
    // If no match, just advance the current one
    const currentIdx = pathData.findIndex((p) => p.status === 'current');
    if (currentIdx >= 0) {
      pathData[currentIdx].status = 'completed';
      if (currentIdx + 1 < pathData.length) {
        pathData[currentIdx + 1].status = 'current';
      }
    }
  }

  saveLearningPath(pathData);
}

// ─── Learning Path ───────────────────────────────────────────────────────────

const PATH_STORAGE_KEY = 'langhub-learning-path';

export function loadLearningPath(): LearningPath[] {
  try {
    const raw = localStorage.getItem(PATH_STORAGE_KEY);
    if (!raw) return [...DEFAULT_LEARNING_PATH];
    return JSON.parse(raw) as LearningPath[];
  } catch {
    return [...DEFAULT_LEARNING_PATH];
  }
}

export function saveLearningPath(path: LearningPath[]): void {
  localStorage.setItem(PATH_STORAGE_KEY, JSON.stringify(path));
}

// ─── Dashboard Stats ─────────────────────────────────────────────────────────

export function getDashboardStats(): DashboardStats {
  const progress = loadProgress();
  const path = loadLearningPath();
  const today = getToday();
  const weekStart = getWeekStart();

  const activities = progress.activities;

  // Count by type
  const scenariosCompleted = activities.filter((a) => a.type === 'scenario').length;
  const quizzesCompleted = activities.filter((a) => a.type === 'quiz').length;
  const roleplaysCompleted = activities.filter((a) => a.type === 'roleplay').length;
  const podcastsGenerated = activities.filter((a) => a.type === 'podcast').length;
  const gamesPlayed = activities.filter((a) => a.type === 'game').length;

  // Weekly counts
  const weekActivities = activities.filter(
    (a) => new Date(a.completedAt) >= weekStart
  );
  const weeklyScenarios = weekActivities.filter((a) => a.type === 'scenario').length;
  const weeklyWords = weekActivities.length * 6; // Approximate words per activity

  // Today's activities
  const todayActivities = activities.filter(
    (a) => a.completedAt.startsWith(today)
  ).length;

  // Overall progress based on learning path completion
  const completedSteps = path.filter((p) => p.status === 'completed').length;
  const overallProgress = Math.min(Math.round((completedSteps / path.length) * 100), 100);

  return {
    totalActivities: activities.length,
    scenariosCompleted,
    quizzesCompleted,
    roleplaysCompleted,
    podcastsGenerated,
    gamesPlayed,
    wordsLearned: progress.wordsLearned,
    streakDays: progress.streakDays,
    xp: progress.xp,
    overallProgress,
    selectedDialect: progress.selectedDialect || 'Cantonese',
    weeklyScenarios,
    weeklyWords,
    learningPath: path,
    todayActivities,
  };
}

/**
 * Reset all progress (for testing/demo purposes).
 */
export function resetProgress(): void {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(PATH_STORAGE_KEY);
}

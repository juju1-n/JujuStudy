import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  Maximize2,
  Minimize2,
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  Flame,
  Clock,
  Target,
  BarChart3,
  ListTodo,
  Timer as TimerIcon,
  Settings as SettingsIcon,
  Sparkles,
  Sun,
  Moon,
  Bell,
  BellRing,
  BookOpen,
  Calendar,
  TrendingUp,
  Award,
  Link2,
  ChevronRight,
  Shuffle,
  Users,
  Trophy,
  Download,
  Upload,
} from 'lucide-react';

// ============================================================================
// Types & Interfaces
// ============================================================================

type SessionMode = 'study' | 'shortBreak' | 'longBreak';
type Priority = 'low' | 'medium' | 'high';
type AccentTheme = 'lavender' | 'rose' | 'emerald' | 'amber' | 'sky';
type TimerStyle = 'ring' | 'digital' | 'minimal-bar';
type SoundType = 'chime' | 'bell' | 'marimba' | 'none';
type ActiveTab = 'dashboard' | 'tasks' | 'wheel' | 'analytics' | 'settings';

interface StudyTask {
  id: string;
  title: string;
  subject: string;
  priority: Priority;
  completed: boolean;
  estimatedPomodoros: number;
  completedPomodoros: number;
  createdAt: string;
  dueDate: string;
}

interface CompletedSession {
  id: string;
  mode: SessionMode;
  durationSeconds: number;
  completedAt: string; // ISO string
  taskId?: string;
  taskTitle?: string;
  subject?: string;
}

interface UserSettings {
  studyDurations: {
    study: number; // minutes: 25, 45, 50, 60, 90, or custom
    shortBreak: number;
    longBreak: number;
  };
  customStudyMinutes: number;
  longBreakInterval: number;
  autoStartNext: boolean;
  dailyGoalMinutes: number;
  darkMode: boolean;
  accentTheme: AccentTheme;
  timerStyle: TimerStyle;
  notificationSound: SoundType;
  browserNotifications: boolean;
  userName: string;
}

// ============================================================================
// Constants & Presets
// ============================================================================

const STUDY_PRESETS = [25, 45, 50, 60, 90];
const DEFAULT_SUBJECTS = [
  'الرياضيات',
  'العلوم والحاسوب',
  'اللغات والأدب',
  'الدراسات والبحث',
  'مراجعة عامة'
];

const CUSTOM_SUBJECTS_KEY = 'jujustudy_custom_subjects_v1';

const DAILY_QUOTES = [
  {
    text: 'التركيز العميق يشبه العدسة المكبرة: يجمع كل طاقتك في نقطة واحدة حتى يشتعل الإنجاز.',
    author: 'فلسفة التعلّم العميق',
  },
  {
    text: 'لسنا بحاجة إلى ساعات لا تنتهي؛ نحتاج إلى دقائق صافية بلا تشتت تتراكم يوماً بعد يوم.',
    author: 'إيقاع JujuStudy',
  },
  {
    text: 'الاستراحة الواعية ليست توقفاً عن التقدم، بل هي شحن للذهن ليواصل بصفاء أعلى.',
    author: 'قاعدة الإيقاع المتوازن',
  },
  {
    text: 'خطوة صغيرة تُنجَز في جلسة هادئة تتفوق على خطط مثالية تبقى حبيسة الانتظار.',
    author: 'منهج الإنجاز الهادئ',
  },
  {
    text: 'رتّب فكرة واحدة، اضبط عدّادك، واسمح للهدوء أن يصنع الفارق في يومك الدراسي.',
    author: 'مفكرة التركيز اليومي',
  },
  {
    text: 'الانضباط اللطيف هو أن تعود إلى مهامك برفق ووضوح كلما انحرف انتباهك.',
    author: 'فن الانتباه',
  },
  {
    text: 'كل جلسة مكتملة هي حجر أساس يبني ثقتك بنفسك قبل الامتحان وبعده.',
    author: 'ذاكرة الإنجاز',
  },
];

const ACCENT_PALETTES: Record<
  AccentTheme,
  {
    name: string;
    primaryText: string;
    primaryBg: string;
    primaryBgHover: string;
    softBg: string;
    softBorder: string;
    ringStroke: string;
    glowShadow: string;
    badgeText: string;
    swatch: string;
  }
> = {
  lavender: {
    name: 'لافندر هادئ',
    primaryText: 'text-violet-400',
    primaryBg: 'bg-violet-600',
    primaryBgHover: 'hover:bg-violet-500',
    softBg: 'bg-violet-500/15',
    softBorder: 'border-violet-400/30',
    ringStroke: '#a78bfa',
    glowShadow: 'shadow-[0_0_40px_-10px_rgba(167,139,250,0.45)]',
    badgeText: 'text-violet-300',
    swatch: 'bg-violet-400',
  },
  rose: {
    name: 'وردي دافئ',
    primaryText: 'text-rose-400',
    primaryBg: 'bg-rose-600',
    primaryBgHover: 'hover:bg-rose-500',
    softBg: 'bg-rose-500/15',
    softBorder: 'border-rose-400/30',
    ringStroke: '#fb7185',
    glowShadow: 'shadow-[0_0_40px_-10px_rgba(251,113,133,0.45)]',
    badgeText: 'text-rose-300',
    swatch: 'bg-rose-400',
  },
  emerald: {
    name: 'زمردي مريح',
    primaryText: 'text-emerald-400',
    primaryBg: 'bg-emerald-600',
    primaryBgHover: 'hover:bg-emerald-500',
    softBg: 'bg-emerald-500/15',
    softBorder: 'border-emerald-400/30',
    ringStroke: '#34d399',
    glowShadow: 'shadow-[0_0_40px_-10px_rgba(52,211,153,0.45)]',
    badgeText: 'text-emerald-300',
    swatch: 'bg-emerald-400',
  },
  amber: {
    name: 'عنبر دافئ',
    primaryText: 'text-amber-400',
    primaryBg: 'bg-amber-600',
    primaryBgHover: 'hover:bg-amber-500',
    softBg: 'bg-amber-500/15',
    softBorder: 'border-amber-400/30',
    ringStroke: '#fbbf24',
    glowShadow: 'shadow-[0_0_40px_-10px_rgba(251,191,36,0.45)]',
    badgeText: 'text-amber-300',
    swatch: 'bg-amber-400',
  },
  sky: {
    name: 'أزرق ليلي',
    primaryText: 'text-sky-400',
    primaryBg: 'bg-sky-600',
    primaryBgHover: 'hover:bg-sky-500',
    softBg: 'bg-sky-500/15',
    softBorder: 'border-sky-400/30',
    ringStroke: '#38bdf8',
    glowShadow: 'shadow-[0_0_40px_-10px_rgba(56,189,248,0.45)]',
    badgeText: 'text-sky-300',
    swatch: 'bg-sky-400',
  },
};

const WHEEL_COLORS = [
  '#8b5cf6',
  '#ec4899',
  '#10b981',
  '#f59e0b',
  '#0ea5e9',
  '#a855f7',
  '#14b8a6',
  '#f97316',
];

const DEFAULT_SETTINGS: UserSettings = {
  studyDurations: {
    study: 25,
    shortBreak: 5,
    longBreak: 15,
  },
  customStudyMinutes: 35,
  longBreakInterval: 4,
  autoStartNext: false,
  dailyGoalMinutes: 120,
  darkMode: true,
  accentTheme: 'lavender',
  timerStyle: 'ring',
  notificationSound: 'chime',
  browserNotifications: false,
  userName: 'صديقي المجتهد',
};

const STORAGE_KEYS = {
  TASKS: 'jujustudy_tasks_v1',
  SESSIONS: 'jujustudy_sessions_v1',
  SETTINGS: 'jujustudy_settings_v1',
  ACTIVE_TASK: 'jujustudy_active_task_v1',
  WHEEL_NAMES: 'jujustudy_wheel_names_v1',
};

// ============================================================================
// Helper Functions
// ============================================================================

function getTodayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatSecondsToMMSS(totalSec: number): string {
  const clamped = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatDurationArabic(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins} د`;
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  return remMins > 0 ? `${hrs} س ${remMins} د` : `${hrs} س`;
}

function getDailyQuote() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  return DAILY_QUOTES[dayOfYear % DAILY_QUOTES.length];
}

function getGreetingArabic(hour: number): string {
  if (hour >= 5 && hour < 12) return 'صباح التركيز والهدوء';
  if (hour >= 12 && hour < 17) return 'مساء الإنجاز الواضح';
  if (hour >= 17 && hour < 22) return 'أمسية مذاكرة دافئة';
  return 'سهرة هادئة وتركيز عميق';
}

function parseNamesInput(raw: string): string[] {
  return raw
    .split(/[,\n،]+/)
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

}

// Web Audio Notification Synthesizer
function playNotificationTone(soundType: SoundType) {
  if (soundType === 'none' || typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes =
      soundType === 'bell'
        ? [587.33, 880, 1174.66]
        : soundType === 'marimba'
        ? [440, 554.37, 659.25, 880]
        : [523.25, 659.25, 783.99]; // chime

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = soundType === 'marimba' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.16);

      gain.gain.setValueAtTime(0.001, now + idx * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.16 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.16 + 0.65);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.16);
      osc.stop(now + idx * 0.16 + 0.7);
    });

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 2200);
  } catch {
    // Ignore audio context restrictions
  }
}

function playWheelTickSound(darkMode: boolean) {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(darkMode ? 760 : 640, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.035);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.04);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.045);

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 120);
  } catch {
    // Ignore audio errors
  }
}

function playWheelWinSound() {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const chord = [523.25, 659.25, 783.99, 1046.5];

    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.09);

      gain.gain.setValueAtTime(0.001, now + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.12, now + i * 0.09 + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.09 + 0.55);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 0.6);
    });

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1600);
  } catch {
    // Ignore audio errors
  }
}

// ============================================================================
// Main Component: JujuStudy
// ============================================================================

export function JujuStudy() {
  // Persistent Settings
  const [settings, setSettings] = useState<UserSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (saved) return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
    } catch {
      // fallback
    }
    return DEFAULT_SETTINGS;
  });

  // Persistent Tasks (Empty by default as requested)
  const [tasks, setTasks] = useState<StudyTask[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TASKS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // fallback
    }
    return [];
  });

  // Persistent Completed Sessions
  const [sessions, setSessions] = useState<CompletedSession[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SESSIONS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // fallback
    }
    return [];
  });

  // Active Linked Task ID
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.ACTIVE_TASK) || null;
    } catch {
      return null;
    }
  });

  // Persistent Random Wheel Names
  const [wheelNames, setWheelNames] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.WHEEL_NAMES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter((n): n is string => typeof n === 'string' && n.trim().length > 0);
        }
      }
    } catch {
      // fallback
    }
    return [];
  });
const [customSubjects, setCustomSubjects] = useState<string[]>(() => {
  try {
    const saved = localStorage.getItem(CUSTOM_SUBJECTS_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
});

const [newSubjectName, setNewSubjectName] = useState('');

const allSubjects = useMemo(() => {
  return Array.from(new Set([...DEFAULT_SUBJECTS, ...customSubjects]));
}, [customSubjects]);

useEffect(() => {
  try {
    localStorage.setItem(CUSTOM_SUBJECTS_KEY, JSON.stringify(customSubjects));
  } catch {
    // تجاهل أخطاء التخزين المحلي إن وجدت
  }
}, [customSubjects]);

const handleAddSubject = () => {
  const cleaned = newSubjectName.trim();
  if (!cleaned) return;
  if (!allSubjects.includes(cleaned)) {
    setCustomSubjects((prev) => [...prev, cleaned]);
  }
  setNewSubjectName('');
};

const handleDeleteSubject = (subjectToDelete: string) => {
  if (DEFAULT_SUBJECTS.includes(subjectToDelete)) return;

  setCustomSubjects((prev) => prev.filter((subj) => subj !== subjectToDelete));
  setNewTaskSubject((prev) => (prev === subjectToDelete ? 'مراجعة عامة' : prev));
  setFilterSubject((prev) => (prev === subjectToDelete ? 'الكل' : prev));
};
  // Navigation & Focus Mode
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [isFocusMode, setIsFocusMode] = useState<boolean>(false);

  // Live Clock
  const [now, setNow] = useState<Date>(() => new Date());

  // Pomodoro Timer State (Timestamp-accurate)
  const [mode, setMode] = useState<SessionMode>('study');
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [completedStudyCycles, setCompletedStudyCycles] = useState<number>(0);

  const getModeDurationSeconds = useCallback(
    (targetMode: SessionMode, currentSettings: UserSettings = settings) => {
      if (targetMode === 'study') return currentSettings.studyDurations.study * 60;
      if (targetMode === 'shortBreak') return currentSettings.studyDurations.shortBreak * 60;
      return currentSettings.studyDurations.longBreak * 60;
    },
    [settings]
  );

  const [remainingSeconds, setRemainingSeconds] = useState<number>(() =>
    getModeDurationSeconds('study', settings)
  );
  const targetEndTimeRef = useRef<number | null>(null);
  const remainingOnPauseRef = useRef<number>(remainingSeconds);

  // Task Form & Filter State
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskSubject, setNewTaskSubject] = useState(DEFAULT_SUBJECTS[0]);
  const [newTaskPriority, setNewTaskPriority] = useState<Priority>('medium');
  const [newTaskEstimate, setNewTaskEstimate] = useState<number>(2);
  const [filterSubject, setFilterSubject] = useState<string>('الكل');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'completed'>('all');
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editSubject, setEditSubject] = useState('');
  const [editPriority, setEditPriority] = useState<Priority>('medium');

  // Random Name Wheel State
  const [wheelInput, setWheelInput] = useState('');
  const [wheelRotation, setWheelRotation] = useState<number>(0);
  const [isSpinningWheel, setIsSpinningWheel] = useState<boolean>(false);
  const [wheelWinner, setWheelWinner] = useState<string | null>(null);
  const [editingWheelIndex, setEditingWheelIndex] = useState<number | null>(null);
  const [editingWheelValue, setEditingWheelValue] = useState<string>('');
  const wheelSpinTimeoutRef = useRef<number | null>(null);
  const wheelTickIntervalRef = useRef<number | null>(null);

  // Data Backup / Import Feedback State
  const [backupNotice, setBackupNotice] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const importFileInputRef = useRef<HTMLInputElement | null>(null);

  // Toast / Status Banner
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    if (!backupNotice) return;
    const t = setTimeout(() => setBackupNotice(null), 4500);
    return () => clearTimeout(t);
  }, [backupNotice]);

  // Save to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch {
      // ignore storage quota errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
    } catch {
      // ignore
    }
  }, [tasks]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(sessions));
    } catch {
      // ignore
    }
  }, [sessions]);

  useEffect(() => {
    try {
      if (selectedTaskId) {
        localStorage.setItem(STORAGE_KEYS.ACTIVE_TASK, selectedTaskId);
      } else {
        localStorage.removeItem(STORAGE_KEYS.ACTIVE_TASK);
      }
    } catch {
      // ignore
    }
  }, [selectedTaskId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.WHEEL_NAMES, JSON.stringify(wheelNames));
    } catch {
      // ignore
    }
  }, [wheelNames]);

  // Cleanup wheel spin timers on unmount
  useEffect(() => {
    return () => {
      if (wheelSpinTimeoutRef.current) window.clearTimeout(wheelSpinTimeoutRef.current);
      if (wheelTickIntervalRef.current) window.clearInterval(wheelTickIntervalRef.current);
    };
  }, []);

  // Clock Interval
  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  // Send Browser Notification
  const triggerBrowserNotification = useCallback(
    (title: string, body: string) => {
      if (!settings.browserNotifications || typeof window === 'undefined') return;
      if ('Notification' in window && Notification.permission === 'granted') {
        try {
          new Notification(title, { body });
        } catch {
          // ignore
        }
      }
    },
    [settings.browserNotifications]
  );

  const selectedTask = useMemo(
    () => tasks.find((t) => t.id === selectedTaskId) || null,
    [tasks, selectedTaskId]
  );

  // Handle Session Completion
  const handleSessionComplete = useCallback(
    (completedMode: SessionMode, plannedSeconds: number, autoTrigger: boolean) => {
      playNotificationTone(settings.notificationSound);

      const finishedAt = new Date().toISOString();
      const newRecord: CompletedSession = {
        id: `sess_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        mode: completedMode,
        durationSeconds: plannedSeconds,
        completedAt: finishedAt,
        taskId: selectedTask?.id,
        taskTitle: selectedTask?.title,
        subject: selectedTask?.subject,
      };

      setSessions((prev) => [newRecord, ...prev]);

      if (completedMode === 'study') {
        if (selectedTask) {
          setTasks((prev) =>
            prev.map((t) =>
              t.id === selectedTask.id
                ? { ...t, completedPomodoros: t.completedPomodoros + 1 }
                : t
            )
          );
        }

        const nextCycles = completedStudyCycles + 1;
        setCompletedStudyCycles(nextCycles);

        const nextMode: SessionMode =
          nextCycles % settings.longBreakInterval === 0 ? 'longBreak' : 'shortBreak';
        const nextDur = getModeDurationSeconds(nextMode, settings);

        triggerBrowserNotification(
          'انتهت جلسة الدراسة! 🌟',
          nextMode === 'longBreak'
            ? 'أحسنت! حان وقت استراحة طويلة مريحة.'
            : 'عمل رائع! خذ استراحة قصيرة لالتقاط الأنفاس.'
        );
        showToast(
          nextMode === 'longBreak'
            ? 'اكتملت الجلسة! تم الانتقال إلى استراحة طويلة.'
            : 'اكتملت الجلسة! تم الانتقال إلى استراحة قصيرة.'
        );

        setMode(nextMode);
        setRemainingSeconds(nextDur);
        remainingOnPauseRef.current = nextDur;
        if (autoTrigger && settings.autoStartNext) {
          targetEndTimeRef.current = Date.now() + nextDur * 1000;
          setIsRunning(true);
        } else {
          targetEndTimeRef.current = null;
          setIsRunning(false);
        }
      } else {
        const nextDur = getModeDurationSeconds('study', settings);
        triggerBrowserNotification(
          'انتهت الاستراحة ☕',
          'الذهن الآن أكثر صفاءً — مستعد لجلسة تركيز جديدة؟'
        );
        showToast('انتهت الاستراحة! جاهز لبدء جلسة دراسة جديدة.');

        setMode('study');
        setRemainingSeconds(nextDur);
        remainingOnPauseRef.current = nextDur;
        if (autoTrigger && settings.autoStartNext) {
          targetEndTimeRef.current = Date.now() + nextDur * 1000;
          setIsRunning(true);
        } else {
          targetEndTimeRef.current = null;
          setIsRunning(false);
        }
      }
    },
    [
      settings,
      selectedTask,
      completedStudyCycles,
      getModeDurationSeconds,
      triggerBrowserNotification,
      showToast,
    ]
  );

  // Timestamp-Accurate Timer Tick Effect
  useEffect(() => {
    if (!isRunning) {
      targetEndTimeRef.current = null;
      return;
    }

    if (!targetEndTimeRef.current) {
      targetEndTimeRef.current = Date.now() + remainingOnPauseRef.current * 1000;
    }

    const totalPlanned = getModeDurationSeconds(mode, settings);

    const updateCountdown = () => {
      if (!targetEndTimeRef.current) return;
      const diffMs = targetEndTimeRef.current - Date.now();
      const secsLeft = Math.max(0, Math.ceil(diffMs / 1000));
      setRemainingSeconds(secsLeft);
      remainingOnPauseRef.current = secsLeft;

      if (diffMs <= 0) {
        targetEndTimeRef.current = null;
        setIsRunning(false);
        handleSessionComplete(mode, totalPlanned, true);
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 250);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        updateCountdown();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isRunning, mode, settings, getModeDurationSeconds, handleSessionComplete]);

  // Update Document Title with Active Countdown
  useEffect(() => {
    const modeLabel =
      mode === 'study' ? 'تركيز' : mode === 'shortBreak' ? 'استراحة قصيرة' : 'استراحة طويلة';
    document.title = isRunning
      ? `${formatSecondsToMMSS(remainingSeconds)} • ${modeLabel} — JujuStudy`
      : 'JujuStudy — مساحة التركيز والدراسة الهادئة';
  }, [isRunning, remainingSeconds, mode]);

  // Timer Controls
  const handleStartPause = useCallback(() => {
    if (isRunning) {
      if (targetEndTimeRef.current) {
        const left = Math.max(0, Math.ceil((targetEndTimeRef.current - Date.now()) / 1000));
        remainingOnPauseRef.current = left;
        setRemainingSeconds(left);
      }
      targetEndTimeRef.current = null;
      setIsRunning(false);
    } else {
      const startFrom = remainingSeconds > 0 ? remainingSeconds : getModeDurationSeconds(mode);
      remainingOnPauseRef.current = startFrom;
      targetEndTimeRef.current = Date.now() + startFrom * 1000;
      setRemainingSeconds(startFrom);
      setIsRunning(true);
    }
  }, [isRunning, remainingSeconds, mode, getModeDurationSeconds]);

  const handleReset = useCallback(() => {
    targetEndTimeRef.current = null;
    setIsRunning(false);
    const fresh = getModeDurationSeconds(mode);
    remainingOnPauseRef.current = fresh;
    setRemainingSeconds(fresh);
    showToast('تمت إعادة ضبط المؤقت.');
  }, [mode, getModeDurationSeconds, showToast]);

  const handleSkip = useCallback(() => {
    const totalPlanned = getModeDurationSeconds(mode);
    targetEndTimeRef.current = null;
    setIsRunning(false);
    handleSessionComplete(mode, totalPlanned, false);
  }, [mode, getModeDurationSeconds, handleSessionComplete]);

  const handleSelectMode = useCallback(
    (newMode: SessionMode) => {
      targetEndTimeRef.current = null;
      setIsRunning(false);
      setMode(newMode);
      const dur = getModeDurationSeconds(newMode);
      remainingOnPauseRef.current = dur;
      setRemainingSeconds(dur);
    },
    [getModeDurationSeconds]
  );

  const handleSelectStudyPreset = useCallback(
    (minutes: number) => {
      const updated: UserSettings = {
        ...settings,
        studyDurations: {
          ...settings.studyDurations,
          study: minutes,
        },
      };
      setSettings(updated);
      if (mode === 'study') {
        targetEndTimeRef.current = null;
        setIsRunning(false);
        const newSec = minutes * 60;
        remainingOnPauseRef.current = newSec;
        setRemainingSeconds(newSec);
      }
      showToast(`تم ضبط مدة جلسة الدراسة على ${minutes} دقيقة.`);
    },
    [settings, mode, showToast]
  );

  // Keyboard Shortcuts (Space: Start/Pause, R: Reset, S: Skip, F: Focus Mode)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.code === 'Space') {
        e.preventDefault();
        handleStartPause();
      } else if (e.key === 'r' || e.key === 'R' || e.key === 'ر') {
        e.preventDefault();
        handleReset();
      } else if (e.key === 's' || e.key === 'S' || e.key === 'س') {
        e.preventDefault();
        handleSkip();
      } else if (e.key === 'f' || e.key === 'F' || e.key === 'ب') {
        e.preventDefault();
        setIsFocusMode((prev) => !prev);
      } else if (e.key === 'Escape' && isFocusMode) {
        setIsFocusMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleStartPause, handleReset, handleSkip, isFocusMode]);

  // Task CRUD Handlers
  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTaskTitle.trim();
    if (!trimmed) return;

    const newTask: StudyTask = {
      id: `task_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: trimmed,
      subject: newTaskSubject,
      priority: newTaskPriority,
      completed: false,
      estimatedPomodoros: Math.max(1, Math.min(12, newTaskEstimate)),
      completedPomodoros: 0,
      createdAt: new Date().toISOString(),
      dueDate: getTodayKey(),
    };

    setTasks((prev) => [newTask, ...prev]);
    if (!selectedTaskId) {
      setSelectedTaskId(newTask.id);
    }
    setNewTaskTitle('');
    showToast('تمت إضافة المهمة الدراسية بنجاح.');
  };

  const toggleTaskComplete = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    if (selectedTaskId === id) {
      setSelectedTaskId(null);
    }
    if (editingTaskId === id) {
      setEditingTaskId(null);
    }
    showToast('تم حذف المهمة.');
  };

  const startEditingTask = (task: StudyTask) => {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
    setEditSubject(task.subject);
    setEditPriority(task.priority);
  };

  const saveEditedTask = (id: string) => {
    const trimmed = editTitle.trim();
    if (!trimmed) return;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, title: trimmed, subject: editSubject, priority: editPriority }
          : t
      )
    );
    setEditingTaskId(null);
    showToast('تم تحديث المهمة.');
  };

  // Random Name Wheel Handlers
  const handleAddWheelNames = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseNamesInput(wheelInput);
    if (parsed.length === 0) {
      showToast('أدخل اسماً واحداً أو عدة أسماء مفصولة بفاصلة أو سطر جديد.');
      return;
    }
    setWheelNames((prev) => [...prev, ...parsed]);
    setWheelInput('');
    setWheelWinner(null);
    showToast(
      parsed.length === 1
        ? `تمت إضافة "${parsed[0]}" إلى العجلة.`
        : `تمت إضافة ${parsed.length} أسماء إلى العجلة.`
    );
  };

  const handleDeleteWheelName = (index: number) => {
    const removed = wheelNames[index];
    setWheelNames((prev) => prev.filter((_, i) => i !== index));
    if (editingWheelIndex === index) {
      setEditingWheelIndex(null);
    }
    if (wheelWinner === removed) {
      setWheelWinner(null);
    }
  };

  const handleStartEditWheelName = (index: number) => {
    setEditingWheelIndex(index);
    setEditingWheelValue(wheelNames[index]);
  };

  const handleSaveWheelName = (index: number) => {
    const trimmed = editingWheelValue.trim();
    if (!trimmed) return;
    const oldVal = wheelNames[index];
    setWheelNames((prev) => prev.map((item, i) => (i === index ? trimmed : item)));
    if (wheelWinner === oldVal) {
      setWheelWinner(trimmed);
    }
    setEditingWheelIndex(null);
    showToast('تم تحديث الاسم في العجلة.');
  };

  const handleShuffleWheelNames = () => {
    if (wheelNames.length < 2 || isSpinningWheel) return;
    setWheelNames((prev) => {
      const copy = [...prev];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    });
    setWheelWinner(null);
    showToast('تم خلط ترتيب الأسماء عشوائياً.');
  };

  const handleClearWheelNames = () => {
    if (wheelNames.length === 0 || isSpinningWheel) return;
    setWheelNames([]);
    setWheelWinner(null);
    setEditingWheelIndex(null);
    showToast('تم تفريغ قائمة الأسماء.');
  };

  const handleSpinWheel = () => {
    if (wheelNames.length === 0 || isSpinningWheel) return;

    if (wheelSpinTimeoutRef.current) window.clearTimeout(wheelSpinTimeoutRef.current);
    if (wheelTickIntervalRef.current) window.clearInterval(wheelTickIntervalRef.current);

    setIsSpinningWheel(true);
    setWheelWinner(null);

    const count = wheelNames.length;
    const sliceAngle = 360 / count;
    const chosenIndex = Math.floor(Math.random() * count);

    // Pointer is at top (0 deg). Slice i spans [i * sliceAngle, (i + 1) * sliceAngle].
    // Rotate clockwise so chosen slice center aligns under the top pointer.
    const targetSliceCenter = chosenIndex * sliceAngle + sliceAngle / 2;
    const desiredMod = (360 - (targetSliceCenter % 360) + 360) % 360;
    const currentMod = ((wheelRotation % 360) + 360) % 360;
    let deltaMod = desiredMod - currentMod;
    if (deltaMod < 0) deltaMod += 360;

    const extraSpins = (5 + Math.floor(Math.random() * 3)) * 360;
    const finalRotation = wheelRotation + extraSpins + deltaMod;

    setWheelRotation(finalRotation);

    // Subtle tick sound during spin deceleration
    let ticks = 0;
    wheelTickIntervalRef.current = window.setInterval(() => {
      ticks += 1;
      playWheelTickSound(settings.darkMode);
      if (ticks > 28 && wheelTickIntervalRef.current) {
        window.clearInterval(wheelTickIntervalRef.current);
      }
    }, 130);

    wheelSpinTimeoutRef.current = window.setTimeout(() => {
      if (wheelTickIntervalRef.current) {
        window.clearInterval(wheelTickIntervalRef.current);
      }
      const winnerName = wheelNames[chosenIndex];
      setWheelWinner(winnerName);
      setIsSpinningWheel(false);
      playWheelWinSound();
    }, 4200);
  };

  const handleRemoveWinnerFromWheel = () => {
    if (!wheelWinner) return;
    const idx = wheelNames.findIndex((n) => n === wheelWinner);
    if (idx !== -1) {
      setWheelNames((prev) => prev.filter((_, i) => i !== idx));
    }
    setWheelWinner(null);
    showToast('تم استبعاد الفائز من العجلة.');
  };

  // Export & Import All Data as JSON
  const handleExportJson = () => {
    try {
      const payload = {
        app: 'JujuStudy',
        version: 1,
        exportedAt: new Date().toISOString(),
        settings,
        tasks,
        sessions,
        wheelNames,
        selectedTaskId,
      };
      const jsonStr = JSON.stringify(payload, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `jujustudy-backup-${getTodayKey()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setBackupNotice({
        type: 'success',
        message: 'تم تصدير جميع بياناتك بنجاح بصيغة JSON.',
      });
    } catch {
      setBackupNotice({
        type: 'error',
        message: 'تعذر تصدير ملف البيانات، يرجى المحاولة مرة أخرى.',
      });
    }
  };

  const handleImportJsonFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const rawText = String(reader.result || '');
        const parsed = JSON.parse(rawText);

        if (!parsed || typeof parsed !== 'object') {
          throw new Error('Invalid structure');
        }

        const hasKnownField =
          Array.isArray(parsed.tasks) ||
          Array.isArray(parsed.sessions) ||
          Array.isArray(parsed.wheelNames) ||
          (parsed.settings && typeof parsed.settings === 'object');

        if (!hasKnownField) {
          throw new Error('Missing JujuStudy fields');
        }

        if (parsed.settings && typeof parsed.settings === 'object') {
          const mergedSettings: UserSettings = {
            ...DEFAULT_SETTINGS,
            ...parsed.settings,
            studyDurations: {
              ...DEFAULT_SETTINGS.studyDurations,
              ...(parsed.settings.studyDurations || {}),
            },
          };
          setSettings(mergedSettings);
        }

        if (Array.isArray(parsed.tasks)) {
          setTasks(parsed.tasks);
        }

        if (Array.isArray(parsed.sessions)) {
          setSessions(parsed.sessions);
        }

        if (Array.isArray(parsed.wheelNames)) {
          setWheelNames(
            parsed.wheelNames.filter(
              (n: unknown): n is string => typeof n === 'string' && n.trim().length > 0
            )
          );
        }

        if (typeof parsed.selectedTaskId === 'string' || parsed.selectedTaskId === null) {
          setSelectedTaskId(parsed.selectedTaskId);
        }

        setBackupNotice({
          type: 'success',
          message: 'تم استيراد البيانات وتحديث جميع الأقسام بنجاح.',
        });
      } catch {
        setBackupNotice({
          type: 'error',
          message: 'الملف المحدد غير صالح أو تالف. تأكد من اختيار ملف JSON صادر من JujuStudy.',
        });
      }
    };

    reader.onerror = () => {
      setBackupNotice({
        type: 'error',
        message: 'حدث خطأ أثناء قراءة الملف المحدد.',
      });
    };

    reader.readAsText(file, 'utf-8');
  };

  // ============================================================================
  // Analytics Calculations (Derived from Real Saved Sessions & Tasks)
  // ============================================================================

  const analytics = useMemo(() => {
    const todayKey = getTodayKey(now);
    const studySessions = sessions.filter((s) => s.mode === 'study');

    const todayStudySeconds = studySessions
      .filter((s) => getTodayKey(new Date(s.completedAt)) === todayKey)
      .reduce((acc, s) => acc + s.durationSeconds, 0);

    const todayCompletedPomodoros = studySessions.filter(
      (s) => getTodayKey(new Date(s.completedAt)) === todayKey
    ).length;

    const totalCompletedPomodoros = studySessions.length;

    // Last 7 days breakdown
    const last7Days: {
      key: string;
      label: string;
      minutes: number;
      sessions: number;
    }[] = [];

    const dayNamesArabic = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = getTodayKey(d);
      const daySecs = studySessions
        .filter((s) => getTodayKey(new Date(s.completedAt)) === key)
        .reduce((acc, s) => acc + s.durationSeconds, 0);
      const dayCount = studySessions.filter(
        (s) => getTodayKey(new Date(s.completedAt)) === key
      ).length;

      last7Days.push({
        key,
        label: i === 0 ? 'اليوم' : dayNamesArabic[d.getDay()],
        minutes: Math.round(daySecs / 60),
        sessions: dayCount,
      });
    }

    const weeklyStudySeconds = last7Days.reduce((acc, d) => acc + d.minutes * 60, 0);

    // Streak calculation (consecutive days with >= 1 study session up to today or yesterday)
    const activeDaysSet = new Set(
      studySessions.map((s) => getTodayKey(new Date(s.completedAt)))
    );

    let streak = 0;
    const cursor = new Date(now);
    if (!activeDaysSet.has(getTodayKey(cursor))) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (activeDaysSet.has(getTodayKey(cursor))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    // Subject breakdown
    const subjectMap: Record<string, number> = {};
    allSubjects.forEach((subj) => {
      subjectMap[subj] = 0;
    });

    studySessions.forEach((s) => {
      const linkedTask = tasks.find((t) => t.id === s.taskId);
      const subj = s.subject || linkedTask?.subject || 'مراجعة عامة';
      subjectMap[subj] = (subjectMap[subj] || 0) + s.durationSeconds;
    });

    const subjectBreakdown = Object.entries(subjectMap)
      .map(([subject, seconds]) => ({
        subject,
        seconds,
        minutes: Math.round(seconds / 60),
      }))
      .sort((a, b) => b.seconds - a.seconds);

    // 24-hour productivity distribution
    const hourlySeconds = Array.from({ length: 24 }, () => 0);
    studySessions.forEach((s) => {
      const hr = new Date(s.completedAt).getHours();
      hourlySeconds[hr] += s.durationSeconds;
    });

    let peakHourIndex = 0;
    hourlySeconds.forEach((val, idx) => {
      if (val > hourlySeconds[peakHourIndex]) peakHourIndex = idx;
    });

    const goalSeconds = settings.dailyGoalMinutes * 60;
    const goalProgressPct = Math.min(
      100,
      goalSeconds > 0 ? Math.round((todayStudySeconds / goalSeconds) * 100) : 0
    );

    return {
      todayStudySeconds,
      todayCompletedPomodoros,
      totalCompletedPomodoros,
      weeklyStudySeconds,
      last7Days,
      streak,
      subjectBreakdown,
      hourlySeconds,
      peakHour: hourlySeconds[peakHourIndex] > 0 ? peakHourIndex : null,
      goalProgressPct,
    };
  }, [sessions, tasks, now, settings.dailyGoalMinutes]);

  // Filtered Tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const matchesSubject = filterSubject === 'الكل' || t.subject === filterSubject;
      const matchesStatus =
        filterStatus === 'all' ||
        (filterStatus === 'active' && !t.completed) ||
        (filterStatus === 'completed' && t.completed);
      return matchesSubject && matchesStatus;
    });
  }, [tasks, filterSubject, filterStatus]);

  const completedTasksCount = useMemo(() => tasks.filter((t) => t.completed).length, [tasks]);
  const remainingTasksCount = tasks.length - completedTasksCount;

  // Theme & Palette Classes
  const palette = ACCENT_PALETTES[settings.accentTheme];
  const isDark = settings.darkMode;

  const totalCurrentModeSeconds = Math.max(1, getModeDurationSeconds(mode));
  const progressRatio = Math.min(1, Math.max(0, remainingSeconds / totalCurrentModeSeconds));
  const ringRadius = 126;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference * (1 - progressRatio);

  const dailyQuote = useMemo(() => getDailyQuote(), []);
  const greetingText = useMemo(() => getGreetingArabic(now.getHours()), [now]);

  // Wheel SVG geometry
  const wheelSliceAngle = wheelNames.length > 0 ? 360 / wheelNames.length : 360;
  const polarToCartesian = (cx: number, cy: number, r: number, angleDeg: number) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad),
    };
  };

  const createWheelSlicePath = (
    cx: number,
    cy: number,
    r: number,
    startAngle: number,
    endAngle: number
  ) => {
    if (endAngle - startAngle >= 359.99) {
      return `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r} Z`;
    }
    const start = polarToCartesian(cx, cy, r, endAngle);
    const end = polarToCartesian(cx, cy, r, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
    return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y} Z`;
  };

  // ============================================================================
  // Render Timer Card (Used in Dashboard & Focus Mode)
  // ============================================================================

  const renderTimerCore = (immersive = false) => {
    const modeTitle =
      mode === 'study' ? 'جلسة تركيز' : mode === 'shortBreak' ? 'استراحة قصيرة' : 'استراحة طويلة';

    return (
      <div className="flex flex-col items-center text-center">
        {/* Mode Switcher Pills */}
        <div
          className={`inline-flex items-center gap-1 p-1 rounded-2xl border mb-6 ${
            isDark
              ? 'bg-slate-900/70 border-white/10'
              : 'bg-slate-100/90 border-slate-200/80'
          }`}
        >
          {(
            [
              { id: 'study', label: 'دراسة' },
              { id: 'shortBreak', label: 'استراحة قصيرة' },
              { id: 'longBreak', label: 'استراحة طويلة' },
            ] as { id: SessionMode; label: string }[]
          ).map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectMode(tab.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                  active
                    ? `${palette.primaryBg} text-white shadow-sm`
                    : isDark
                    ? 'text-slate-400 hover:text-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Timer Visual Style */}
        {settings.timerStyle === 'ring' && (
          <div className="relative flex items-center justify-center w-64 h-64 sm:w-72 sm:h-72 my-1">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 288 288">
              <circle
                cx="144"
                cy="144"
                r={ringRadius}
                fill="none"
                stroke={isDark ? 'rgba(148,163,184,0.14)' : 'rgba(15,23,42,0.09)'}
                strokeWidth="10"
              />
              <motion.circle
                cx="144"
                cy="144"
                r={ringRadius}
                fill="none"
                stroke={palette.ringStroke}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                animate={{ strokeDashoffset: ringDashOffset }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center px-4">
              <span
                className={`text-xs font-semibold tracking-wide px-3 py-1 rounded-full mb-2 ${palette.softBg} ${palette.badgeText}`}
              >
                {modeTitle}
              </span>
              <div
                className={`text-5xl sm:text-6xl font-bold font-display tabular-nums tracking-tight ${
                  isDark ? 'text-white' : 'text-slate-900'
                }`}
              >
                {formatSecondsToMMSS(remainingSeconds)}
              </div>
              <span
                className={`text-xs mt-2 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}
              >
                {isRunning ? 'العد التنازلي نشط' : 'متوقف مؤقتاً'}
              </span>
            </div>
          </div>
        )}

        {settings.timerStyle === 'digital' && (
          <div
            className={`w-full max-w-md rounded-3xl border p-8 my-4 ${
              isDark
                ? 'bg-slate-900/60 border-white/10'
                : 'bg-white/80 border-slate-200/80'
            }`}
          >
            <span
              className={`inline-block text-xs font-semibold px-3 py-1 rounded-full mb-3 ${palette.softBg} ${palette.badgeText}`}
            >
              {modeTitle}
            </span>
            <div
              className={`text-6xl sm:text-7xl font-bold font-display tabular-nums ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              {formatSecondsToMMSS(remainingSeconds)}
            </div>
            <div
              className={`w-full h-2 rounded-full mt-6 overflow-hidden ${
                isDark ? 'bg-slate-800' : 'bg-slate-200'
              }`}
            >
              <motion.div
                className={`h-full ${palette.primaryBg}`}
                animate={{ width: `${progressRatio * 100}%` }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
              />
            </div>
          </div>
        )}

        {settings.timerStyle === 'minimal-bar' && (
          <div className="w-full max-w-lg my-6 px-2">
            <div className="flex items-baseline justify-between mb-3">
              <span className={`text-sm font-medium ${palette.primaryText}`}>{modeTitle}</span>
              <span
                className={`text-5xl sm:text-6xl font-bold font-display tabular-nums ${
                  isDark ? 'text-white' : 'text-slate-900'
                }`}
              >
                {formatSecondsToMMSS(remainingSeconds)}
              </span>
            </div>
            <div
              className={`w-full h-3 rounded-full overflow-hidden ${
                isDark ? 'bg-slate-800/90' : 'bg-slate-200'
              }`}
            >
              <motion.div
                className={`h-full rounded-full ${palette.primaryBg}`}
                animate={{ width: `${progressRatio * 100}%` }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
              />
            </div>
          </div>
        )}

        {/* Study Duration Presets (25, 45, 50, 60, 90m) */}
        {mode === 'study' && !immersive && (
          <div className="flex flex-wrap items-center justify-center gap-2 mt-3 mb-5">
            {STUDY_PRESETS.map((mins) => {
              const selected = settings.studyDurations.study === mins;
              return (
                <button
                  key={mins}
                  type="button"
                  onClick={() => handleSelectStudyPreset(mins)}
                  className={`px-3 py-1 rounded-xl text-xs font-semibold border transition-all cursor-pointer tabular-nums ${
                    selected
                      ? `${palette.softBg} ${palette.softBorder} ${palette.primaryText}`
                      : isDark
                      ? 'bg-slate-900/50 border-white/10 text-slate-400 hover:text-slate-200'
                      : 'bg-white/70 border-slate-200 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {mins} د
                </button>
              );
            })}
          </div>
        )}

        {/* Primary Action Controls: Start / Pause / Reset / Skip */}
        <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
          <button
            type="button"
            onClick={handleStartPause}
            className={`flex items-center gap-2.5 px-7 py-3.5 rounded-2xl text-white font-semibold text-base transition-all cursor-pointer ${palette.primaryBg} ${palette.primaryBgHover} ${palette.glowShadow} active:scale-[0.98]`}
          >
            {isRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            <span>{isRunning ? 'إيقاف مؤقت' : remainingSeconds < totalCurrentModeSeconds ? 'استئناف' : 'ابدأ الجلسة'}</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            title="إعادة ضبط (R)"
            className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
              isDark
                ? 'bg-slate-900/70 border-white/10 text-slate-300 hover:bg-slate-800'
                : 'bg-white/80 border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={handleSkip}
            title="تخطي الجلسة (S)"
            className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
              isDark
                ? 'bg-slate-900/70 border-white/10 text-slate-300 hover:bg-slate-800'
                : 'bg-white/80 border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <SkipForward className="w-5 h-5" />
          </button>

          {!immersive && (
            <button
              type="button"
              onClick={() => setIsFocusMode(true)}
              title="وضع التركيز الكامل (F)"
              className={`flex items-center gap-1.5 px-4 py-3.5 rounded-2xl border text-sm font-medium transition-all cursor-pointer ${
                isDark
                  ? 'bg-slate-900/70 border-white/10 text-slate-300 hover:bg-slate-800'
                  : 'bg-white/80 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Maximize2 className="w-4 h-4" />
              <span className="hidden sm:inline">وضع التركيز</span>
            </button>
          )}
        </div>

        {/* Connected Task Badge */}
        <div className="mt-6 w-full max-w-md">
          {selectedTask ? (
            <div
              className={`flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl border text-right ${
                isDark
                  ? 'bg-slate-900/65 border-white/10'
                  : 'bg-white/80 border-slate-200/80'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Link2 className={`w-4 h-4 shrink-0 ${palette.primaryText}`} />
                <div className="truncate">
                  <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    المهمة المرتبطة بالجلسة
                  </p>
                  <p
                    className={`text-sm font-semibold truncate ${
                      isDark ? 'text-slate-100' : 'text-slate-800'
                    }`}
                  >
                    {selectedTask.title}
                  </p>
                </div>
              </div>
              {!immersive && (
                <button
                  type="button"
                  onClick={() => setActiveTab('tasks')}
                  className={`text-xs font-medium shrink-0 ${palette.primaryText} hover:underline cursor-pointer`}
                >
                  تغيير
                </button>
              )}
            </div>
          ) : (
            !immersive && (
              <button
                type="button"
                onClick={() => setActiveTab('tasks')}
                className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl border border-dashed text-xs sm:text-sm transition-colors cursor-pointer ${
                  isDark
                    ? 'border-white/15 text-slate-400 hover:text-slate-200 hover:border-white/30'
                    : 'border-slate-300 text-slate-600 hover:text-slate-900 hover:border-slate-400'
                }`}
              >
                <Plus className="w-4 h-4" />
                <span>اختر أو أضف مهمة لربطها بهذه الجلسة</span>
              </button>
            )
          )}
        </div>

        {/* Subtle Keyboard Shortcuts Hint */}
        {!immersive && (
          <p
            className={`text-[11px] mt-4 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}
          >
            اختصارات لوحة المفاتيح: <kbd className="font-mono">Space</kbd> تشغيل/إيقاف •{' '}
            <kbd className="font-mono">R</kbd> إعادة ضبط • <kbd className="font-mono">S</kbd> تخطي •{' '}
            <kbd className="font-mono">F</kbd> وضع التركيز
          </p>
        )}
      </div>
    );
  };

  // ============================================================================
  // Immersive Focus Mode View
  // ============================================================================

  if (isFocusMode) {
    return (
      <div
        dir="rtl"
        className={`fixed inset-0 z-50 flex flex-col justify-between p-6 sm:p-10 transition-colors duration-500 ${
          isDark
            ? 'bg-gradient-to-b from-[#090d16] via-[#0e1424] to-[#131126] text-slate-100'
            : 'bg-gradient-to-b from-[#f8fafc] via-[#f1f5f9] to-[#ede9fe] text-slate-900'
        }`}
      >
        {/* Ambient Soft Glow */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className={`absolute -top-24 right-1/4 w-96 h-96 rounded-full blur-3xl opacity-20 ${palette.primaryBg}`}
          />
          <div
            className={`absolute bottom-10 left-1/4 w-80 h-80 rounded-full blur-3xl opacity-15 ${palette.primaryBg}`}
          />
        </div>

        {/* Top Bar */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className={`w-2.5 h-2.5 rounded-full ${palette.primaryBg}`} />
            <span className="font-display font-bold text-lg tracking-tight">JujuStudy</span>
            <span
              className={`text-xs px-2.5 py-0.5 rounded-full ${palette.softBg} ${palette.badgeText}`}
            >
              وضع التركيز
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsFocusMode(false)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-all cursor-pointer ${
              isDark
                ? 'bg-white/5 border-white/10 text-slate-200 hover:bg-white/10'
                : 'bg-white/80 border-slate-200 text-slate-700 hover:bg-white'
            }`}
          >
            <Minimize2 className="w-4 h-4" />
            <span>خروج من وضع التركيز</span>
          </button>
        </div>

        {/* Center Focus Timer & Current Task */}
        <div className="relative z-10 my-auto max-w-2xl mx-auto w-full py-6">
          {selectedTask && (
            <div className="text-center mb-4">
              <span
                className={`inline-block text-xs px-3 py-1 rounded-full mb-1.5 ${palette.softBg} ${palette.badgeText}`}
              >
                {selectedTask.subject}
              </span>
              <h2 className="text-xl sm:text-2xl font-display font-bold">
                {selectedTask.title}
              </h2>
            </div>
          )}

          {renderTimerCore(true)}
        </div>

        {/* Bottom Quote */}
        <div className="relative z-10 max-w-xl mx-auto text-center">
          <p
            className={`text-sm sm:text-base leading-relaxed ${
              isDark ? 'text-slate-300' : 'text-slate-700'
            }`}
          >
            “{dailyQuote.text}”
          </p>
          <p className={`text-xs mt-1 ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
            — {dailyQuote.author}
          </p>
        </div>
      </div>
    );
  }

  // ============================================================================
  // Main Application Layout
  // ============================================================================

  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'dashboard', label: 'الرئيسية والمؤقت', icon: <TimerIcon className="w-4 h-4" /> },
    {
      id: 'tasks',
      label: 'المهام',
      icon: <ListTodo className="w-4 h-4" />,
      badge: remainingTasksCount > 0 ? remainingTasksCount : undefined,
    },
    {
      id: 'wheel',
      label: 'عجلة الأسماء',
      icon: <Shuffle className="w-4 h-4" />,
      badge: wheelNames.length > 0 ? wheelNames.length : undefined,
    },
    { id: 'analytics', label: 'الإحصائيات', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'settings', label: 'الإعدادات', icon: <SettingsIcon className="w-4 h-4" /> },
  ];

  return (
    <div
      dir="rtl"
      className={`min-h-screen transition-colors duration-300 ${
        isDark
          ? 'bg-[#090d16] text-slate-100'
          : 'bg-[#f6f7fb] text-slate-900'
      }`}
    >
      {/* Subtle Cozy Background Gradient */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className={`absolute -top-32 -right-20 w-[28rem] h-[28rem] rounded-full blur-3xl transition-opacity duration-500 ${
            isDark ? 'opacity-15' : 'opacity-20'
          } ${palette.primaryBg}`}
        />
        <div
          className={`absolute top-1/2 -left-24 w-[24rem] h-[24rem] rounded-full blur-3xl ${
            isDark ? 'bg-indigo-500/10' : 'bg-violet-300/25'
          }`}
        />
      </div>

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-2xl border backdrop-blur-xl text-sm font-medium shadow-lg ${
              isDark
                ? 'bg-slate-900/90 border-white/15 text-slate-100'
                : 'bg-white/95 border-slate-200 text-slate-800'
            }`}
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Navigation Header */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-xl ${
          isDark
            ? 'bg-[#090d16]/80 border-white/10'
            : 'bg-[#f6f7fb]/85 border-slate-200/80'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="flex items-center gap-2.5 text-right cursor-pointer group"
          >
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center text-white font-display font-bold shadow-sm transition-transform group-hover:scale-105 ${palette.primaryBg}`}
            >
              J
            </div>
            <div>
              <span className="font-display font-bold text-lg tracking-tight block leading-none">
                JujuStudy
              </span>
              <span
                className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}
              >
                مساحة الدراسة والتركيز
              </span>
            </div>
          </button>

          {/* Desktop Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                    active
                      ? `${palette.softBg} ${palette.primaryText}`
                      : isDark
                      ? 'text-slate-400 hover:text-slate-100 hover:bg-white/5'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {typeof item.badge === 'number' && (
                    <span
                      className={`text-[11px] px-1.5 py-0.5 rounded-full tabular-nums ${
                        active
                          ? `${palette.primaryBg} text-white`
                          : isDark
                          ? 'bg-slate-800 text-slate-300'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Quick Theme & Focus Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setSettings((prev) => ({ ...prev, darkMode: !prev.darkMode }))
              }
              title={isDark ? 'التبديل إلى الوضع النهاري' : 'التبديل إلى الوضع الليلي'}
              className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
                isDark
                  ? 'bg-slate-900/70 border-white/10 text-amber-300 hover:bg-slate-800'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setIsFocusMode(true)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white transition-all cursor-pointer ${palette.primaryBg} ${palette.primaryBgHover}`}
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>تركيز</span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Bar */}
        <div
          className={`flex md:hidden items-center justify-around border-t px-1 py-1.5 overflow-x-auto ${
            isDark ? 'border-white/10 bg-slate-950/60' : 'border-slate-200/80 bg-white/70'
          }`}
        >
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl text-[11px] font-medium shrink-0 cursor-pointer ${
                  active ? palette.primaryText : isDark ? 'text-slate-400' : 'text-slate-600'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content Container */}
      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-7 sm:py-9">
        <AnimatePresence mode="wait">
          {/* ================================================================== */}
          {/* TAB 1: DASHBOARD & POMODORO TIMER                                  */}
          {/* ================================================================== */}
          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="space-y-6"
            >
              {/* Greeting + Live Clock + Daily Quote */}
              <div
                className={`rounded-3xl border p-5 sm:p-7 backdrop-blur-xl ${
                  isDark
                    ? 'bg-slate-900/55 border-white/10'
                    : 'bg-white/80 border-slate-200/80 shadow-sm'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <Sparkles className={`w-4 h-4 ${palette.primaryText}`} />
                      <span className={`text-xs sm:text-sm font-semibold ${palette.primaryText}`}>
                        {greetingText}
                      </span>
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-display font-bold">
                      هل أنت مستعد للتركيز يا {settings.userName}؟
                    </h1>
                    <p
                      className={`text-sm mt-2 max-w-2xl leading-relaxed ${
                        isDark ? 'text-slate-300' : 'text-slate-600'
                      }`}
                    >
                      “{dailyQuote.text}”{' '}
                      <span className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                        — {dailyQuote.author}
                      </span>
                    </p>
                  </div>

                  {/* Animated / Live Digital Clock */}
                  <div
                    className={`self-start lg:self-auto px-5 py-3.5 rounded-2xl border text-center shrink-0 ${
                      isDark
                        ? 'bg-slate-950/60 border-white/10'
                        : 'bg-slate-50 border-slate-200/80'
                    }`}
                  >
                    <div className="text-2xl sm:text-3xl font-display font-bold tabular-nums">
                      {now.toLocaleTimeString('ar-SA', {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </div>
                    <div
                      className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}
                    >
                      {now.toLocaleDateString('ar-SA', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* KPI Summary Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div
                  className={`rounded-2xl border p-4 sm:p-5 backdrop-blur-xl ${
                    isDark
                      ? 'bg-slate-900/55 border-white/10'
                      : 'bg-white/80 border-slate-200/80'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      دراسة اليوم
                    </span>
                    <Clock className={`w-4 h-4 ${palette.primaryText}`} />
                  </div>
                  <div className="text-2xl font-display font-bold tabular-nums">
                    {formatDurationArabic(analytics.todayStudySeconds)}
                  </div>
                  <p className={`text-[11px] mt-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                    الهدف اليومي: {settings.dailyGoalMinutes} د
                  </p>
                </div>

                <div
                  className={`rounded-2xl border p-4 sm:p-5 backdrop-blur-xl ${
                    isDark
                      ? 'bg-slate-900/55 border-white/10'
                      : 'bg-white/80 border-slate-200/80'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      جلسات اليوم المكتملة
                    </span>
                    <CheckCircle2 className={`w-4 h-4 ${palette.primaryText}`} />
                  </div>
                  <div className="text-2xl font-display font-bold tabular-nums">
                    {analytics.todayCompletedPomodoros}
                  </div>
                  <p className={`text-[11px] mt-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                    إجمالي الجلسات: {analytics.totalCompletedPomodoros}
                  </p>
                </div>

                <div
                  className={`rounded-2xl border p-4 sm:p-5 backdrop-blur-xl ${
                    isDark
                      ? 'bg-slate-900/55 border-white/10'
                      : 'bg-white/80 border-slate-200/80'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      تقدم الهدف اليومي
                    </span>
                    <Target className={`w-4 h-4 ${palette.primaryText}`} />
                  </div>
                  <div className="text-2xl font-display font-bold tabular-nums">
                    {analytics.goalProgressPct}%
                  </div>
                  <div
                    className={`w-full h-1.5 rounded-full mt-2 overflow-hidden ${
                      isDark ? 'bg-slate-800' : 'bg-slate-200'
                    }`}
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${palette.primaryBg}`}
                      style={{ width: `${analytics.goalProgressPct}%` }}
                    />
                  </div>
                </div>

                <div
                  className={`rounded-2xl border p-4 sm:p-5 backdrop-blur-xl ${
                    isDark
                      ? 'bg-slate-900/55 border-white/10'
                      : 'bg-white/80 border-slate-200/80'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      سلسلة الالتزام
                    </span>
                    <Flame className={`w-4 h-4 ${palette.primaryText}`} />
                  </div>
                  <div className="text-2xl font-display font-bold tabular-nums">
                    {analytics.streak} {analytics.streak === 1 ? 'يوم' : 'أيام'}
                  </div>
                  <p className={`text-[11px] mt-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                    استمر في الحفاظ على إيقاعك
                  </p>
                </div>
              </div>

              {/* Main Grid: Pomodoro Timer + Quick Tasks */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Timer Card */}
                <div
                  className={`lg:col-span-7 rounded-3xl border p-6 sm:p-8 backdrop-blur-xl ${
                    isDark
                      ? 'bg-slate-900/55 border-white/10'
                      : 'bg-white/85 border-slate-200/80 shadow-sm'
                  }`}
                >
                  {renderTimerCore(false)}
                </div>

                {/* Quick Task Selector & Summary */}
                <div
                  className={`lg:col-span-5 rounded-3xl border p-6 backdrop-blur-xl space-y-5 ${
                    isDark
                      ? 'bg-slate-900/55 border-white/10'
                      : 'bg-white/85 border-slate-200/80 shadow-sm'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-display font-bold text-lg">مهام اليوم</h2>
                      <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        اختر مهمة لربطها بجلسة الدراسة الحالية
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('tasks')}
                      className={`text-xs font-semibold flex items-center gap-1 ${palette.primaryText} hover:underline cursor-pointer`}
                    >
                      <span>إدارة المهام</span>
                      <ChevronRight className="w-3.5 h-3.5 rotate-180" />
                    </button>
                  </div>

                  {tasks.length === 0 ? (
                    <div
                      className={`rounded-2xl border border-dashed p-7 text-center ${
                        isDark ? 'border-white/10 text-slate-400' : 'border-slate-200 text-slate-500'
                      }`}
                    >
                      <BookOpen className="w-8 h-8 mx-auto mb-2.5 opacity-60" />
                      <p className="text-sm font-medium">لا توجد مهام مضافة بعد</p>
                      <p className="text-xs mt-1 opacity-80">
                        أضف أول مهمة دراسية لتنظيم يومك وربطها بجلسات المؤقت.
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveTab('tasks')}
                        className={`mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer ${palette.primaryBg} ${palette.primaryBgHover}`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>إضافة مهمة جديدة</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2.5 max-h-[360px] overflow-y-auto pl-1">
                      {tasks.slice(0, 6).map((task) => {
                        const isSelected = selectedTaskId === task.id;
                        return (
                          <div
                            key={task.id}
                            onClick={() => setSelectedTaskId(isSelected ? null : task.id)}
                            className={`flex items-center justify-between gap-3 p-3.5 rounded-2xl border transition-all cursor-pointer ${
                              isSelected
                                ? `${palette.softBg} ${palette.softBorder}`
                                : isDark
                                ? 'bg-slate-950/50 border-white/10 hover:border-white/20'
                                : 'bg-slate-50/90 border-slate-200/70 hover:border-slate-300'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleTaskComplete(task.id);
                                }}
                                className="shrink-0 cursor-pointer"
                              >
                                {task.completed ? (
                                  <CheckCircle2 className={`w-5 h-5 ${palette.primaryText}`} />
                                ) : (
                                  <Circle
                                    className={`w-5 h-5 ${
                                      isDark ? 'text-slate-500' : 'text-slate-400'
                                    }`}
                                  />
                                )}
                              </button>
                              <div className="min-w-0">
                                <p
                                  className={`text-sm font-medium truncate ${
                                    task.completed ? 'line-through opacity-55' : ''
                                  }`}
                                >
                                  {task.title}
                                </p>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <span
                                    className={`text-[11px] ${
                                      isDark ? 'text-slate-400' : 'text-slate-500'
                                    }`}
                                  >
                                    {task.subject}
                                  </span>
                                  <span className="text-[11px] opacity-50">•</span>
                                  <span
                                    className={`text-[11px] tabular-nums ${
                                      isDark ? 'text-slate-400' : 'text-slate-500'
                                    }`}
                                  >
                                    {task.completedPomodoros}/{task.estimatedPomodoros} جلسات
                                  </span>
                                </div>
                              </div>
                            </div>

                            {isSelected && (
                              <span
                                className={`text-[11px] font-semibold px-2 py-0.5 rounded-lg shrink-0 ${palette.primaryBg} text-white`}
                              >
                                محددة
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* ================================================================== */}
          {/* TAB 2: TASKS & STUDY PLANNER                                       */}
          {/* ================================================================== */}
          {activeTab === 'tasks' && (
            <motion.div
              key="tasks"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="space-y-6"
            >
              {/* Header & Counters */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-display font-bold">
                    المهام والخطة الدراسية
                  </h1>
                  <p className={`text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    نظّم مهامك حسب المادة والأولوية، واربطها بجلسات المؤقت ليتم حفظ تقدمك تلقائياً.
                  </p>
                </div>

                <div className="flex items-center gap-3 text-xs sm:text-sm font-medium">
                  <span
                    className={`px-3.5 py-2 rounded-xl border tabular-nums ${
                      isDark
                        ? 'bg-slate-900/70 border-white/10 text-slate-300'
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    المتبقي: {remainingTasksCount}
                  </span>
                  <span
                    className={`px-3.5 py-2 rounded-xl border tabular-nums ${
                      isDark
                        ? 'bg-slate-900/70 border-white/10 text-slate-300'
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    المكتمل: {completedTasksCount}
                  </span>
                </div>
              </div>

              {/* Add Task Form */}
              <form
                onSubmit={handleAddTask}
                className={`rounded-3xl border p-5 sm:p-6 backdrop-blur-xl ${
                  isDark
                    ? 'bg-slate-900/60 border-white/10'
                    : 'bg-white/85 border-slate-200/80 shadow-sm'
                }`}
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
                  <div className="md:col-span-5">
                    <label className="block text-xs font-medium mb-1.5 opacity-80">
                      عنوان المهمة الدراسية
                    </label>
                    <input
                      type="text"
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      placeholder="مثال: حل تمارين الفصل الثالث أو مراجعة الملخص..."
                      className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-colors ${
                        isDark
                          ? 'bg-slate-950/70 border-white/10 text-white placeholder:text-slate-500 focus:border-violet-400'
                          : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-violet-500'
                      }`}
                    />
                  </div>

                  <div className="sm:col-span-6 md:col-span-3">
                    <label className="block text-xs font-medium mb-1.5 opacity-80">المادة</label>
                    <select
                      value={newTaskSubject}
                      onChange={(e) => setNewTaskSubject(e.target.value)}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none cursor-pointer ${
                        isDark
                          ? 'bg-slate-950/70 border-white/10 text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                    >
                     {allSubjects.map((subj) => (
                        <option key={subj} value={subj}>
                          {subj}
                        </option>
                      ))}
                    </select>
                    <div className="mt-2 flex items-center gap-2">
  <input
    type="text"
    value={newSubjectName}
    onChange={(e) => setNewSubjectName(e.target.value)}
    placeholder="أضف مادة جديدة..."
    className="w-full px-3 py-1.5 rounded-lg border text-xs outline-none"
  />
  <button
    type="button"
    onClick={handleAddSubject}
    className="px-3 py-1.5 rounded-lg bg-purple-600 text-white text-xs font-medium shrink-0"
  >
    إضافة
  </button>
</div>

{customSubjects.length > 0 && (
  <div className="mt-2 flex flex-wrap gap-1.5">
    {customSubjects.map((subj) => (
      <span
        key={subj}
        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs border"
      >
        <span>{subj}</span>
        <button
          type="button"
          onClick={() => handleDeleteSubject(subj)}
          title="حذف المادة"
          className="text-red-400 hover:text-red-300 font-bold"
        >
          ×
        </button>
      </span>
    ))}
  </div>
)}
                  </div>

                  <div className="sm:col-span-6 md:col-span-2">
                    <label className="block text-xs font-medium mb-1.5 opacity-80">الأولوية</label>
                    <select
                      value={newTaskPriority}
                      onChange={(e) => setNewTaskPriority(e.target.value as Priority)}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none cursor-pointer ${
                        isDark
                          ? 'bg-slate-950/70 border-white/10 text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                    >
                      <option value="high">عالية</option>
                      <option value="medium">متوسطة</option>
                      <option value="low">منخفضة</option>
                    </select>
                  </div>

                  <div className="sm:col-span-12 md:col-span-2 flex flex-col justify-end">
                    <label className="block text-xs font-medium mb-1.5 opacity-80">
                      الجلسات المقدّرة
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={1}
                        max={12}
                        value={newTaskEstimate}
                        onChange={(e) => setNewTaskEstimate(Number(e.target.value) || 1)}
                        className={`w-16 px-2.5 py-2.5 rounded-xl border text-sm text-center outline-none tabular-nums ${
                          isDark
                            ? 'bg-slate-950/70 border-white/10 text-white'
                            : 'bg-slate-50 border-slate-200 text-slate-900'
                        }`}
                      />
                      <button
                        type="submit"
                        className={`flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-all cursor-pointer ${palette.primaryBg} ${palette.primaryBgHover}`}
                      >
                        <Plus className="w-4 h-4" />
                        <span>إضافة</span>
                      </button>
                    </div>
                  </div>
                </div>
              </form>

              {/* Filters Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['الكل', ...allSubjects] as string[]).map((subj) => {
                    const active = filterSubject === subj;
                    return (
                      <button
                        key={subj}
                        type="button"
                        onClick={() => setFilterSubject(subj)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                          active
                            ? `${palette.softBg} ${palette.softBorder} ${palette.primaryText}`
                            : isDark
                            ? 'bg-slate-900/50 border-white/10 text-slate-400 hover:text-slate-200'
                            : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {subj}
                      </button>
                    );
                  })}
                </div>

                <div
                  className={`inline-flex p-1 rounded-xl border text-xs ${
                    isDark
                      ? 'bg-slate-900/70 border-white/10'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  {(
                    [
                      { id: 'all', label: 'الكل' },
                      { id: 'active', label: 'قيد التنفيذ' },
                      { id: 'completed', label: 'مكتملة' },
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setFilterStatus(st.id)}
                      className={`px-3 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
                        filterStatus === st.id
                          ? `${palette.primaryBg} text-white`
                          : isDark
                          ? 'text-slate-400 hover:text-slate-200'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Task List or Empty State */}
              {filteredTasks.length === 0 ? (
                <div
                  className={`rounded-3xl border border-dashed p-12 text-center ${
                    isDark
                      ? 'bg-slate-900/35 border-white/10 text-slate-400'
                      : 'bg-white/60 border-slate-200 text-slate-500'
                  }`}
                >
                  <ListTodo className="w-10 h-10 mx-auto mb-3 opacity-60" />
                  <h3 className="font-display font-bold text-base mb-1">
                    {tasks.length === 0
                      ? 'قائمة المهام فارغة حالياً'
                      : 'لا توجد مهام مطابقة للتصفية الحالية'}
                  </h3>
                  <p className="text-xs sm:text-sm max-w-md mx-auto">
                    {tasks.length === 0
                      ? 'ابدأ بإضافة أول مهمة دراسية من النموذج بالأعلى لتظهر هنا وتتمكن من ربطها بجلسات المؤقت.'
                      : 'جرّب تغيير المادة أو حالة التصفية لعرض مهام أخرى.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredTasks.map((task) => {
                    const isEditing = editingTaskId === task.id;
                    const isLinked = selectedTaskId === task.id;

                    const priorityBadge =
                      task.priority === 'high'
                        ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                        : task.priority === 'medium'
                        ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                        : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';

                    const priorityLabel =
                      task.priority === 'high'
                        ? 'أولوية عالية'
                        : task.priority === 'medium'
                        ? 'أولوية متوسطة'
                        : 'أولوية منخفضة';

                    return (
                      <div
                        key={task.id}
                        className={`rounded-2xl border p-4 sm:p-5 transition-all ${
                          isLinked
                            ? `${palette.softBg} ${palette.softBorder}`
                            : isDark
                            ? 'bg-slate-900/60 border-white/10'
                            : 'bg-white/85 border-slate-200/80'
                        }`}
                      >
                        {isEditing ? (
                          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                            <input
                              type="text"
                              value={editTitle}
                              onChange={(e) => setEditTitle(e.target.value)}
                              className={`flex-1 px-3.5 py-2 rounded-xl border text-sm outline-none ${
                                isDark
                                  ? 'bg-slate-950 border-white/15 text-white'
                                  : 'bg-slate-50 border-slate-300 text-slate-900'
                              }`}
                            />
                            <select
                              value={editSubject}
                              onChange={(e) => setEditSubject(e.target.value)}
                              className={`px-3 py-2 rounded-xl border text-sm ${
                                isDark
                                  ? 'bg-slate-950 border-white/15 text-white'
                                  : 'bg-slate-50 border-slate-300 text-slate-900'
                              }`}
                            >
                              {allSubjects.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                            <select
                              value={editPriority}
                              onChange={(e) => setEditPriority(e.target.value as Priority)}
                              className={`px-3 py-2 rounded-xl border text-sm ${
                                isDark
                                  ? 'bg-slate-950 border-white/15 text-white'
                                  : 'bg-slate-50 border-slate-300 text-slate-900'
                              }`}
                            >
                              <option value="high">عالية</option>
                              <option value="medium">متوسطة</option>
                              <option value="low">منخفضة</option>
                            </select>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => saveEditedTask(task.id)}
                                className={`p-2 rounded-xl text-white cursor-pointer ${palette.primaryBg}`}
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingTaskId(null)}
                                className={`p-2 rounded-xl border cursor-pointer ${
                                  isDark
                                    ? 'border-white/10 text-slate-300'
                                    : 'border-slate-200 text-slate-600'
                                }`}
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-start gap-3.5 min-w-0">
                              <button
                                type="button"
                                onClick={() => toggleTaskComplete(task.id)}
                                className="mt-0.5 shrink-0 cursor-pointer"
                              >
                                {task.completed ? (
                                  <CheckCircle2 className={`w-5 h-5 ${palette.primaryText}`} />
                                ) : (
                                  <Circle
                                    className={`w-5 h-5 ${
                                      isDark ? 'text-slate-500' : 'text-slate-400'
                                    }`}
                                  />
                                )}
                              </button>

                              <div className="min-w-0">
                                <h3
                                  className={`font-semibold text-base break-words ${
                                    task.completed ? 'line-through opacity-55' : ''
                                  }`}
                                >
                                  {task.title}
                                </h3>
                                <div className="flex flex-wrap items-center gap-2 mt-1.5">
                                  <span
                                    className={`text-xs px-2.5 py-0.5 rounded-lg ${
                                      isDark
                                        ? 'bg-slate-800 text-slate-300'
                                        : 'bg-slate-100 text-slate-700'
                                    }`}
                                  >
                                    {task.subject}
                                  </span>
                                  <span
                                    className={`text-xs px-2.5 py-0.5 rounded-lg border ${priorityBadge}`}
                                  >
                                    {priorityLabel}
                                  </span>
                                  <span
                                    className={`text-xs tabular-nums ${
                                      isDark ? 'text-slate-400' : 'text-slate-500'
                                    }`}
                                  >
                                    الجلسات: {task.completedPomodoros}/{task.estimatedPomodoros}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedTaskId(isLinked ? null : task.id);
                                  if (!isLinked) {
                                    setActiveTab('dashboard');
                                    showToast(`تم ربط الجلسة بالمهمة: ${task.title}`);
                                  }
                                }}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                                  isLinked
                                    ? `${palette.primaryBg} text-white border-transparent`
                                    : isDark
                                    ? 'border-white/10 text-slate-300 hover:bg-slate-800'
                                    : 'border-slate-200 text-slate-700 hover:bg-slate-100'
                                }`}
                              >
                                <Link2 className="w-3.5 h-3.5" />
                                <span>{isLinked ? 'مرتبطة بالجلسة' : 'ابدأ بها'}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => startEditingTask(task)}
                                title="تعديل المهمة"
                                className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                                  isDark
                                    ? 'border-white/10 text-slate-300 hover:bg-slate-800'
                                    : 'border-slate-200 text-slate-600 hover:bg-slate-100'
                                }`}
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>

                              <button
                                type="button"
                                onClick={() => deleteTask(task.id)}
                                title="حذف المهمة"
                                className="p-2 rounded-xl border border-rose-500/20 text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}

          {/* ================================================================== */}
          {/* TAB 3: RANDOM NAME WHEEL                                           */}
          {/* ================================================================== */}
          {activeTab === 'wheel' && (
            <motion.div
              key="wheel"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-display font-bold">
                    عجلة الأسماء العشوائية
                  </h1>
                  <p className={`text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    أضف اسماً واحداً أو عدة أسماء مفصولة بفاصلة أو سطر جديد، ثم أدر العجلة لاختيار فائز عشوائي.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleShuffleWheelNames}
                    disabled={wheelNames.length < 2 || isSpinningWheel}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-medium transition-all ${
                      wheelNames.length < 2 || isSpinningWheel
                        ? 'opacity-45 cursor-not-allowed border-white/10'
                        : isDark
                        ? 'bg-slate-900/70 border-white/10 text-slate-200 hover:bg-slate-800 cursor-pointer'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer'
                    }`}
                  >
                    <Shuffle className="w-4 h-4" />
                    <span>خلط الأسماء</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleClearWheelNames}
                    disabled={wheelNames.length === 0 || isSpinningWheel}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-medium transition-all ${
                      wheelNames.length === 0 || isSpinningWheel
                        ? 'opacity-45 cursor-not-allowed border-rose-500/20 text-rose-400'
                        : 'border-rose-500/30 text-rose-400 hover:bg-rose-500/10 cursor-pointer'
                    }`}
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>مسح الكل</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Wheel Display & Spin Control */}
                <div
                  className={`lg:col-span-7 rounded-3xl border p-6 sm:p-8 backdrop-blur-xl flex flex-col items-center text-center ${
                    isDark
                      ? 'bg-slate-900/55 border-white/10'
                      : 'bg-white/85 border-slate-200/80 shadow-sm'
                  }`}
                >
                  <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center my-2">
                    {/* Top Pointer */}
                    <div
                      className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 drop-shadow-md"
                      aria-hidden="true"
                    >
                      <div
                        className={`w-0 h-0 border-l-[13px] border-l-transparent border-r-[13px] border-r-transparent border-t-[24px] ${
                          isDark ? 'border-t-white' : 'border-t-slate-900'
                        }`}
                      />
                    </div>

                    {wheelNames.length === 0 ? (
                      <div
                        className={`w-full h-full rounded-full border-2 border-dashed flex flex-col items-center justify-center p-6 ${
                          isDark
                            ? 'border-white/15 bg-slate-950/50 text-slate-400'
                            : 'border-slate-300 bg-slate-50 text-slate-500'
                        }`}
                      >
                        <Users className="w-9 h-9 mb-2 opacity-60" />
                        <p className="text-sm font-semibold">العجلة بانتظار الأسماء</p>
                        <p className="text-xs mt-1 opacity-80">
                          أضف أسماء من اللوحة الجانبية لبدء التدوير
                        </p>
                      </div>
                    ) : (
                      <div
                        className="w-full h-full rounded-full overflow-hidden shadow-xl"
                        style={{
                          transform: `rotate(${wheelRotation}deg)`,
                          transition: isSpinningWheel
                            ? 'transform 4.2s cubic-bezier(0.14, 0.88, 0.22, 1)'
                            : 'none',
                        }}
                      >
                        <svg viewBox="0 0 320 320" className="w-full h-full">
                          {wheelNames.map((name, idx) => {
                            const startAngle = idx * wheelSliceAngle;
                            const endAngle = (idx + 1) * wheelSliceAngle;
                            const midAngle = startAngle + wheelSliceAngle / 2;
                            const fill = WHEEL_COLORS[idx % WHEEL_COLORS.length];
                            const labelPos = polarToCartesian(160, 160, 102, midAngle);
                            const displayLabel =
                              name.length > 14 ? `${name.slice(0, 13)}…` : name;

                            return (
                              <g key={`${name}-${idx}`}>
                                <path
                                  d={createWheelSlicePath(160, 160, 156, startAngle, endAngle)}
                                  fill={fill}
                                  stroke={isDark ? '#090d16' : '#ffffff'}
                                  strokeWidth="2"
                                />
                                <text
                                  x={labelPos.x}
                                  y={labelPos.y}
                                  fill="#ffffff"
                                  fontSize={wheelNames.length > 10 ? '10.5' : '12.5'}
                                  fontWeight="700"
                                  textAnchor="middle"
                                  dominantBaseline="middle"
                                  transform={`rotate(${midAngle}, ${labelPos.x}, ${labelPos.y})`}
                                >
                                  {displayLabel}
                                </text>
                              </g>
                            );
                          })}
                          <circle
                            cx="160"
                            cy="160"
                            r="22"
                            fill={isDark ? '#0f172a' : '#ffffff'}
                            stroke={isDark ? 'rgba(255,255,255,0.2)' : '#e2e8f0'}
                            strokeWidth="3"
                          />
                        </svg>
                      </div>
                    )}
                  </div>

                  {/* Spin Button */}
                  <button
                    type="button"
                    onClick={handleSpinWheel}
                    disabled={wheelNames.length === 0 || isSpinningWheel}
                    className={`mt-6 flex items-center gap-2.5 px-8 py-3.5 rounded-2xl text-white font-semibold text-base transition-all ${
                      wheelNames.length === 0 || isSpinningWheel
                        ? 'bg-slate-600 opacity-50 cursor-not-allowed'
                        : `${palette.primaryBg} ${palette.primaryBgHover} ${palette.glowShadow} cursor-pointer active:scale-[0.98]`
                    }`}
                  >
                    <Shuffle className="w-5 h-5" />
                    <span>{isSpinningWheel ? 'جاري التدوير...' : 'أدِر العجلة الآن'}</span>
                  </button>

                  {/* Winner Announcement Card */}
                  <AnimatePresence>
                    {wheelWinner && !isSpinningWheel && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.94, y: 8 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.94, y: 8 }}
                        className={`mt-6 w-full max-w-md rounded-2xl border p-4 sm:p-5 ${palette.softBg} ${palette.softBorder}`}
                      >
                        <div className="flex items-center justify-center gap-2 mb-1">
                          <Trophy className={`w-5 h-5 ${palette.primaryText}`} />
                          <span className={`text-xs font-semibold ${palette.primaryText}`}>
                            الاسم المختار عشوائياً
                          </span>
                        </div>
                        <p className="text-2xl font-display font-bold mt-1">{wheelWinner}</p>
                        <div className="flex items-center justify-center gap-2.5 mt-4">
                          <button
                            type="button"
                            onClick={handleRemoveWinnerFromWheel}
                            className={`px-3.5 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer ${palette.primaryBg} ${palette.primaryBgHover}`}
                          >
                            استبعاد الفائز
                          </button>
                          <button
                            type="button"
                            onClick={() => setWheelWinner(null)}
                            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                              isDark
                                ? 'bg-slate-900/70 border-white/10 text-slate-200 hover:bg-slate-800'
                                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            إبقاء وتدوير مجدداً
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Names Input & Management Panel */}
                <div
                  className={`lg:col-span-5 rounded-3xl border p-6 backdrop-blur-xl space-y-5 ${
                    isDark
                      ? 'bg-slate-900/55 border-white/10'
                      : 'bg-white/85 border-slate-200/80 shadow-sm'
                  }`}
                >
                  <div>
                    <h2 className="font-display font-bold text-lg">إضافة وإدارة الأسماء</h2>
                    <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      يمكنك كتابة اسم واحد أو لصق عدة أسماء تفصل بينها فاصلة (، أو ,) أو سطر جديد.
                    </p>
                  </div>

                  <form onSubmit={handleAddWheelNames} className="space-y-3">
                    <textarea
                      rows={3}
                      value={wheelInput}
                      onChange={(e) => setWheelInput(e.target.value)}
                      placeholder="مثال: سارة، محمد، ليان&#10;أو اكتب كل اسم في سطر مستقل..."
                      className={`w-full px-4 py-3 rounded-2xl border text-sm outline-none resize-none transition-colors ${
                        isDark
                          ? 'bg-slate-950/70 border-white/10 text-white placeholder:text-slate-500 focus:border-violet-400'
                          : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-violet-500'
                      }`}
                    />
                    <button
                      type="submit"
                      className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-all cursor-pointer ${palette.primaryBg} ${palette.primaryBgHover}`}
                    >
                      <Plus className="w-4 h-4" />
                      <span>إضافة الأسماء إلى العجلة</span>
                    </button>
                  </form>

                  {/* Saved Names List */}
                  <div className="space-y-2 max-h-[340px] overflow-y-auto pl-1">
                    {wheelNames.length === 0 ? (
                      <div
                        className={`rounded-2xl border border-dashed p-6 text-center text-xs ${
                          isDark
                            ? 'border-white/10 text-slate-400'
                            : 'border-slate-200 text-slate-500'
                        }`}
                      >
                        لا توجد أسماء في القائمة حالياً.
                      </div>
                    ) : (
                      wheelNames.map((name, idx) => {
                        const isEditing = editingWheelIndex === idx;
                        return (
                          <div
                            key={`${idx}-${name}`}
                            className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl border ${
                              isDark
                                ? 'bg-slate-950/50 border-white/10'
                                : 'bg-slate-50 border-slate-200/80'
                            }`}
                          >
                            {isEditing ? (
                              <div className="flex items-center gap-2 w-full">
                                <input
                                  type="text"
                                  value={editingWheelValue}
                                  onChange={(e) => setEditingWheelValue(e.target.value)}
                                  className={`flex-1 px-3 py-1.5 rounded-xl border text-sm outline-none ${
                                    isDark
                                      ? 'bg-slate-900 border-white/15 text-white'
                                      : 'bg-white border-slate-300 text-slate-900'
                                  }`}
                                />
                                <button
                                  type="button"
                                  onClick={() => handleSaveWheelName(idx)}
                                  className={`p-1.5 rounded-lg text-white cursor-pointer ${palette.primaryBg}`}
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingWheelIndex(null)}
                                  className={`p-1.5 rounded-lg border cursor-pointer ${
                                    isDark
                                      ? 'border-white/10 text-slate-300'
                                      : 'border-slate-200 text-slate-600'
                                  }`}
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <>
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span
                                    className="w-3 h-3 rounded-full shrink-0"
                                    style={{
                                      backgroundColor: WHEEL_COLORS[idx % WHEEL_COLORS.length],
                                    }}
                                  />
                                  <span className="text-sm font-medium truncate">{name}</span>
                                </div>

                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => handleStartEditWheelName(idx)}
                                    disabled={isSpinningWheel}
                                    title="تعديل الاسم"
                                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                                      isDark
                                        ? 'text-slate-400 hover:text-white hover:bg-slate-800'
                                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/70'
                                    }`}
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteWheelName(idx)}
                                    disabled={isSpinningWheel}
                                    title="حذف الاسم"
                                    className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* ================================================================== */}
          {/* TAB 4: STUDY STATISTICS & ANALYTICS                                */}
          {/* ================================================================== */}
          {activeTab === 'analytics' && (
            <motion.div
              key="analytics"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="space-y-6"
            >
              <div>
                <h1 className="text-2xl sm:text-3xl font-display font-bold">
                  الإحصائيات والتحليلات الدراسية
                </h1>
                <p className={`text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  قراءة مبنية على جلساتك المكتملة ومهامك المحفوظة محلياً.
                </p>
              </div>

              {/* Top Stats Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div
                  className={`rounded-2xl border p-5 ${
                    isDark
                      ? 'bg-slate-900/60 border-white/10'
                      : 'bg-white/85 border-slate-200/80'
                  }`}
                >
                  <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    دراسة اليوم
                  </span>
                  <div className="text-2xl font-display font-bold mt-1 tabular-nums">
                    {formatDurationArabic(analytics.todayStudySeconds)}
                  </div>
                </div>

                <div
                  className={`rounded-2xl border p-5 ${
                    isDark
                      ? 'bg-slate-900/60 border-white/10'
                      : 'bg-white/85 border-slate-200/80'
                  }`}
                >
                  <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    إجمالي آخر 7 أيام
                  </span>
                  <div className="text-2xl font-display font-bold mt-1 tabular-nums">
                    {formatDurationArabic(analytics.weeklyStudySeconds)}
                  </div>
                </div>

                <div
                  className={`rounded-2xl border p-5 ${
                    isDark
                      ? 'bg-slate-900/60 border-white/10'
                      : 'bg-white/85 border-slate-200/80'
                  }`}
                >
                  <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    الجلسات المكتملة
                  </span>
                  <div className="text-2xl font-display font-bold mt-1 tabular-nums">
                    {analytics.totalCompletedPomodoros}
                  </div>
                </div>

                <div
                  className={`rounded-2xl border p-5 ${
                    isDark
                      ? 'bg-slate-900/60 border-white/10'
                      : 'bg-white/85 border-slate-200/80'
                  }`}
                >
                  <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    أكثر ساعة إنتاجية
                  </span>
                  <div className="text-2xl font-display font-bold mt-1 tabular-nums">
                    {analytics.peakHour !== null
                      ? `${String(analytics.peakHour).padStart(2, '0')}:00`
                      : '—'}
                  </div>
                </div>
              </div>

              {/* Weekly Chart + Subject Distribution */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* 7-Day Bar Chart */}
                <div
                  className={`lg:col-span-7 rounded-3xl border p-6 ${
                    isDark
                      ? 'bg-slate-900/60 border-white/10'
                      : 'bg-white/85 border-slate-200/80'
                  }`}
                >
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="font-display font-bold text-lg">الإنتاجية خلال 7 أيام</h2>
                      <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        عدد دقائق التركيز المكتملة يومياً
                      </p>
                    </div>
                    <TrendingUp className={`w-5 h-5 ${palette.primaryText}`} />
                  </div>

                  {(() => {
                    const maxMins = Math.max(
                      30,
                      ...analytics.last7Days.map((d) => d.minutes)
                    );
                    return (
                      <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end h-48 pt-4">
                        {analytics.last7Days.map((day) => {
                          const heightPct = Math.round((day.minutes / maxMins) * 100);
                          return (
                            <div
                              key={day.key}
                              className="flex flex-col items-center h-full justify-end gap-2"
                            >
                              <span
                                className={`text-[11px] font-semibold tabular-nums ${
                                  day.minutes > 0
                                    ? palette.primaryText
                                    : isDark
                                    ? 'text-slate-500'
                                    : 'text-slate-400'
                                }`}
                              >
                                {day.minutes}د
                              </span>
                              <div
                                className={`w-full max-w-[34px] rounded-t-xl flex items-end overflow-hidden h-32 ${
                                  isDark ? 'bg-slate-800/80' : 'bg-slate-100'
                                }`}
                              >
                                <motion.div
                                  initial={{ height: 0 }}
                                  animate={{ height: `${heightPct}%` }}
                                  transition={{ duration: 0.45, ease: 'easeOut' }}
                                  className={`w-full rounded-t-xl ${palette.primaryBg}`}
                                />
                              </div>
                              <span
                                className={`text-xs ${
                                  isDark ? 'text-slate-400' : 'text-slate-600'
                                }`}
                              >
                                {day.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>

                {/* Subject Breakdown */}
                <div
                  className={`lg:col-span-5 rounded-3xl border p-6 ${
                    isDark
                      ? 'bg-slate-900/60 border-white/10'
                      : 'bg-white/85 border-slate-200/80'
                  }`}
                >
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <h2 className="font-display font-bold text-lg">الوقت حسب المادة</h2>
                      <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        توزيع جلسات الدراسة المسجلة
                      </p>
                    </div>
                    <Award className={`w-5 h-5 ${palette.primaryText}`} />
                  </div>

                  {analytics.weeklyStudySeconds === 0 &&
                  analytics.totalCompletedPomodoros === 0 ? (
                    <div
                      className={`rounded-2xl border border-dashed p-8 text-center text-xs ${
                        isDark
                          ? 'border-white/10 text-slate-400'
                          : 'border-slate-200 text-slate-500'
                      }`}
                    >
                      لا توجد جلسات دراسة مكتملة بعد. أكمل أول جلسة لتظهر إحصائيات المواد هنا.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {analytics.subjectBreakdown.map((item) => {
                        const maxSubjMins = Math.max(
                          1,
                          ...analytics.subjectBreakdown.map((s) => s.minutes)
                        );
                        const pct = Math.round((item.minutes / maxSubjMins) * 100);
                        return (
                          <div key={item.subject}>
                            <div className="flex items-center justify-between text-xs sm:text-sm mb-1.5">
                              <span className="font-medium">{item.subject}</span>
                              <span className="tabular-nums font-semibold opacity-80">
                                {item.minutes} دقيقة
                              </span>
                            </div>
                            <div
                              className={`w-full h-2 rounded-full overflow-hidden ${
                                isDark ? 'bg-slate-800' : 'bg-slate-100'
                              }`}
                            >
                              <div
                                className={`h-full rounded-full ${palette.primaryBg}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* ================================================================== */}
          {/* TAB 5: PERSONALIZATION & SETTINGS                                  */}
          {/* ================================================================== */}
          {activeTab === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="space-y-6 max-w-4xl"
            >
              <div>
                <h1 className="text-2xl sm:text-3xl font-display font-bold">
                  التخصيص والإعدادات
                </h1>
                <p className={`text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  خصّص مدد المؤقت، الألوان، التنبيهات، ونسخ بياناتك احتياطياً.
                </p>
              </div>

              {/* Profile & Goal */}
              <div
                className={`rounded-3xl border p-6 space-y-5 ${
                  isDark
                    ? 'bg-slate-900/60 border-white/10'
                    : 'bg-white/85 border-slate-200/80'
                }`}
              >
                <h2 className="font-display font-bold text-lg">الاسم والهدف اليومي</h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1.5 opacity-80">
                      الاسم الظاهر في التحية
                    </label>
                    <input
                      type="text"
                      value={settings.userName}
                      onChange={(e) =>
                        setSettings((prev) => ({ ...prev, userName: e.target.value }))
                      }
                      className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none ${
                        isDark
                          ? 'bg-slate-950/70 border-white/10 text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1.5 opacity-80">
                      الهدف اليومي للدراسة (بالدقائق)
                    </label>
                    <input
                      type="number"
                      min={15}
                      max={720}
                      step={15}
                      value={settings.dailyGoalMinutes}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          dailyGoalMinutes: Math.max(15, Number(e.target.value) || 60),
                        }))
                      }
                      className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none tabular-nums ${
                        isDark
                          ? 'bg-slate-950/70 border-white/10 text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                    />
                  </div>
                </div>
              </div>

              {/* Timer Durations & Style */}
              <div
                className={`rounded-3xl border p-6 space-y-5 ${
                  isDark
                    ? 'bg-slate-900/60 border-white/10'
                    : 'bg-white/85 border-slate-200/80'
                }`}
              >
                <h2 className="font-display font-bold text-lg">إعدادات المؤقت والنمط</h2>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1.5 opacity-80">
                      مدة الدراسة (دقيقة)
                    </label>
                    <input
                      type="number"
                      min={5}
                      max={180}
                      value={settings.studyDurations.study}
                      onChange={(e) => {
                        const val = Math.max(5, Math.min(180, Number(e.target.value) || 25));
                        setSettings((prev) => ({
                          ...prev,
                          studyDurations: { ...prev.studyDurations, study: val },
                        }));
                        if (!isRunning && mode === 'study') {
                          remainingOnPauseRef.current = val * 60;
                          setRemainingSeconds(val * 60);
                        }
                      }}
                      className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none tabular-nums ${
                        isDark
                          ? 'bg-slate-950/70 border-white/10 text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1.5 opacity-80">
                      الاستراحة القصيرة (دقيقة)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={60}
                      value={settings.studyDurations.shortBreak}
                      onChange={(e) => {
                        const val = Math.max(1, Math.min(60, Number(e.target.value) || 5));
                        setSettings((prev) => ({
                          ...prev,
                          studyDurations: { ...prev.studyDurations, shortBreak: val },
                        }));
                        if (!isRunning && mode === 'shortBreak') {
                          remainingOnPauseRef.current = val * 60;
                          setRemainingSeconds(val * 60);
                        }
                      }}
                      className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none tabular-nums ${
                        isDark
                          ? 'bg-slate-950/70 border-white/10 text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1.5 opacity-80">
                      الاستراحة الطويلة (دقيقة)
                    </label>
                    <input
                      type="number"
                      min={5}
                      max={90}
                      value={settings.studyDurations.longBreak}
                      onChange={(e) => {
                        const val = Math.max(5, Math.min(90, Number(e.target.value) || 15));
                        setSettings((prev) => ({
                          ...prev,
                          studyDurations: { ...prev.studyDurations, longBreak: val },
                        }));
                        if (!isRunning && mode === 'longBreak') {
                          remainingOnPauseRef.current = val * 60;
                          setRemainingSeconds(val * 60);
                        }
                      }}
                      className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none tabular-nums ${
                        isDark
                          ? 'bg-slate-950/70 border-white/10 text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                    />
                  </div>
                </div>

                {/* Timer Visual Style */}
                <div>
                  <label className="block text-xs font-medium mb-2 opacity-80">
                    شكل عرض المؤقت
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {(
                      [
                        { id: 'ring', label: 'حلقة دائرية' },
                        { id: 'digital', label: 'رقمي حديث' },
                        { id: 'minimal-bar', label: 'شريط هادئ' },
                      ] as { id: TimerStyle; label: string }[]
                    ).map((st) => {
                      const active = settings.timerStyle === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() =>
                            setSettings((prev) => ({ ...prev, timerStyle: st.id }))
                          }
                          className={`px-4 py-2.5 rounded-xl border text-sm font-medium transition-all cursor-pointer ${
                            active
                              ? `${palette.softBg} ${palette.softBorder} ${palette.primaryText}`
                              : isDark
                              ? 'border-white/10 text-slate-400 hover:text-slate-200'
                              : 'border-slate-200 text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {st.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Auto-start Next Session Toggle */}
                <div className="flex items-center justify-between pt-2">
                  <div>
                    <p className="text-sm font-medium">الانتقال التلقائي للجلسة التالية</p>
                    <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      يبدأ عدّاد الجلسة أو الاستراحة التالية تلقائياً عند انتهاء العدّاد الحالي.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setSettings((prev) => ({ ...prev, autoStartNext: !prev.autoStartNext }))
                    }
                    className={`w-12 h-7 rounded-full transition-colors p-1 cursor-pointer ${
                      settings.autoStartNext
                        ? palette.primaryBg
                        : isDark
                        ? 'bg-slate-700'
                        : 'bg-slate-300'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white transition-transform ${
                        settings.autoStartNext ? '-translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Theme, Accent & Notifications */}
              <div
                className={`rounded-3xl border p-6 space-y-5 ${
                  isDark
                    ? 'bg-slate-900/60 border-white/10'
                    : 'bg-white/85 border-slate-200/80'
                }`}
              >
                <h2 className="font-display font-bold text-lg">الألوان والتنبيهات</h2>

                <div>
                  <label className="block text-xs font-medium mb-2.5 opacity-80">
                    اللون المميز للواجهة
                  </label>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {(Object.keys(ACCENT_PALETTES) as AccentTheme[]).map((themeKey) => {
                      const item = ACCENT_PALETTES[themeKey];
                      const active = settings.accentTheme === themeKey;
                      return (
                        <button
                          key={themeKey}
                          type="button"
                          onClick={() =>
                            setSettings((prev) => ({ ...prev, accentTheme: themeKey }))
                          }
                          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                            active
                              ? `${palette.softBg} ${palette.softBorder} ${palette.primaryText}`
                              : isDark
                              ? 'border-white/10 text-slate-300 hover:bg-slate-800/70'
                              : 'border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <span className={`w-3.5 h-3.5 rounded-full ${item.swatch}`} />
                          <span>{item.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <label className="block text-xs font-medium mb-1.5 opacity-80">
                      نغمة انتهاء الجلسة
                    </label>
                    <select
                      value={settings.notificationSound}
                      onChange={(e) => {
                        const val = e.target.value as SoundType;
                        setSettings((prev) => ({ ...prev, notificationSound: val }));
                        if (val !== 'none') playNotificationTone(val);
                      }}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none cursor-pointer ${
                        isDark
                          ? 'bg-slate-950/70 border-white/10 text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                    >
                      <option value="chime">رنين هادئ (Chime)</option>
                      <option value="bell">جرس ناعم (Bell)</option>
                      <option value="marimba">ماريمبا دافئ (Marimba)</option>
                      <option value="none">بدون صوت</option>
                    </select>
                  </div>

                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={async () => {
                        if (typeof window === 'undefined' || !('Notification' in window)) {
                          showToast('متصفحك لا يدعم إشعارات النظام.');
                          return;
                        }
                        if (Notification.permission === 'granted') {
                          setSettings((prev) => ({
                            ...prev,
                            browserNotifications: !prev.browserNotifications,
                          }));
                        } else {
                          const perm = await Notification.requestPermission();
                          setSettings((prev) => ({
                            ...prev,
                            browserNotifications: perm === 'granted',
                          }));
                        }
                      }}
                      className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                        settings.browserNotifications
                          ? `${palette.softBg} ${palette.softBorder} ${palette.primaryText}`
                          : isDark
                          ? 'border-white/10 text-slate-300 hover:bg-slate-800'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {settings.browserNotifications ? (
                        <BellRing className="w-4 h-4" />
                      ) : (
                        <Bell className="w-4 h-4" />
                      )}
                      <span>
                        {settings.browserNotifications
                          ? 'إشعارات المتصفح مفعّلة'
                          : 'تفعيل إشعارات المتصفح'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Export & Import Backup (JSON) */}
              <div
                className={`rounded-3xl border p-6 space-y-4 ${
                  isDark
                    ? 'bg-slate-900/60 border-white/10'
                    : 'bg-white/85 border-slate-200/80'
                }`}
              >
                <div>
                  <h2 className="font-display font-bold text-lg">
                    النسخ الاحتياطي ونقل البيانات (JSON)
                  </h2>
                  <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    صدّر جميع مهامك، جلساتك، أسماء العجلة، وإعداداتك كملف JSON أو استورد ملفاً سابقاً لنقل بياناتك إلى جهاز آخر.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-all cursor-pointer ${palette.primaryBg} ${palette.primaryBgHover}`}
                  >
                    <Download className="w-4 h-4" />
                    <span>تصدير البيانات (JSON)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => importFileInputRef.current?.click()}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                      isDark
                        ? 'bg-slate-950/70 border-white/15 text-slate-200 hover:bg-slate-800'
                        : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    <Upload className="w-4 h-4" />
                    <span>استيراد البيانات (JSON)</span>
                  </button>

                  <input
                    ref={importFileInputRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={handleImportJsonFile}
                    className="hidden"
                  />
                </div>

                {backupNotice && (
                  <div
                    className={`px-4 py-3 rounded-2xl border text-xs sm:text-sm font-medium ${
                      backupNotice.type === 'success'
                        ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                        : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                    }`}
                  >
                    {backupNotice.message}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

export default JujuStudy;

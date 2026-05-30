import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  User, Trophy, Clock, CheckCircle2, ChevronRight, Zap, Target, 
  BrainCircuit, BookOpen, Trash2, Plus, Calendar as CalendarIcon, Star, 
  Smile, Bell, Send, Play, Pause, RefreshCcw, Check, Sparkles, 
  Award, ShieldCheck, ArrowRight, Heart
} from 'lucide-react';

interface ProfileHubProps {
  user: any;
  onUpdateUser: (newUser: any) => void;
}

interface ToDoItem {
  id: string;
  text: string;
  priority: 'high' | 'medium' | 'low';
  done: boolean;
  dueDate: string;
}

interface MistakeItem {
  id: string;
  subject: string;
  question: string;
  options: string[];
  correctIndex: number;
  selectedWrongIndex: number;
  explanation: string;
  resolved: boolean;
}

interface Reminder {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  time?: string;
  type: 'quiz' | 'revision' | 'class' | 'other';
}

const DEFAULT_MISTAKES: MistakeItem[] = [
  {
    id: 'mistake-1',
    subject: 'Math',
    question: 'Solve for x if 3x - 7 = 5x + 9.',
    options: ['x = 8', 'x = -8', 'x = 1', 'x = -1'],
    correctIndex: 1,
    selectedWrongIndex: 0,
    explanation: 'Subtract 3x from both sides: -7 = 2x + 9. Subtract 9: -16 = 2x. Thus x = -8.',
    resolved: false
  },
  {
    id: 'mistake-2',
    subject: 'Bangladesh Affairs',
    question: 'Who was the first Prime Minister of Bangladesh?',
    options: ['Sheikh Mujibur Rahman', 'Tajuddin Ahmad', 'Syed Nazrul Islam', 'Captain M. Mansur Ali'],
    correctIndex: 1,
    selectedWrongIndex: 0,
    explanation: 'Tajuddin Ahmad was appointed the first Prime Minister of Bangladesh on April 17, 1971 by the Mujibnagar Government.',
    resolved: false
  },
  {
    id: 'mistake-3',
    subject: 'Physics',
    question: 'What is the dimension of Planck\'s constant (h)?',
    options: ['[ML²T⁻¹]', '[MLT⁻²]', '[ML²T⁻²]', '[MLT⁻¹]'],
    correctIndex: 0,
    selectedWrongIndex: 2,
    explanation: 'Planck\'s constant has units of Joule-seconds (J·s). Dimensionally: [ML²T⁻²] * [T] = [ML²T⁻¹].',
    resolved: false
  }
];

const DEFAULT_REMINDERS: Reminder[] = [
  { id: 'rem-1', date: '2026-05-29', title: '🏆 Friday Weekly Mega Quiz Showdown!', time: '8:00 PM', type: 'quiz' },
  { id: 'rem-2', date: '2026-05-26', title: 'General Science Revision session', time: '10:00 AM', type: 'revision' },
  { id: 'rem-3', date: '2026-05-27', title: 'Math shortcuts live mentor feedback class', time: '04:00 PM', type: 'class' },
];

export const ProfileHub: React.FC<ProfileHubProps> = ({ user, onUpdateUser }) => {
  const navigate = useNavigate();

  // Active sub-section view
  const [activeTab, setActiveTab] = useState<'overview' | 'subjects' | 'mistakes' | 'todos' | 'calendar' | 'studyroom' | 'feedback'>('overview');

  // To Do List State
  const [todos, setTodos] = useState<ToDoItem[]>(() => {
    const saved = localStorage.getItem('takeuup_profile_todos');
    if (saved) return JSON.parse(saved);
    return [
      { id: 't1', text: 'Prepare Bangladesh Affairs timeline notes', priority: 'high', done: false, dueDate: '2026-05-26' },
      { id: 't2', text: 'Attempt Weekly Mega Quiz registration form check', priority: 'medium', done: true, dueDate: '2026-05-25' },
      { id: 't3', text: 'Solve 15 trigonometry mock questions', priority: 'high', done: false, dueDate: '2026-05-27' },
      { id: 't4', text: 'Review mentor feedback on chemistry formulas', priority: 'low', done: false, dueDate: '2026-05-28' },
    ];
  });

  // Mistake Bank State
  const [mistakes, setMistakes] = useState<MistakeItem[]>(() => {
    const saved = localStorage.getItem('takeuup_mistake_bank');
    if (saved) return JSON.parse(saved);
    return DEFAULT_MISTAKES;
  });

  // Calendar Reminders State
  const [reminders, setReminders] = useState<Reminder[]>(() => {
    const saved = localStorage.getItem('takeuup_profile_reminders');
    if (saved) return JSON.parse(saved);
    return DEFAULT_REMINDERS;
  });

  // Study Room / Pomodoro timer states
  const [pomodoroTime, setPomodoroTime] = useState(1500); // 25 minutes default in seconds
  const [timerRunning, setTimerRunning] = useState(false);
  const [studySessionsCount, setStudySessionsCount] = useState(() => {
    return parseInt(localStorage.getItem('takeuup_study_sessions') || '4');
  });
  const [activeNoise, setActiveNoise] = useState<'none' | 'white' | 'forest'>('none');

  // Feedback states
  const [feedbackCategory, setFeedbackCategory] = useState('courses');
  const [feedbackContent, setFeedbackContent] = useState('');
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);
  const [mentorFeedbacks] = useState([
    { id: 'm-f1', mentorName: 'Dr. Shahriar (Math Expert)', date: '2026-05-24', content: 'Incredible speed on MCQ section. Your calculation formulas are right, but beware of simple algebraic sign calculation errors. Double check the negative checking logic!', rating: '9/10' },
    { id: 'm-f2', mentorName: 'Aparna Mallik (Varsity Guide)', date: '2026-05-21', content: 'General Knowledge parameters seem highly consistent. Improve International Affairs history details to raise your ranking benchmark.', rating: '8.5/10' }
  ]);

  // Form states for creating new items
  const [newTodoText, setNewTodoText] = useState('');
  const [newTodoPriority, setNewTodoPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [newTodoDate, setNewTodoDate] = useState('2026-05-26');

  // Resolve Mistake modal
  const [resolvingMistake, setResolvingMistake] = useState<MistakeItem | null>(null);
  const [selectedResolveOption, setSelectedResolveOption] = useState<number | null>(null);
  const [resolveFeedback, setResolveFeedback] = useState('');

  // Add Reminder states
  const [newReminderTitle, setNewReminderTitle] = useState('');
  const [newReminderDate, setNewReminderDate] = useState('2026-05-29');
  const [newReminderTime, setNewReminderTime] = useState('08:00 PM');
  const [newReminderType, setNewReminderType] = useState<'quiz' | 'revision' | 'class' | 'other'>('revision');

  // Selected calendar cell date states
  const todayDateStr = '2026-05-25';
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string>('2026-05-29');

  // Synchronize localStorage
  useEffect(() => {
    localStorage.setItem('takeuup_profile_todos', JSON.stringify(todos));
  }, [todos]);

  useEffect(() => {
    localStorage.setItem('takeuup_mistake_bank', JSON.stringify(mistakes));
  }, [mistakes]);

  useEffect(() => {
    localStorage.setItem('takeuup_profile_reminders', JSON.stringify(reminders));
  }, [reminders]);

  // Study timer effect
  useEffect(() => {
    let interval: any;
    if (timerRunning && pomodoroTime > 0) {
      interval = setInterval(() => {
        setPomodoroTime(prev => prev - 1);
      }, 1000);
    } else if (pomodoroTime === 0) {
      setTimerRunning(false);
      // Give points to the user for completing a study task
      const updatedPoints = user.points + 250;
      const updatedStreak = user.streak + 1;
      const sessionCount = studySessionsCount + 1;
      
      setStudySessionsCount(sessionCount);
      localStorage.setItem('takeuup_study_sessions', String(sessionCount));
      
      const newUser = {
        ...user,
        points: updatedPoints,
        streak: updatedStreak
      };
      
      onUpdateUser(newUser);
      localStorage.setItem('takeuup_user', JSON.stringify(newUser));
      alert("🏆 Perfect Focus! You completed a 25-minute Pomodoro Study session and earned 250 Study Points!");
      setPomodoroTime(1500);
    }
    return () => clearInterval(interval);
  }, [timerRunning, pomodoroTime]);

  const handleCreateTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodoText.trim()) return;

    const newItem: ToDoItem = {
      id: 'todo-' + Date.now(),
      text: newTodoText,
      priority: newTodoPriority,
      done: false,
      dueDate: newTodoDate
    };

    setTodos([newItem, ...todos]);
    setNewTodoText('');
  };

  const toggleTodoDone = (id: string) => {
    setTodos(todos.map(t => {
      if (t.id === id) {
        return { ...t, done: !t.done };
      }
      return t;
    }));
  };

  const deleteTodo = (id: string) => {
    setTodos(todos.filter(t => t.id !== id));
  };

  const handleAddReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReminderTitle.trim()) return;

    const newRem: Reminder = {
      id: 'rem-' + Date.now(),
      date: newReminderDate,
      title: newReminderTitle,
      time: newReminderTime,
      type: newReminderType
    };

    setReminders([newRem, ...reminders]);
    setNewReminderTitle('');
    alert('Reminder has been added to your calendar board!');
  };

  // Submit formal feedback
  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackContent.trim()) return;

    setFeedbackSuccess(true);
    setTimeout(() => {
      setFeedbackSuccess(false);
      setFeedbackContent('');
    }, 3000);
  };

  // Resolve Mistake logic
  const handleResolveMistakeClick = (item: MistakeItem) => {
    setResolvingMistake(item);
    setSelectedResolveOption(null);
    setResolveFeedback('');
  };

  const handleVerifyResolve = () => {
    if (!resolvingMistake || selectedResolveOption === null) return;

    if (selectedResolveOption === resolvingMistake.correctIndex) {
      // Success! Mark mistake as resolved
      setMistakes(prev => prev.map(m => {
        if (m.id === resolvingMistake.id) {
          return { ...m, resolved: true };
        }
        return m;
      }));

      // Reward points!
      const bonusPoints = user.points + 150;
      const updatedUser = { ...user, points: bonusPoints };
      onUpdateUser(updatedUser);
      localStorage.setItem('takeuup_user', JSON.stringify(updatedUser));

      setResolveFeedback('correct');
      setTimeout(() => {
        setResolvingMistake(null);
      }, 1800);
    } else {
      setResolveFeedback('wrong');
    }
  };

  // Extract enrolled subjects based on current class
  const classKey = user.studentClass || 'BCS';
  const subjectsMap: Record<string, string[]> = {
    'job-prep': ['Bangla Language', 'English Literature', 'General Knowledge', 'Math', 'Mental Ability', 'International Affairs', 'Bangladesh Affairs'],
    'Job': ['Bangla Language', 'English Literature', 'General Knowledge', 'Math', 'Mental Ability', 'International Affairs', 'Bangladesh Affairs'],
    'bcs': ['Bangladesh Affairs', 'International Affairs', 'English Language', 'Bangla Literature', 'Mathematical Reasoning', 'Mental Ability', 'General Science', 'ICT'],
    'BCS': ['Bangladesh Affairs', 'International Affairs', 'English Language', 'Bangla Literature', 'Mathematical Reasoning', 'Mental Ability', 'General Science', 'ICT'],
    'hsc': ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'ICT', 'English', 'Bangla'],
    'HSC': ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'ICT', 'English', 'Bangla'],
    'admission': ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'General Knowledge', 'English', 'Bangla'],
    'Admission': ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'General Knowledge', 'English', 'Bangla'],
  };

  const enrolledSubjectsList = subjectsMap[classKey] || subjectsMap['BCS'];

  // Subject coloring and progress parameters
  const getSubjectColor = (sub: string) => {
    const mapping: Record<string, string> = {
      'Physics': 'from-blue-600 to-indigo-600',
      'Chemistry': 'from-teal-500 to-emerald-600',
      'Mathematics': 'from-cyan-500 to-blue-500',
      'Math': 'from-cyan-500 to-blue-500',
      'Mathematical Reasoning': 'from-cyan-500 to-blue-500',
      'Biology': 'from-emerald-500 to-teal-600',
      'General Knowledge': 'from-orange-500 to-rose-500',
      'Bangladesh Affairs': 'from-green-600 to-teal-600',
      'International Affairs': 'from-indigo-600 to-purple-600',
      'English': 'from-fuchsia-500 to-pink-500',
      'English Language': 'from-fuchsia-500 to-pink-500',
      'English Literature': 'from-pink-500 to-rose-500',
      'Bangla': 'from-red-500 to-orange-500',
      'Bangla Literature': 'from-red-500 to-orange-500',
      'ICT': 'from-cyan-600 to-purple-600',
      'Mental Ability': 'from-violet-500 to-purple-500',
      'General Science': 'from-amber-500 to-orange-500',
    };
    return mapping[sub] || 'from-slate-600 to-slate-700';
  };

  const getSubjectProgress = (sub: string) => {
    const nameLength = sub.length;
    return Math.min(95, Math.max(25, (nameLength * 7) % 100)); // deterministic progress
  };

  // Pomodoro formatted text helper
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-8 px-4 font-sans selection:bg-indigo-500 selection:text-white">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Profile Heading Section */}
        <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-[#0a0f1d] to-slate-900 rounded-[2.5rem] border border-slate-800 p-8 md:p-12 shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -mr-28 -mt-28" />
          
          <div className="relative z-10 flex flex-col md:flex-row items-center gap-8 justify-between">
            <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
              {/* Profile Avatar Spot */}
              <div className="relative group">
                <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-indigo-500 to-cyan-400 p-1 shadow-xl shadow-indigo-950/50">
                  <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center text-white text-3xl font-black">
                    {user.name.slice(0, 2).toUpperCase()}
                  </div>
                </div>
                <span className="absolute bottom-1 right-1 w-5 h-5 bg-emerald-500 border-2 border-slate-900 rounded-full animate-pulse" />
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-2">
                  <h1 className="text-3xl font-black tracking-tight text-white">{user.name}</h1>
                  <span className="px-3 py-1 bg-indigo-500/20 text-indigo-300 border border-indigo-400/20 rounded-full text-xs font-black uppercase tracking-widest">
                    STUDENT CAPTAIN
                  </span>
                </div>
                <p className="text-slate-400 text-sm max-w-lg mb-4">
                  Currently enrolling in <span className="text-cyan-400 font-bold">{classKey} Course Blueprint</span>. Verified candidate under email: <span className="text-slate-300 underline font-mono">{user.email || 'abdullahalmaswud21@gmail.com'}</span>
                </p>
                <div className="flex flex-wrap gap-4 items-center justify-center md:justify-start">
                  <div className="flex items-center gap-2 text-yellow-400 font-bold text-xs bg-slate-900/60 p-2 px-3 rounded-full border border-slate-800">
                    <Trophy size={14} /> Global Rank: #{user.rank || '124'}
                  </div>
                  <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs bg-slate-900/60 p-2 px-3 rounded-full border border-slate-800">
                    <Zap size={14} className="animate-pulse text-amber-500" /> Score Points: {user.points.toLocaleString()} pts
                  </div>
                </div>
              </div>
            </div>

            {/* Quick action block */}
            <div className="flex items-center gap-2 flex-wrap justify-center bg-[#0d1326] border border-slate-800 p-5 rounded-3xl shrink-0">
              <div className="text-center px-4 py-2 border-r border-slate-800/80">
                <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Study Streak</span>
                <span className="block text-2xl font-black text-orange-400 flex items-center justify-center gap-1">
                  🔥 {user.streak} <span className="text-xs text-slate-500 font-medium">days</span>
                </span>
              </div>
              <div className="text-center px-4 py-2">
                <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Weekly Quiz</span>
                <Link to="/mega-quiz" className="block text-xs font-bold text-indigo-400 hover:text-indigo-300 uppercase tracking-widest mt-1 flex items-center gap-1 hover:underline">
                  Attend Fri 8PM <ChevronRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-slate-900">
          {[
            { id: 'overview', label: 'Dashboard Hub', icon: <User size={16} /> },
            { id: 'subjects', label: 'Enrolled Subjects', icon: <BookOpen size={16} /> },
            { id: 'mistakes', label: `Mistake Bank (${mistakes.filter(m => !m.resolved).length})`, icon: <BrainCircuit size={16} /> },
            { id: 'todos', label: `To-Do Manager (${todos.filter(t => !t.done).length})`, icon: <CheckCircle2 size={16} /> },
            { id: 'calendar', label: 'Reminder Calendar', icon: <CalendarIcon size={16} /> },
            { id: 'studyroom', label: 'My Study Room', icon: <Clock size={16} /> },
            { id: 'feedback', label: 'Feedback Panel', icon: <Smile size={16} /> },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id as any); setFeedbackSuccess(false); }}
              className={`flex items-center gap-2 px-5 py-3 rounded-full text-xs font-black uppercase tracking-wider border transition-all shrink-0 ${
                activeTab === tab.id 
                ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-950/50' 
                : 'bg-slate-900 border-slate-850 text-slate-400 hover:text-white hover:border-slate-800'
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* CONTAINER VIEWPORTS */}
        
        {/* VIEW 1: HUB OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Left bento: Progress and Streak stats */}
            <div className="md:col-span-2 space-y-6">
              
              {/* Daily Target Progress Meter */}
              <div className="bg-slate-900 border border-slate-850 p-6 md:p-8 rounded-[2rem] space-y-6">
                <div className="flex justify-between items-center bg-slate-950/40 p-4 rounded-2xl border border-slate-800/50">
                  <div>
                    <h3 className="font-bold text-white text-base">Daily Study Mission Target</h3>
                    <p className="text-xs text-slate-500 mt-1">Keep completing tasks daily to keep the streak going.</p>
                  </div>
                  <span className="text-xs font-black text-cyan-400 uppercase bg-cyan-950/50 p-2 rounded-lg border border-cyan-500/20">
                    Goal: {user.dailyGoalCurrent}/{user.dailyGoalTotal}
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold text-slate-400">
                    <span>Mastery Progress</span>
                    <span className="text-white">{Math.round((user.dailyGoalCurrent / user.dailyGoalTotal) * 100)}% Complete</span>
                  </div>
                  <div className="h-3.5 bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-800">
                    <div 
                      className="h-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400 rounded-full transition-all duration-700" 
                      style={{ width: `${(user.dailyGoalCurrent / user.dailyGoalTotal) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 bg-slate-950 rounded-2xl border border-slate-850">
                    <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">To-Dos Remaining</span>
                    <span className="block text-lg font-black text-white">{todos.filter(t => !t.done).length} Pending</span>
                  </div>
                  <div className="p-4 bg-slate-950 rounded-2xl border border-slate-850">
                    <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Mistakes to resolve</span>
                    <span className="block text-lg font-black text-rose-500">{mistakes.filter(m => !m.resolved).length} Mistakes</span>
                  </div>
                  <div className="p-4 bg-slate-950 rounded-2xl border border-slate-850 flex items-center justify-between">
                    <div>
                      <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider">Simulate Study</span>
                      <span className="block text-xs font-bold text-slate-300">Log progression</span>
                    </div>
                    <button 
                      onClick={() => {
                        if (user.dailyGoalCurrent < user.dailyGoalTotal) {
                          const updatedUser = { ...user, dailyGoalCurrent: user.dailyGoalCurrent + 1 };
                          onUpdateUser(updatedUser);
                          localStorage.setItem('takeuup_user', JSON.stringify(updatedUser));
                        } else {
                          alert("Daily goals completely filled! Resetting to 0 so you can practice again.");
                          const updatedUser = { ...user, dailyGoalCurrent: 0 };
                          onUpdateUser(updatedUser);
                          localStorage.setItem('takeuup_user', JSON.stringify(updatedUser));
                        }
                      }}
                      className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-all"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Weekly Study Activity Chart (Custom high fidelity SVG representation) */}
              <div className="bg-slate-900 border border-slate-850 p-6 md:p-8 rounded-[2rem] space-y-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-extrabold text-white text-base">Study Hours metric (This Week)</h3>
                    <p className="text-xs text-slate-500">Distribution of continuous reading sessions</p>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                    <span className="w-2.5 h-2.5 bg-indigo-500 rounded-full" /> Study Time
                  </div>
                </div>

                {/* SVG Beautiful Graph */}
                <div className="relative pt-4 h-48 w-full">
                  <div className="absolute inset-0 flex flex-col justify-between py-2 pointer-events-none">
                    {[4, 3, 2, 1, 0].map(h => (
                      <div key={h} className="w-full border-t border-slate-800/50 flex justify-between text-[9px] text-slate-600 font-bold">
                        <span>{h} hrs</span>
                      </div>
                    ))}
                  </div>
                  
                  {/* Bars container */}
                  <div className="absolute inset-x-8 bottom-0 h-40 flex justify-between items-end">
                    {[
                      { day: 'Mon', hrs: 3.2, active: false },
                      { day: 'Tue', hrs: 4.5, active: false },
                      { day: 'Wed', hrs: 2.1, active: false },
                      { day: 'Thu', hrs: 3.8, active: false },
                      { day: 'Fri', hrs: 1.5, active: false },
                      { day: 'Sat', hrs: 4.8, active: true },
                      { day: 'Sun', hrs: 3.4, active: false },
                    ].map((item, index) => {
                      const percentage = (item.hrs / 5) * 100;
                      return (
                        <div key={index} className="flex flex-col items-center justify-end h-full w-10 group relative">
                          {/* Tooltip */}
                          <div className="opacity-0 group-hover:opacity-100 absolute -top-8 px-2 py-1 bg-slate-800 text-white text-[10px] font-bold rounded border border-slate-700 transition-opacity whitespace-nowrap z-20">
                            {item.hrs} hours
                          </div>
                          
                          {/* Bar */}
                          <div 
                            className={`w-5 rounded-t-lg transition-all duration-500 hover:scale-[1.1] ${
                              item.active 
                              ? 'bg-gradient-to-t from-orange-500 to-rose-400 shadow-lg shadow-orange-500/20' 
                              : 'bg-gradient-to-t from-indigo-600 to-cyan-400 hover:from-indigo-500 hover:to-cyan-300'
                            }`}
                            style={{ height: `${percentage}%` }}
                          />
                          <span className="text-[10px] font-bold text-slate-500 mt-2 block">{item.day}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

            </div>

            {/* Right sidebar: Study Room / Mega Quiz Reminders */}
            <div className="space-y-6">
              
              {/* Study Room Pomodoro widget */}
              <div className="bg-gradient-to-br from-[#12192d] via-slate-900 to-black border border-indigo-950 p-6 rounded-[2rem] space-y-4 text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl" />
                
                <div className="flex justify-between items-center text-left">
                  <div>
                    <h4 className="font-bold text-white text-sm">Study Focus Timer</h4>
                    <p className="text-[10px] text-slate-400">Pomodoro focus block</p>
                  </div>
                  <span className="text-[10px] font-black text-amber-500 uppercase bg-amber-950/50 p-1.5 px-2.5 rounded border border-amber-500/20">
                    ☕ Session #{studySessionsCount}
                  </span>
                </div>

                <div className="py-4">
                  <span className="block text-4xl font-mono text-white font-black tracking-widest">{formatTime(pomodoroTime)}</span>
                  <p className="text-[10px] text-slate-500 uppercase font-semibold mt-1">Boost standard performance criteria</p>
                </div>

                <div className="flex items-center justify-center gap-2">
                  <button
                    onClick={() => setTimerRunning(!timerRunning)}
                    className="p-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full transition-all"
                  >
                    {timerRunning ? <Pause size={18} /> : <Play size={18} fill="currentColor" />}
                  </button>
                  <button
                    onClick={() => { setTimerRunning(false); setPomodoroTime(1500); }}
                    className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-full transition-all border border-slate-700"
                  >
                    <RefreshCcw size={18} />
                  </button>
                </div>

                {/* Noise selection option */}
                <div className="grid grid-cols-2 gap-2 pt-2 text-[10px] font-bold text-slate-400">
                  <button 
                    onClick={() => setActiveNoise(activeNoise === 'white' ? 'none' : 'white')}
                    className={`p-2 rounded border transition-all ${activeNoise === 'white' ? 'bg-indigo-500/20 text-indigo-400 border-indigo-500/40' : 'bg-slate-950/50 border-slate-850'}`}
                  >
                    🎧 White Noise
                  </button>
                  <button 
                    onClick={() => setActiveNoise(activeNoise === 'forest' ? 'none' : 'forest')}
                    className={`p-2 rounded border transition-all ${activeNoise === 'forest' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' : 'bg-slate-950/50 border-slate-850'}`}
                  >
                    🌲 Forest Ambient
                  </button>
                </div>
              </div>

              {/* Calendar Quick reminder card list */}
              <div className="bg-slate-900 border border-slate-850 p-6 rounded-[2rem] space-y-4">
                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                  <h4 className="font-bold text-white text-sm">Upcoming Key Dates</h4>
                  <button onClick={() => setActiveTab('calendar')} className="text-[10px] font-black text-indigo-400 hover:underline uppercase">View board</button>
                </div>

                <div className="space-y-3">
                  {reminders.slice(0, 3).map((rem) => (
                    <div key={rem.id} className="p-3 bg-slate-950/60 rounded-xl border border-slate-850 flex items-start gap-3">
                      <div className={`p-1.5 rounded-lg shrink-0 ${
                        rem.type === 'quiz' ? 'bg-rose-500/10 text-rose-400' :
                        rem.type === 'class' ? 'bg-purple-500/10 text-purple-400' :
                        'bg-blue-500/10 text-blue-400'
                      }`}>
                        <CalendarIcon size={14} />
                      </div>
                      <div>
                        <span className="block text-xs font-bold text-white">{rem.title}</span>
                        <span className="block text-[9px] text-slate-500 font-bold uppercase tracking-wider mt-1">Date: {rem.date} {rem.time ? `at ${rem.time}` : ''}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>
        )}

        {/* VIEW 2: ENROLLED SUBJECTS */}
        {activeTab === 'subjects' && (
          <div className="space-y-6">
            <div className="p-6 bg-slate-900 border border-slate-850 rounded-3xl">
              <h3 className="text-xl font-bold text-white mb-2">Subject Board (Course Module Blueprint)</h3>
              <p className="text-xs text-slate-400">All modules dynamically assigned based on your class schedule: <span className="font-bold text-cyan-400">{classKey}</span></p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {enrolledSubjectsList.map((subjectName) => {
                const percentage = getSubjectProgress(subjectName);
                const color = getSubjectColor(subjectName);
                return (
                  <div key={subjectName} className="bg-slate-900 border border-slate-850 rounded-3xl p-6 hover:border-slate-700 transition-all flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest bg-slate-950 p-2 py-1 base border border-slate-850 rounded">
                          Active Blueprint
                        </span>
                        <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${color} flex items-center justify-center text-white font-black text-xs`}>
                          {subjectName[0]}
                        </div>
                      </div>
                      
                      <h4 className="text-lg font-bold text-white mb-1.5">{subjectName}</h4>
                      <p className="text-xs text-slate-500 mb-6 font-light">Interactive reading rooms, syllabus mock sheets, flashcard sets, and live quizzes.</p>
                    </div>

                    <div className="space-y-4">
                      {/* Progress Parameter */}
                      <div className="space-y-2">
                        <div className="flex justify-between items-center text-[10px] font-bold text-slate-400">
                          <span>Syllabus Covered</span>
                          <span className="text-white">{percentage}%</span>
                        </div>
                        <div className="h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-850">
                          <div className={`h-full bg-gradient-to-r ${color} rounded-full`} style={{ width: `${percentage}%` }} />
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-2">
                        <Link 
                          to={`/reading-room/${encodeURIComponent(subjectName)}`}
                          className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-755 border border-slate-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl text-center transition-all inline-block hover:scale-[1.01]"
                        >
                          Study Room
                        </Link>
                        <Link 
                          to="/quiz"
                          className="p-2.5 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 rounded-xl border border-indigo-500/20 transition-colors"
                          title="Subject Mock Quizzes"
                        >
                          <Trophy size={16} />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* VIEW 3: MISTAKE BANK */}
        {activeTab === 'mistakes' && (
          <div className="space-y-6">
            <div className="p-6 bg-slate-900 border border-slate-850 rounded-3xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-xl font-bold text-white mb-1">Mistake Bank</h3>
                <p className="text-xs text-slate-400">Verify past test failures, re-solve equations, and clear mistakes to reclaim point bonuses!</p>
              </div>
              <div className="flex items-center gap-2 bg-rose-950/30 border border-rose-500/20 p-3 rounded-2xl">
                <span className="text-xl font-black text-rose-400">{mistakes.filter(m => !m.resolved).length}</span>
                <span className="text-[10px] font-bold text-rose-300 uppercase tracking-widest">Unresolved Mistakes</span>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-850 rounded-[2rem] overflow-hidden">
              <div className="p-6 border-b border-slate-850 flex items-center justify-between">
                <h4 className="font-bold text-white text-sm">Mistakes Profile Registry</h4>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Solve correctly to earn 150 study points</span>
              </div>

              {mistakes.length === 0 ? (
                <div className="p-12 text-center text-slate-500">
                  <CheckCircle2 size={40} className="text-emerald-500 mx-auto mb-4" />
                  <p className="font-bold text-white">Your Mistake Bank is clean!</p>
                  <p className="text-xs text-slate-500 mt-1">Excellent job! You didn't leave any unresolved questions in your profile registry.</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-850">
                  {mistakes.map((item) => (
                    <div key={item.id} className={`p-6 transition-colors ${item.resolved ? 'bg-emerald-950/10' : 'hover:bg-slate-950/35'}`}>
                      <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-3">
                        <div className="flex items-center gap-3">
                          <span className="px-2.5 py-1 text-[9px] font-black uppercase tracking-wider bg-slate-850 text-indigo-400 border border-slate-800 rounded">
                            {item.subject}
                          </span>
                          {item.resolved ? (
                            <span className="px-2.5 py-1 text-[9px] font-black uppercase tracking-wider bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 rounded flex items-center gap-1">
                              <CheckCircle2 size={10} /> Resolved Clear
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 text-[9px] font-black uppercase tracking-wider bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded flex items-center gap-1">
                              ⚠️ Pending Focus
                            </span>
                          )}
                        </div>

                        {!item.resolved && (
                          <button
                            onClick={() => handleResolveMistakeClick(item)}
                            className="text-xs font-black uppercase tracking-wider px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-all"
                          >
                            Re-solve Problem
                          </button>
                        )}
                      </div>

                      <p className="text-sm font-bold text-white mb-2">"{item.question}"</p>
                      
                      <div className="grid grid-cols-2 gap-2 text-xs text-slate-500 max-w-lg mb-2">
                        {item.options.map((opt, i) => (
                          <div key={i} className={`p-2 rounded border ${
                            i === item.correctIndex && item.resolved ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-400 font-bold' :
                            i === item.selectedWrongIndex ? 'bg-rose-950/10 border-rose-500/20 text-rose-300 font-bold line-through' :
                            'bg-slate-950/30 border-slate-850'
                          }`}>
                            {opt} {i === item.correctIndex && item.resolved && '✔'} {i === item.selectedWrongIndex && '❌'}
                          </div>
                        ))}
                      </div>

                      {item.resolved && (
                        <p className="text-xs text-slate-400 bg-slate-950/50 p-3 rounded-xl border border-slate-850 mt-3">
                          <strong className="text-emerald-400">Explanation:</strong> {item.explanation}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* RESOLVING MODAL */}
            {resolvingMistake && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => setResolvingMistake(null)} />
                <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl animate-in zoom-in-95 duration-200">
                  <h4 className="text-lg font-black text-white mb-4">Re-solving {resolvingMistake.subject} mistake</h4>
                  <p className="text-sm text-slate-300 font-bold mb-6">"{resolvingMistake.question}"</p>

                  <div className="space-y-2.5 mb-6">
                    {resolvingMistake.options.map((opt, idx) => (
                      <button
                        key={idx}
                        onClick={() => { setSelectedResolveOption(idx); setResolveFeedback(''); }}
                        className={`w-full text-left p-4 rounded-2xl border transition-all text-xs font-semibold flex justify-between items-center ${
                          selectedResolveOption === idx 
                          ? 'bg-indigo-600/20 border-indigo-500 text-white' 
                          : 'bg-slate-950/50 border-slate-850 text-slate-400 hover:border-slate-800'
                        }`}
                      >
                        <span>{opt}</span>
                        <div className={`w-4 h-4 rounded-full border ${selectedResolveOption === idx ? 'bg-indigo-500 border-indigo-400' : 'border-slate-800'}`} />
                      </button>
                    ))}
                  </div>

                  {resolveFeedback === 'correct' && (
                    <p className="p-3 bg-emerald-950/30 text-emerald-400 border border-emerald-500/20 rounded-xl text-xs font-bold text-center animate-pulse mb-4">
                      🎉 Correct Answer! Mark resolved and credited +150 study points to your profile!
                    </p>
                  )}

                  {resolveFeedback === 'wrong' && (
                    <p className="p-3 bg-rose-950/30 text-rose-400 border border-rose-500/20 rounded-xl text-xs font-bold text-center mb-4">
                      ❌ That is incorrect. Please read the mathematical formula logic and try again!
                    </p>
                  )}

                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setResolvingMistake(null)}
                      className="px-4 py-2 text-slate-400 hover:text-white text-xs font-bold uppercase transition"
                    >
                      Close
                    </button>
                    <button
                      onClick={handleVerifyResolve}
                      disabled={selectedResolveOption === null || resolveFeedback === 'correct'}
                      className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-850 disabled:text-slate-500 text-white text-xs font-bold uppercase border border-indigo-500/20 rounded-xl transition"
                    >
                      Verify Option
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* VIEW 4: TO DO MANAGER */}
        {activeTab === 'todos' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left 2 col: list */}
            <div className="lg:col-span-2 space-y-6">
              <div className="p-6 bg-slate-900 border border-slate-850 rounded-3xl flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-white mb-1">To-Do Manager</h3>
                  <p className="text-xs text-slate-400">Plan daily revision goals, assignments, and study schedule.</p>
                </div>
                <span className="text-xs font-bold text-indigo-400 bg-indigo-950/50 p-2 border border-indigo-500/20 rounded-lg">
                  {todos.filter(t => !t.done).length} Pending Tasks
                </span>
              </div>

              <div className="bg-slate-900 border border-slate-850 rounded-[2.5rem] p-6 space-y-4">
                {todos.length === 0 ? (
                  <p className="text-slate-500 text-center py-8">No tasks recorded yet. Create one on the right side panel!</p>
                ) : (
                  <div className="space-y-3">
                    {todos.map((item) => (
                      <div 
                        key={item.id} 
                        className={`flex items-center justify-between p-4 bg-slate-950 border border-slate-850 rounded-2xl transition-all hover:border-slate-800 ${
                          item.done ? 'opacity-65' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => toggleTodoDone(item.id)}
                            className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all shrink-0 ${
                              item.done 
                              ? 'bg-indigo-600 border-indigo-500 text-white' 
                              : 'border-slate-650 hover:border-indigo-500'
                            }`}
                          >
                            {item.done && <Check size={12} strokeWidth={3} />}
                          </button>
                          
                          <div>
                            <span className={`text-sm font-bold ${item.done ? 'text-slate-500 line-through' : 'text-slate-200'}`}>
                              {item.text}
                            </span>
                            <div className="flex items-center gap-2 mt-1">
                              <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded ${
                                item.priority === 'high' ? 'bg-rose-500/10 text-rose-400' :
                                item.priority === 'medium' ? 'bg-orange-500/10 text-orange-400' :
                                'bg-slate-800 text-slate-400'
                              }`}>
                                {item.priority} Priority
                              </span>
                              <span className="text-[9px] text-slate-500 font-bold">Due: {item.dueDate}</span>
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => deleteTodo(item.id)}
                          className="p-1.5 bg-slate-900/60 hover:bg-rose-500/10 border border-slate-850 hover:border-rose-500/20 text-slate-500 hover:text-rose-400 rounded-lg transition-all"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right sidebar: Form */}
            <div className="bg-slate-900 border border-slate-850 p-6 rounded-[2rem] h-fit">
              <h4 className="font-bold text-white text-sm uppercase tracking-wider mb-4 border-b border-slate-800 pb-3">New Study Task</h4>
              
              <form onSubmit={handleCreateTodo} className="space-y-4">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">Task Description</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Master BCS Math Chapter 4"
                    value={newTodoText}
                    onChange={(e) => setNewTodoText(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl p-3 text-xs text-white placeholder:text-slate-700 font-bold focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">Priority</label>
                    <select
                      value={newTodoPriority}
                      onChange={(e: any) => setNewTodoPriority(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl p-3 text-xs text-slate-400 font-bold focus:outline-none"
                    >
                      <option value="high">🔴 High</option>
                      <option value="medium">🟡 Medium</option>
                      <option value="low">⚪ Low</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">Due Date</label>
                    <input
                      type="date"
                      value={newTodoDate}
                      onChange={(e) => setNewTodoDate(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl p-3 text-xs text-slate-400 font-bold focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full mt-2 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-xl text-xs uppercase tracking-widest transition-all"
                >
                  Create Task
                </button>
              </form>
            </div>

          </div>
        )}

        {/* VIEW 5: REMINDER CALENDAR */}
        {activeTab === 'calendar' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left 2 col: Mock interactive Calendar Grid of May 2026 */}
            <div className="lg:col-span-2 bg-slate-900 border border-slate-850 rounded-[2.5rem] p-6 md:p-8 space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-extrabold text-white text-base">Reminder Calendar</h3>
                  <p className="text-xs text-indigo-400 font-semibold uppercase tracking-wider">May 2026 schedule board</p>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-400 font-bold bg-slate-950 px-3.5 py-1.5 border border-slate-850 rounded-full">
                  📅 Interactive Grid Map
                </div>
              </div>

              {/* Grid Header days */}
              <div className="grid grid-cols-7 gap-2 text-center text-[10px] font-black text-slate-500 uppercase tracking-widest">
                <span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
              </div>

              {/* Day cells */}
              <div className="grid grid-cols-7 gap-2">
                {[
                  // Empty slots to offset start (May 2026 starts on Friday, index 5)
                  null, null, null, null, null,
                  { day: 1, dateStr: '2026-05-01' },
                  { day: 2, dateStr: '2026-05-02' },
                  { day: 3, dateStr: '2026-05-03' },
                  { day: 4, dateStr: '2026-05-04' },
                  { day: 5, dateStr: '2026-05-05' },
                  { day: 6, dateStr: '2026-05-06' },
                  { day: 7, dateStr: '2026-05-07' },
                  { day: 8, dateStr: '2026-05-08' },
                  { day: 9, dateStr: '2026-05-09' },
                  { day: 10, dateStr: '2026-05-10' },
                  { day: 11, dateStr: '2026-05-11' },
                  { day: 12, dateStr: '2026-05-12' },
                  { day: 13, dateStr: '2026-05-13' },
                  { day: 14, dateStr: '2026-05-14' },
                  { day: 15, dateStr: '2026-05-15' },
                  { day: 16, dateStr: '2026-05-16' },
                  { day: 17, dateStr: '2026-05-17' },
                  { day: 18, dateStr: '2026-05-18' },
                  { day: 19, dateStr: '2026-05-19' },
                  { day: 20, dateStr: '2026-05-20' },
                  { day: 21, dateStr: '2026-05-21' },
                  { day: 22, dateStr: '2026-05-22' },
                  { day: 23, dateStr: '2026-05-23' },
                  { day: 24, dateStr: '2026-05-24' },
                  { day: 25, dateStr: '2026-05-25' }, // Today
                  { day: 26, dateStr: '2026-05-26' },
                  { day: 27, dateStr: '2026-05-27' },
                  { day: 28, dateStr: '2026-05-28' },
                  { day: 29, dateStr: '2026-05-29' }, // Friday quiz!
                  { day: 30, dateStr: '2026-05-30' },
                  { day: 31, dateStr: '2026-05-31' },
                ].map((item, index) => {
                  if (item === null) {
                    return <div key={`empty-${index}`} className="aspect-square bg-[#0c0d16]/30 border border-transparent rounded-xl" />;
                  }

                  const hasEvent = reminders.some(rem => rem.date === item.dateStr);
                  const isToday = item.dateStr === todayDateStr;
                  const isSelected = selectedCalendarDate === item.dateStr;

                  return (
                    <button
                      key={item.dateStr}
                      onClick={() => {
                        setSelectedCalendarDate(item.dateStr);
                        setNewReminderDate(item.dateStr);
                      }}
                      className={`aspect-square p-2 rounded-xl border flex flex-col justify-between transition-all relative ${
                        isSelected 
                        ? 'bg-indigo-600/35 border-indigo-500 scale-[1.05] z-10' 
                        : isToday 
                        ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400' 
                        : hasEvent
                        ? 'bg-slate-900 border-slate-700/80 text-white'
                        : 'bg-slate-950/40 border-slate-850 hover:bg-slate-800 text-slate-400'
                      }`}
                    >
                      <span className="text-xs font-bold font-mono">{item.day}</span>
                      
                      {/* Event dot/status bar */}
                      {hasEvent && (
                        <span className="w-2.5 h-1.5 rounded-full bg-rose-500 block self-end" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Detail view for selected date */}
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-850 mt-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">
                  Schedules for: <span className="text-white underline">{selectedCalendarDate}</span>
                </h4>
                
                {reminders.filter(rem => rem.date === selectedCalendarDate).length === 0 ? (
                  <p className="text-xs text-slate-500 font-bold py-2">No special reminders or events scheduled for this day.</p>
                ) : (
                  <div className="space-y-2">
                    {reminders.filter(rem => rem.date === selectedCalendarDate).map((rem) => (
                      <div key={rem.id} className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className={`w-2 h-2 rounded-full ${
                            rem.type === 'quiz' ? 'bg-rose-500' :
                            rem.type === 'class' ? 'bg-purple-500' :
                            'bg-blue-500'
                          }`} />
                          <span className="text-xs font-bold text-white mb-0.5">{rem.title}</span>
                        </div>
                        {rem.time && (
                          <span className="text-[10px] font-black text-cyan-400 bg-cyan-950/50 p-1 px-2.5 rounded border border-cyan-500/10">
                            ⏱️ {rem.time}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right sidebar: Add Custom calendar alert */}
            <div className="bg-slate-900 border border-slate-850 p-6 rounded-[2rem] h-fit">
              <h4 className="font-bold text-white text-sm uppercase tracking-wider mb-4 border-b border-slate-800 pb-3">Create Alert</h4>
              
              <form onSubmit={handleAddReminder} className="space-y-4">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">Reminder Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Solve BCS 17th Paper"
                    value={newReminderTitle}
                    onChange={(e) => setNewReminderTitle(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl p-3 text-xs text-white placeholder:text-slate-750 font-bold focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">Event Type</label>
                  <select
                    value={newReminderType}
                    onChange={(e: any) => setNewReminderType(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl p-3 text-xs text-slate-400 font-bold focus:outline-none"
                  >
                    <option value="quiz">🏆 Prize Quiz</option>
                    <option value="revision">📝 Self Revision</option>
                    <option value="class">🎓 Mentor Session</option>
                    <option value="other">⭐ Other Target</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">Time Label</label>
                    <input
                      type="text"
                      placeholder="e.g. 08:30 PM"
                      value={newReminderTime}
                      onChange={(e) => setNewReminderTime(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl p-3 text-xs text-white placeholder:text-slate-700 font-bold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">Date Selected</label>
                    <input
                      type="date"
                      required
                      value={newReminderDate}
                      onChange={(e) => setNewReminderDate(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl p-3 text-xs text-slate-400 font-bold focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full mt-2 py-3 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-black rounded-xl text-xs uppercase tracking-widest transition-all shadow-lg"
                >
                  Save Reminder
                </button>
              </form>
            </div>

          </div>
        )}

        {/* VIEW 6: MY STUDY ROOM */}
        {activeTab === 'studyroom' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-slate-900 border border-slate-855 rounded-3xl p-8 text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
              
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/10 border border-emerald-400/20 text-emerald-400 mb-6">
                🔥 Pomodoro focus block activated
              </span>

              <h2 className="text-3xl font-black text-white tracking-tight mb-2">Immersive Study Room</h2>
              <p className="text-sm text-slate-400 max-w-md mx-auto mb-10 leading-relaxed font-light">
                Study systematically without notifications. Put on your headphones, select an ambient sound generator, and start reading your course blueprint modules.
              </p>

              {/* Main Timer Display */}
              <div className="relative inline-flex items-center justify-center p-8 bg-slate-950/60 rounded-[3rem] border border-slate-800 max-w-xs w-full mb-10 shadow-inner">
                <div className="text-center">
                  <span className="block text-5xl font-mono text-white font-black tracking-widest">{formatTime(pomodoroTime)}</span>
                  <span className="text-[9px] uppercase font-black tracking-wider text-slate-500 block mt-2">Study time remaining</span>
                </div>
              </div>

              {/* Timer Controls Row */}
              <div className="flex items-center justify-center gap-4 mb-10">
                <button
                  onClick={() => setTimerRunning(!timerRunning)}
                  className={`px-8 py-3.5 rounded-2xl font-black uppercase tracking-wider text-sm flex items-center gap-2 transition-all ${
                    timerRunning 
                    ? 'bg-rose-600 text-white hover:bg-rose-500 shadow-xl shadow-rose-950/50' 
                    : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-xl shadow-emerald-500/20'
                  }`}
                >
                  {timerRunning ? (
                    <><Pause size={16} /> Pause Focus</>
                  ) : (
                    <><Play size={16} fill="currentColor" /> Resume Focus</>
                  )}
                </button>

                <button
                  onClick={() => { setTimerRunning(false); setPomodoroTime(1500); }}
                  className="px-6 py-3.5 bg-slate-800 hover:bg-slate-755 text-slate-300 font-bold text-sm uppercase tracking-wider border border-slate-705 rounded-2xl transition"
                >
                  Reset
                </button>
              </div>

              {/* Immersive Audio selections */}
              <div className="bg-slate-950/40 border border-slate-850 p-6 rounded-[2.5rem] max-w-lg mx-auto text-left space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center border-b border-slate-850 pb-3">Ambient focus sounds</h4>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <button
                    onClick={() => setActiveNoise(activeNoise === 'white' ? 'none' : 'white')}
                    className={`p-3 rounded-2xl border font-bold text-xs flex items-center justify-between transition-all ${
                      activeNoise === 'white' 
                      ? 'bg-indigo-500/20 border-indigo-500 text-indigo-400 shadow' 
                      : 'bg-slate-950/40 border-slate-850 text-slate-500 hover:border-slate-800'
                    }`}
                  >
                    <span>White Noise Synth</span>
                    <span>{activeNoise === 'white' ? '🔊' : '🔇'}</span>
                  </button>

                  <button
                    onClick={() => setActiveNoise(activeNoise === 'forest' ? 'none' : 'forest')}
                    className={`p-3 rounded-2xl border font-bold text-xs flex items-center justify-between transition-all ${
                      activeNoise === 'forest' 
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400 shadow' 
                      : 'bg-slate-950/40 border-slate-850 text-slate-500 hover:border-slate-800'
                    }`}
                  >
                    <span>Forest Stream</span>
                    <span>{activeNoise === 'forest' ? '🔊' : '🔇'}</span>
                  </button>
                </div>
              </div>

              {/* Reading room gate */}
              <div className="mt-8 pt-6 border-t border-slate-850 flex flex-col items-center">
                <p className="text-xs text-slate-500 mb-4">Want to read textbooks and attempt mock topic sheets?</p>
                <Link 
                  to={`/reading-room/${encodeURIComponent(enrolledSubjectsList[0] || 'Bangladesh Affairs')}`}
                  className="px-8 py-3 bg-slate-900 hover:bg-slate-800 border border-slate-750 text-cyan-400 font-black rounded-2xl text-xs uppercase tracking-wider flex items-center gap-2 transition"
                >
                  Enter Full Text Reading Room <ArrowRight size={14} />
                </Link>
              </div>

            </div>
          </div>
        )}

        {/* VIEW 7: FEEDBACK PANEL */}
        {activeTab === 'feedback' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left 2 col: Mentor feedback comments list */}
            <div className="lg:col-span-2 space-y-6">
              <div className="p-6 bg-slate-900 border border-slate-850 rounded-3xl">
                <h3 className="text-xl font-bold text-white mb-1">Mentor Feedback Comments</h3>
                <p className="text-xs text-slate-400">Personal remarks and marks left directly on your answers and exam performance.</p>
              </div>

              <div className="space-y-4">
                {mentorFeedbacks.map((f) => (
                  <div key={f.id} className="p-6 bg-slate-900 border border-slate-850 rounded-[2rem] space-y-4">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <span className="block font-black text-white text-sm">{f.mentorName}</span>
                        <span className="block text-[9px] text-slate-500 font-bold uppercase tracking-wider mt-0.5">Date: {f.date}</span>
                      </div>
                      
                      <span className="text-xs font-black text-emerald-400 bg-emerald-950/40 p-1.5 px-3 rounded border border-emerald-500/20">
                        Score: {f.rating}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed font-light bg-slate-955 p-4 rounded-xl border border-slate-850">
                      "{f.content}"
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right sidebar: Send Feedback Form */}
            <div className="bg-slate-900 border border-slate-850 p-6 rounded-[2rem] h-fit">
              <h4 className="font-bold text-white text-sm uppercase tracking-wider mb-4 border-b border-slate-800 pb-3">Submit Feedback</h4>
              
              {feedbackSuccess ? (
                <div className="py-6 text-center text-emerald-400 space-y-2 animate-in zoom-in-95">
                  <CheckCircle2 size={32} className="mx-auto" />
                  <p className="font-extrabold text-sm">Feedback Recorded!</p>
                  <p className="text-[10px] text-slate-500 leading-relaxed font-bold uppercase">Thank you! Your suggestion has been logged as an improvement ticket.</p>
                </div>
              ) : (
                <form onSubmit={handleFeedbackSubmit} className="space-y-4">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">Category</label>
                    <select
                      value={feedbackCategory}
                      onChange={(e) => setFeedbackCategory(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl p-3 text-xs text-slate-400 font-bold focus:outline-none"
                    >
                      <option value="courses">🎓 Reading Room &amp; Syllabus</option>
                      <option value="quizzes">🏆 Mega Quiz Experience</option>
                      <option value="mentors">👥 Mentor Response</option>
                      <option value="other">⚙️ Application technical feedback</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">Rating Accent</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setFeedbackRating(star)}
                          className={`p-1.5 rounded transition-colors ${feedbackRating >= star ? 'text-yellow-400' : 'text-slate-700'}`}
                        >
                          <Star size={18} fill="currentColor" />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1.5">Your Comments</label>
                    <textarea
                      required
                      rows={4}
                      placeholder="Share your experience or ask the team for content updates..."
                      value={feedbackContent}
                      onChange={(e) => setFeedbackContent(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl p-3 text-xs text-white placeholder:text-slate-750 font-bold focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full mt-2 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-xl text-xs uppercase tracking-widest transition-all"
                  >
                    Submit Ticket
                  </button>
                </form>
              )}
            </div>

          </div>
        )}

      </div>
    </div>
  );
};

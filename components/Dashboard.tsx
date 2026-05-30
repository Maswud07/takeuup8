import React, { useState, useEffect, useRef } from 'react';
import { Link, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { Flame, Trophy, Target, Zap, BookOpen, Clock, ChevronRight, ChevronLeft, BrainCircuit, Atom, Calculator, FlaskConical, Globe, Dna, CheckCircle, TrendingUp, Briefcase, GraduationCap, Shield, X, Loader2, Sparkles, Calendar, FileText, Search, UserCheck, LayoutGrid, Database, Users, Video, Download, ArrowRight, PlayCircle, BarChart3, Star, Crown, Lock, PenTool, Layers, Settings, Bell, Calculator as CalcIcon, Timer, Languages, StickyNote, Gift, Rocket, Plus, CheckCircle2 } from 'lucide-react';
import { generateTodayStudyTask } from '../geminiService';
import { useLanguage } from '../LanguageContext';
import { ProfileModal } from './ProfileModal';
import { ProfileHub } from './ProfileHub';

const ICON_MAP: Record<string, React.ReactNode> = {
    'Physics': <Atom size={24} />,
    'Chemistry': <FlaskConical size={24} />,
    'Math': <Calculator size={24} />,
    'Biology': <Dna size={24} />,
    'English': <BookOpen size={24} />,
    'ICT': <Globe size={24} />,
    'General Knowledge': <Globe size={24} />,
    'Bangla': <BookOpen size={24} />,
    'Bangla Language': <BookOpen size={24} />,
    'English Literature': <BookOpen size={24} />,
    'Mental Ability': <BrainCircuit size={24} />,
    'International Affairs': <Globe size={24} />,
    'Bangladesh Affairs': <Briefcase size={24} />,
    'Reading': <BookOpen size={24} />,
    'Writing': <Briefcase size={24} />,
    'Listening': <Briefcase size={24} />,
    'Speaking': <Briefcase size={24} />,
    'Vocabulary': <BookOpen size={24} />,
    'Grammar': <BookOpen size={24} />,
    'IQ Test': <BrainCircuit size={24} />,
    'PPDT': <Briefcase size={24} />,
    'Psychology': <BrainCircuit size={24} />,
    'GTO Tasks': <Shield size={24} />,
    'Interview Prep': <Briefcase size={24} />,
};

const COLOR_MAP: Record<string, string> = {
    'Physics': 'from-blue-500 to-cyan-500',
    'Chemistry': 'from-emerald-500 to-green-500',
    'Math': 'from-red-500 to-pink-500',
    'Biology': 'from-purple-500 to-violet-500',
    'English': 'from-orange-500 to-amber-500',
    'ICT': 'from-cyan-600 to-blue-700',
    'General Knowledge': 'from-teal-500 to-emerald-500',
    'Bangla': 'from-rose-500 to-pink-600',
    'IQ Test': 'from-purple-500 to-indigo-500',
    'PPDT': 'from-blue-500 to-indigo-600',
    'Default': 'from-slate-500 to-slate-600'
};

const DEFAULT_SUBJECTS: Record<string, string[]> = {
    'job-prep': ['Bangla Language', 'English Literature', 'General Knowledge', 'Math', 'Mental Ability', 'International Affairs', 'Bangladesh Affairs'],
    'Job': ['Bangla Language', 'English Literature', 'General Knowledge', 'Math', 'Mental Ability', 'International Affairs', 'Bangladesh Affairs'],
    'bcs': ['Bangladesh Affairs', 'International Affairs', 'English Language', 'Bangla Literature', 'Mathematical Reasoning', 'Mental Ability', 'General Science', 'ICT'],
    'BCS': ['Bangladesh Affairs', 'International Affairs', 'English Language', 'Bangla Literature', 'Mathematical Reasoning', 'Mental Ability', 'General Science', 'ICT'],
    'hsc': ['Physics', 'Chemistry', 'Math', 'Biology', 'ICT', 'English', 'Bangla'],
    'HSC': ['Physics', 'Chemistry', 'Math', 'Biology', 'ICT', 'English', 'Bangla'],
    'admission': ['Physics', 'Chemistry', 'Math', 'Biology', 'General Knowledge', 'English', 'Bangla'],
    'Admission': ['Physics', 'Chemistry', 'Math', 'Biology', 'General Knowledge', 'English', 'Bangla'],
};

const RECOMMENDED_JOBS = [
    { id: 101, title: "Junior Frontend Dev", company: "Pathao", location: "Gulshan", type: "Full-time" },
    { id: 102, title: "Product Designer", company: "bKash", location: "Remote", type: "Contract" },
    { id: 103, title: "Content Executive", company: "10 Minute School", location: "Banani", type: "Part-time" },
];

const COURSES_DATA = [
    { id: 1, title: "Crash Course: Physics 1st Paper", instructor: "Dr. Zafar", price: "৳450", rating: 4.8 },
    { id: 2, title: "Organic Chemistry Masterclass", instructor: "Sakib Bin Rashid", price: "৳600", rating: 4.9 },
    { id: 3, title: "English Grammar A-Z", instructor: "Munzereen Shahid", price: "৳350", rating: 4.7 },
];

const SubjectDetailView = ({ subject, onBack, plan, category }: { subject: any, onBack: () => void, plan: string, category: string }) => {
    const navigate = useNavigate();
    const isFree = plan === 'free';
    
    // Mock Materials Data
    const materials = [
        { title: "Core Concepts PDF", type: "PDF", size: "2.4 MB", icon: FileText },
        { title: "Lecture: Key Strategies", type: "Video", size: "15 mins", icon: Video },
        { title: "Quick Cheat Sheet", type: "PDF", size: "1.1 MB", icon: FileText },
        { title: "Expert Tips & Tricks", type: "Video", size: "10 mins", icon: PlayCircle },
    ];

    const handleStartQuiz = () => {
        navigate('/quiz', { 
            state: { 
                category: category, 
                subject: subject.name,
                autoStart: true 
            } 
        });
    };

    return (
        <div className="animate-in fade-in slide-in-from-right duration-500">
            {/* Nav Header */}
            <div className="flex items-center gap-4 mb-8">
                <button 
                    onClick={onBack}
                    className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                >
                    <ChevronLeft size={24} />
                </button>
                <div>
                    <div className="flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${subject.color} flex items-center justify-center text-white`}>
                            {subject.icon}
                        </div>
                        <h2 className="text-2xl font-bold text-white">{subject.name}</h2>
                    </div>
                    <p className="text-slate-400 text-sm">Subject Dashboard</p>
                </div>
            </div>

            <div className="space-y-8">
                
                {/* 1. Mock Test CTA (Visible to ALL) */}
                <section>
                    <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                        <Zap className="text-yellow-400" size={20} /> Ready to Practice?
                    </h3>
                    <div className="bg-gradient-to-r from-slate-800 to-slate-900 border border-slate-700 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded-full bg-yellow-500/20 text-yellow-400 flex items-center justify-center border border-yellow-500/30 shadow-[0_0_20px_rgba(234,179,8,0.1)]">
                                <Trophy size={32} />
                            </div>
                            <div>
                                <h4 className="text-lg font-bold text-white">Take a Mock Test</h4>
                                <p className="text-slate-400 text-sm">Test your knowledge on {subject.name}. {isFree ? '10' : '30'} Questions.</p>
                            </div>
                        </div>
                        <button 
                            onClick={handleStartQuiz} 
                            className="px-8 py-3 bg-yellow-500 hover:bg-yellow-400 text-slate-900 font-bold rounded-xl transition-transform hover:scale-105 shadow-lg shadow-yellow-900/20 flex items-center gap-2"
                        >
                            Start Quiz <ArrowRight size={18} />
                        </button>
                    </div>
                </section>

                {/* 2. Analytics (Visible to ALL, AI hidden for Free) */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <section className={`bg-slate-800 rounded-2xl p-6 border border-slate-700 ${isFree ? 'lg:col-span-2' : ''}`}>
                        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                            <BarChart3 className="text-blue-400" size={20} /> Your Performance
                        </h3>
                        <div className="flex items-end justify-between h-32 gap-3 mb-2">
                            {[30, 45, 60, 50, 75, 65, 80].map((h, i) => (
                                <div key={i} className="w-full flex flex-col items-center gap-2">
                                    <div className="relative w-full bg-slate-900 rounded-t-md h-full flex items-end overflow-hidden">
                                        <div style={{ height: `${h}%` }} className={`w-full ${i === 6 ? 'bg-blue-500' : 'bg-slate-700'} rounded-t-md`} />
                                    </div>
                                </div>
                            ))}
                        </div>
                        <p className="text-center text-sm text-slate-400 mt-4">
                            Recent Accuracy: <span className="text-green-400 font-bold">78%</span>
                        </p>
                    </section>

                    {!isFree && (
                        <section className="bg-gradient-to-br from-purple-900/20 to-slate-800 rounded-2xl p-6 border border-purple-500/30 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 blur-3xl rounded-full" />
                            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2 relative z-10">
                                <BrainCircuit className="text-purple-400" size={20} /> AI Analysis
                            </h3>
                            <div className="relative z-10">
                                <p className="text-slate-300 text-sm leading-relaxed mb-4">
                                    "You are showing strong improvement in {subject.name}. Your response time is faster than average."
                                </p>
                                <div className="bg-slate-900/50 rounded-xl p-3 border border-purple-500/20">
                                    <span className="text-xs font-bold text-purple-400 uppercase tracking-wider mb-1 block">Focus Area</span>
                                    <p className="text-slate-400 text-sm">Review advanced concepts in Chapter 3.</p>
                                </div>
                            </div>
                        </section>
                    )}
                </div>

                {/* 3. Study Materials (Hidden for Free) */}
                {isFree ? (
                    <section className="bg-slate-900/50 border border-slate-800 border-dashed rounded-2xl p-8 text-center relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-r from-slate-900 to-slate-800 opacity-80" />
                        <div className="relative z-10">
                            <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-600">
                                <Lock size={32} />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2">Study Materials Locked</h3>
                            <p className="text-slate-400 mb-6 max-w-md mx-auto">
                                Upgrade to Premium to access lecture notes, video classes, expert mentor chat, and job opportunities.
                            </p>
                            <Link to="/pricing" className="px-6 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold rounded-xl shadow-lg transition-all inline-flex items-center gap-2">
                                <Crown size={16} /> Unlock Everything
                            </Link>
                        </div>
                    </section>
                ) : (
                    <>
                        <section>
                            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                                <BookOpen className="text-cyan-400" size={20} /> Study Materials
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {materials.map((item, i) => (
                                    <div key={i} className="bg-slate-800 border border-slate-700 p-4 rounded-xl flex items-center justify-between group hover:border-cyan-500/30 transition-colors cursor-pointer">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-lg bg-slate-900 flex items-center justify-center text-slate-400 group-hover:text-cyan-400 transition-colors">
                                                <item.icon size={20} />
                                            </div>
                                            <div>
                                                <div className="text-slate-200 font-medium text-sm">{item.title}</div>
                                                <div className="text-slate-500 text-xs">{item.type} • {item.size}</div>
                                            </div>
                                        </div>
                                        <button className="p-2 hover:bg-slate-700 rounded-full text-slate-400 hover:text-cyan-400 transition-colors">
                                            <Download size={18} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* Mentors & Jobs */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <section>
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                        <UserCheck className="text-pink-400" size={20} /> Mentors
                                    </h3>
                                    <Link to="/mentors" className="text-xs text-cyan-400">All</Link>
                                </div>
                                <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 flex items-center gap-4">
                                    <img src="https://picsum.photos/id/64/100" className="w-12 h-12 rounded-full border-2 border-slate-600" alt="Mentor" />
                                    <div>
                                        <h4 className="font-bold text-white text-sm">Dr. Sarah Khan</h4>
                                        <div className="flex items-center text-yellow-400 text-xs gap-1">
                                            <Star size={10} fill="currentColor" /> 4.9 • {subject.name} Expert
                                        </div>
                                    </div>
                                    <button className="ml-auto px-3 py-1.5 bg-slate-700 text-white text-xs font-bold rounded-lg hover:bg-cyan-600 transition-colors">Connect</button>
                                </div>
                            </section>

                            <section>
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                        <Briefcase className="text-orange-400" size={20} /> Jobs
                                    </h3>
                                    <Link to="/jobs" className="text-xs text-cyan-400">All</Link>
                                </div>
                                <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 flex items-center justify-between">
                                    <div>
                                        <h4 className="font-bold text-white text-sm">Junior Role</h4>
                                        <p className="text-slate-500 text-xs">Based on {subject.name}</p>
                                    </div>
                                    <span className="text-orange-400 text-xs font-bold px-2 py-1 bg-orange-500/10 rounded">Apply</span>
                                </div>
                            </section>
                        </div>
                    </>
                )}

            </div>
        </div>
    );
};

export const Dashboard = ({ isDemoView = false }: { isDemoView?: boolean }) => {
  const [loading, setLoading] = useState(false);
  const [aiInsight, setAiInsight] = useState("Review: Quantum Mechanics 101");
  const [showGoalAnimation, setShowGoalAnimation] = useState(false);
  const [streakAnimate, setStreakAnimate] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<any>(null); 
  const [viewState, setViewState] = useState<'home' | 'subject-menu' | 'prep-content'>('home');
  const [showProfileModal, setShowProfileModal] = useState(false);
  
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const isProfileView = location.pathname === '/profile';
  const isDemo = isDemoView || location.pathname === '/demo' || location.pathname.includes('/demo');

  // Study Plan Modal State
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [studyPlan, setStudyPlan] = useState<string | null>(null);
  const [generatingPlan, setGeneratingPlan] = useState(false);
  
  const isFirstRender = useRef(true);

  // User State - Lazy Initialization
  const [user, setUser] = useState(() => {
      if (isDemo) {
          return {
              name: "Gazi Salahuddin (Topper)",
              streak: 45,
              points: 23400,
              dailyGoalCurrent: 3,
              dailyGoalTotal: 5,
              rank: 12,
              studentClass: "BCS",
              role: 'student',
              plan: 'premium',
              selectedSubjects: ['Bangladesh Affairs', 'International Affairs', 'English Language', 'Bangla Literature', 'Mathematical Reasoning', 'Mental Ability', 'General Science', 'ICT']
          };
      }
      const storedUser = localStorage.getItem('takeuup_user');
      if (storedUser) {
          const parsed = JSON.parse(storedUser);
          return {
              name: parsed.name || "Student",
              streak: 12,
              points: 12500,
              dailyGoalCurrent: 3,
              dailyGoalTotal: 5,
              rank: 124,
              studentClass: parsed.studentClass, // Might be null
              role: parsed.role || 'student',
              plan: parsed.plan || 'free',
              selectedSubjects: parsed.selectedSubjects || []
          };
      }
      return {
          name: "Student",
          streak: 0,
          points: 0,
          dailyGoalCurrent: 0,
          dailyGoalTotal: 5,
          rank: 0,
          studentClass: null,
          role: 'student',
          plan: 'free',
          selectedSubjects: []
      };
  });

  // Determine Dashboard Type (Only if NOT profile view and NOT demo mode)
  const isJobDashboard = !isDemo && !isProfileView && user.studentClass && ['Job', 'Bank', 'NTRCA', 'Career', 'job-prep'].includes(user.studentClass);
  const isSimplifiedDashboard = !isDemo && !isProfileView && user.studentClass && ['HSC', 'Admission', 'BCS', 'hsc', 'admission', 'bcs'].includes(user.studentClass);

  // Applications State (for Job/BCS Dashboard)
  const [applications, setApplications] = useState<any[]>([]);

  useEffect(() => {
      if (isDemo) return;
      // Refresh user data from localStorage
      const storedUser = localStorage.getItem('takeuup_user');
      if (storedUser) {
          const parsed = JSON.parse(storedUser);
          // Check for significant updates
          if (parsed.studentClass !== user.studentClass || parsed.role !== user.role || parsed.plan !== user.plan) {
              setUser(prev => ({ 
                  ...prev, 
                  studentClass: parsed.studentClass,
                  role: parsed.role,
                  plan: parsed.plan,
                  selectedSubjects: parsed.selectedSubjects || prev.selectedSubjects
              }));
          }
      }

      // Load Applications
      const storedApps = localStorage.getItem('takeuup_applications');
      if (storedApps) {
          try {
              setApplications(JSON.parse(storedApps));
          } catch(e) { console.error(e); }
      }
  }, []);

  // Trigger streak animation
  useEffect(() => {
    if (isFirstRender.current) {
        isFirstRender.current = false;
        return;
    }
    setStreakAnimate(true);
    const timer = setTimeout(() => setStreakAnimate(false), 2000);
    return () => clearTimeout(timer);
  }, [user.streak]);

  // Reset view state when user changes
  useEffect(() => {
      setSelectedSubject(null);
      setViewState('home');
  }, [user.studentClass]);

  // --- REDIRECTIONS ---
  if (!isDemo && user.role === 'admin') {
      return <Navigate to="/admin" replace />;
  }
  
  if (!isDemo && user.role === 'employer') {
      return <Navigate to="/employer-dashboard" replace />;
  }

  // --- EMPTY STATE (NO GOAL SELECTED) ---
  if (!user.studentClass && !isProfileView) {
      return (
          <div className="min-h-[80vh] flex flex-col items-center justify-center p-4 text-center animate-in fade-in zoom-in-95 duration-500">
              <div className="bg-slate-800/50 p-12 rounded-[2.5rem] border border-slate-700/50 max-w-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
                  <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl -ml-16 -mb-16 pointer-events-none" />
                  
                  <div className="w-20 h-20 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl border border-slate-700">
                      <LayoutGrid size={40} className="text-cyan-400" />
                  </div>
                  
                  <h1 className="text-3xl font-bold text-white mb-4">Welcome!</h1>
                  <p className="text-slate-400 text-lg mb-8 max-w-md mx-auto">
                      You haven't selected a learning goal yet. Choose a category to customize your dashboard and start learning.
                  </p>
                  
                  <Link 
                      to="/"
                      className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold rounded-xl shadow-lg transition-all transform hover:-translate-y-1"
                  >
                      Continue Browsing <ChevronRight size={20} />
                  </Link>
              </div>
          </div>
      );
  }

  const simulateProgress = () => {
    if (user.dailyGoalCurrent < user.dailyGoalTotal) {
        setUser(prev => {
            const nextGoal = prev.dailyGoalCurrent + 1;
            const nextStreak = nextGoal === prev.dailyGoalTotal ? prev.streak + 1 : prev.streak;
            return { 
                ...prev, 
                dailyGoalCurrent: nextGoal,
                streak: nextStreak
            };
        });
        setShowGoalAnimation(true);
        setTimeout(() => setShowGoalAnimation(false), 2000);
    }
  };

  const handleViewPlan = async () => {
      setGeneratingPlan(true);
      setShowPlanModal(true);
      setStudyPlan(null);

      // Context for Task Generator
      const subject = user.selectedSubjects[0] || 'General Knowledge';
      const examType = user.studentClass || 'General';
      const lastScore = 65; // Mock score for demo
      const time = 45; // Mock available time for demo

      const plan = await generateTodayStudyTask(examType, subject, lastScore, time);
      
      setStudyPlan(plan);
      setGeneratingPlan(false);
  };

  const progressPercentage = Math.round((user.dailyGoalCurrent / user.dailyGoalTotal) * 100);

  // Fallback Logic for Subjects
  const activeSubjects = user.selectedSubjects && user.selectedSubjects.length > 0 
      ? user.selectedSubjects 
      : (user.studentClass ? (DEFAULT_SUBJECTS[user.studentClass] || []) : []);

  const categories = activeSubjects.map((subject: string, index: number) => {
      const quizCount = 5 + (subject.length % 10) * 2;
      return {
          id: `cat-${index}`,
          name: subject,
          icon: ICON_MAP[subject] || <BookOpen size={24} />,
          color: COLOR_MAP[subject] || COLOR_MAP[subject.split(' ')[0]] || 'from-indigo-500 to-purple-500',
          count: `${quizCount} Quizzes`
      };
  });

  const PlanBadge = () => {
      if (user.plan === 'free') {
          return null; // Don't show badge if free, we show banner instead
      }
      return (
          <span className={`text-xs px-2 py-1 rounded border font-bold flex items-center gap-1 ${
              user.plan === 'yearly' ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white border-yellow-400' :
              'bg-blue-500/20 text-blue-300 border-blue-500/30'
          }`}>
              <Crown size={12} fill="currentColor" /> {user.plan === 'yearly' ? 'Yearly Pro' : 'Monthly Pro'}
          </span>
      );
  };


  // --- SIMPLIFIED DASHBOARD (HSC, Admission, BCS) ---
  if (isSimplifiedDashboard) {
      return (
          <div className="max-w-7xl mx-auto px-4 py-8 min-h-[80vh] flex flex-col animate-in fade-in">
              <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-4">
                      {viewState !== 'home' && (
                          <button 
                              onClick={() => {
                                  if (viewState === 'prep-content') setViewState('subject-menu');
                                  else setViewState('home');
                              }}
                              className="p-2 bg-slate-800 rounded-full hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
                          >
                              <ChevronLeft size={24} />
                          </button>
                      )}
                      <div>
                          <h1 className="text-3xl font-bold text-white mb-1">
                              {viewState === 'home' ? `Welcome, ${user.name}` : selectedSubject?.name}
                          </h1>
                          <p className="text-slate-400 text-sm">
                              {user.studentClass} Preparation • {user.plan === 'free' ? 'Free Plan' : 'Premium'}
                          </p>
                      </div>
                  </div>
                  <PlanBadge />
              </div>

              {/* View 1: Subject List (Home) */}
              {viewState === 'home' && (
                  <div className="space-y-8">
                      {/* Enrolled Subjects */}
                      <section>
                          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                              <Layers className="text-indigo-400" /> Enrolled Subjects
                          </h3>
                          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                              {categories.map((cat: any) => (
                                  <div 
                                      key={cat.id} 
                                      onClick={() => { setSelectedSubject(cat); setViewState('subject-menu'); }}
                                      className="bg-slate-800 border border-slate-700 p-4 rounded-xl hover:bg-slate-750 hover:border-slate-600 hover:-translate-y-1 transition-all cursor-pointer group"
                                  >
                                      <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${cat.color} flex items-center justify-center text-white mb-3 shadow-md`}>
                                          {cat.icon}
                                      </div>
                                      <h4 className="font-bold text-white">{cat.name}</h4>
                                      <p className="text-xs text-slate-500">{cat.count}</p>
                                  </div>
                              ))}
                          </div>
                      </section>

                      {/* Full Model Test Option for Admission/BCS */}
                      {(user.studentClass === 'Admission' || user.studentClass === 'BCS') && (
                          <section>
                              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                                  <Target className="text-red-400" /> Global Model Tests
                              </h3>
                              <div className="bg-gradient-to-r from-slate-800 to-slate-900 border border-slate-700 p-6 rounded-2xl flex items-center justify-between">
                                  <div>
                                      <h4 className="text-lg font-bold text-white">Full Syllabus Model Test</h4>
                                      <p className="text-slate-400 text-sm">Simulate the real exam experience with mixed subjects.</p>
                                  </div>
                                  <button 
                                      onClick={() => navigate('/quiz', { state: { category: user.studentClass, autoStart: true } })}
                                      className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl shadow-lg transition-colors flex items-center gap-2"
                                  >
                                      Start Exam <ChevronRight size={18} />
                                  </button>
                              </div>
                          </section>
                      )}
                  </div>
              )}

              {/* View 2: Subject Menu (Preparation vs Mock) */}
              {viewState === 'subject-menu' && selectedSubject && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-auto max-w-4xl mx-auto w-full">
                      <button 
                          onClick={() => navigate(`/reading-room/${selectedSubject.name}`)}
                          className="group relative bg-gradient-to-br from-indigo-900 to-slate-900 p-8 rounded-3xl border border-slate-700 hover:border-indigo-500 transition-all duration-300 hover:shadow-2xl hover:shadow-indigo-900/30 text-left overflow-hidden h-64 flex flex-col justify-end"
                      >
                          <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl -mr-10 -mt-10 group-hover:bg-indigo-500/20 transition-all" />
                          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mb-6 text-white shadow-lg group-hover:scale-110 transition-transform">
                              <BookOpen size={32} />
                          </div>
                          <h2 className="text-2xl font-bold text-white mb-2">Preparation</h2>
                          <p className="text-slate-400 text-sm">Study materials, question bank, and courses for {selectedSubject.name}.</p>
                      </button>

                      <button 
                          onClick={() => navigate('/quiz', { state: { category: user.studentClass, subject: selectedSubject.name, autoStart: true } })}
                          className="group relative bg-gradient-to-br from-cyan-900 to-slate-900 p-8 rounded-3xl border border-slate-700 hover:border-cyan-500 transition-all duration-300 hover:shadow-2xl hover:shadow-cyan-900/30 text-left overflow-hidden h-64 flex flex-col justify-end"
                      >
                          <div className="absolute top-0 right-0 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl -mr-10 -mt-10 group-hover:bg-cyan-500/20 transition-all" />
                          <div className="w-16 h-16 bg-cyan-600 rounded-2xl flex items-center justify-center mb-6 text-white shadow-lg group-hover:scale-110 transition-transform">
                              <PenTool size={32} />
                          </div>
                          <h2 className="text-2xl font-bold text-white mb-2">Mock Test</h2>
                          <p className="text-slate-400 text-sm">Take a test specifically on {selectedSubject.name}.</p>
                      </button>
                  </div>
              )}

              {/* View 3: Preparation Content */}
              {viewState === 'prep-content' && selectedSubject && (
                  <div className="space-y-12 animate-in fade-in slide-in-from-right-8">
                      {/* Resources */}
                      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                              <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                                  <Database className="text-cyan-400" /> Question Bank
                              </h3>
                              <Link 
                                  to="/question-bank" 
                                  state={{ category: user.studentClass }} 
                                  className="block bg-slate-800 border border-slate-700 p-6 rounded-2xl hover:border-cyan-500/50 transition-colors group"
                              >
                                  <div className="flex items-center justify-between mb-2">
                                      <span className="font-bold text-white text-lg">Browse {selectedSubject.name} Archive</span>
                                      <ArrowRight className="text-cyan-400 group-hover:translate-x-1 transition-transform" />
                                  </div>
                                  <p className="text-slate-400 text-sm">Access thousands of past year questions.</p>
                              </Link>
                          </div>
                          <div>
                              <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                                  <FileText className="text-emerald-400" /> Study Materials
                              </h3>
                              <div className="bg-slate-800 border border-slate-700 p-6 rounded-2xl">
                                  <ul className="space-y-3">
                                      {[`${selectedSubject.name} Formula Sheet`, 'Chapter Summary', 'Important Definitions'].map((item, i) => (
                                          <li key={i} className="flex items-center gap-3 text-sm text-slate-300 hover:text-white cursor-pointer transition-colors">
                                              <Download size={16} className="text-emerald-500" /> {item}
                                          </li>
                                      ))}
                                  </ul>
                              </div>
                          </div>
                      </section>

                      {/* Courses */}
                      <section>
                          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                              <Video className="text-orange-400" /> Premium Courses
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                              {COURSES_DATA.map(course => (
                                  <div key={course.id} className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden hover:shadow-lg transition-all group">
                                      <div className="h-32 bg-slate-700 flex items-center justify-center relative">
                                          <PlayCircle size={40} className="text-white/50 group-hover:text-white transition-colors" />
                                          <div className="absolute inset-0 bg-black/20" />
                                      </div>
                                      <div className="p-4">
                                          <h4 className="font-bold text-white mb-1 line-clamp-1">{course.title}</h4>
                                          <p className="text-xs text-slate-400 mb-3">By {course.instructor}</p>
                                          <div className="flex items-center justify-between">
                                              <span className="text-cyan-400 font-bold">{course.price}</span>
                                              <span className="text-xs flex items-center gap-1 text-yellow-500"><Star size={10} fill="currentColor"/> {course.rating}</span>
                                          </div>
                                      </div>
                                  </div>
                              ))}
                          </div>
                      </section>
                  </div>
              )}
          </div>
      );
  }

  // --- JOB / CAREER PREP DASHBOARD RENDERER ---
  if (isJobDashboard) {
      // If a subject is selected, show detail view
      if (selectedSubject) {
          return (
              <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col min-h-[70vh] animate-in fade-in duration-300">
                  <div className="flex items-center gap-4 mb-8">
                      <button 
                          onClick={() => setSelectedSubject(null)}
                          className="p-2 bg-slate-800 rounded-full hover:bg-slate-750 text-slate-400 hover:text-white transition-colors"
                      >
                          <ChevronLeft size={24} />
                      </button>
                      <div>
                          <h1 className="text-3xl font-extrabold text-white mb-1">{selectedSubject.name}</h1>
                          <p className="text-slate-400 text-sm">Preparation &amp; Exam Practice Hub</p>
                      </div>
                  </div>
                  
                  {/* Subject Prep vs Mock Choice Menu */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-auto max-w-4xl mx-auto w-full pt-4">
                      <button 
                          onClick={() => navigate(`/reading-room/${selectedSubject.name}`)}
                          className="group relative bg-[#0f172a] p-8 md:p-10 rounded-[2.5rem] border border-slate-800 hover:border-slate-750 hover:bg-slate-900 transition-all duration-300 hover:shadow-2xl hover:shadow-indigo-500/10 text-left overflow-hidden h-72 flex flex-col justify-end"
                      >
                          <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl -mr-10 -mt-10 group-hover:bg-indigo-500/20 transition-all pointer-events-none" />
                          <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl flex items-center justify-center mb-6 text-white shadow-xl shadow-indigo-500/10 group-hover:scale-110 transition-transform">
                              <BookOpen size={30} />
                          </div>
                          <h2 className="text-2xl font-black text-white mb-2 tracking-tight">Preparation Room</h2>
                          <p className="text-slate-400 text-sm leading-relaxed">Study materials, daily curriculum guides, and goal-based tracks in your personal learning space.</p>
                      </button>

                      <button 
                          onClick={() => navigate('/quiz', { state: { category: user.studentClass, subject: selectedSubject.name, autoStart: true } })}
                          className="group relative bg-[#0f172a] p-8 md:p-10 rounded-[2.5rem] border border-slate-800 hover:border-slate-750 hover:bg-slate-900 transition-all duration-300 hover:shadow-2xl hover:shadow-cyan-500/10 text-left overflow-hidden h-72 flex flex-col justify-end"
                      >
                          <div className="absolute top-0 right-0 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl -mr-10 -mt-10 group-hover:bg-cyan-500/20 transition-all pointer-events-none" />
                          <div className="w-16 h-16 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-3xl flex items-center justify-center mb-6 text-white shadow-xl shadow-cyan-500/10 group-hover:scale-110 transition-transform">
                              <PenTool size={30} />
                          </div>
                          <h2 className="text-2xl font-black text-white mb-2 tracking-tight">Mock Test Practice</h2>
                          <p className="text-slate-400 text-sm leading-relaxed">Verify your speed and score performance on custom mock assessments for {selectedSubject.name}.</p>
                      </button>
                  </div>
              </div>
          );
      }

      return (
          <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 animate-in fade-in">
              
              {user.plan === 'free' && (
                  <div className="bg-slate-800 border-b border-slate-700 p-3 rounded-xl text-center text-sm text-slate-400 mb-6">
                      You are on the <span className="font-bold text-white">Free Plan</span>. <Link to="/pricing" className="text-cyan-400 hover:underline font-bold">Upgrade to Pro</Link> to unlock advanced analytics and more model tests.
                  </div>
              )}

              {/* 1. Header with Stats & Rank */}
              <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4">
                <div>
                  <div className="flex items-center gap-3">
                      <h1 className="text-3xl font-bold text-white mb-1">
                        Career Dashboard
                      </h1>
                      <div className="flex items-center gap-2">
                        <span className="bg-violet-500/20 text-violet-300 text-xs px-2 py-1 rounded border border-violet-500/30 font-mono">
                            {user.studentClass}
                        </span>
                        <PlanBadge />
                      </div>
                  </div>
                  <p className="text-slate-400">Track your preparation, applications, and find new opportunities.</p>
                </div>
                <div className="flex items-center gap-3 bg-slate-800/50 p-2 rounded-xl border border-slate-700">
                     <div className="px-4 py-2 bg-slate-900 rounded-lg flex items-center gap-2">
                        <Trophy className="text-yellow-400" size={20} />
                        <span className="font-bold text-white">Rank #{user.rank}</span>
                     </div>
                     <div className="px-4 py-2 bg-slate-900 rounded-lg flex items-center gap-2">
                        <Flame className="text-orange-500" size={20} />
                        <span className="font-bold text-white">{user.streak} Days</span>
                     </div>
                </div>
              </div>

              {/* 2. Enhanced Job Readiness Card (Redesigned) */}
              {user.plan !== 'free' && (
                  <div className="relative overflow-hidden rounded-3xl p-1 bg-gradient-to-r from-violet-500/30 via-purple-500/30 to-blue-500/30">
                      <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-xl" />
                      <div className="relative z-10 p-6 md:p-8 flex flex-col md:flex-row items-center gap-8">
                          
                          {/* Score Circle */}
                          <div className="relative flex-shrink-0">
                              <div className="w-32 h-32 rounded-full border-8 border-slate-800 bg-slate-900 flex items-center justify-center relative shadow-[0_0_30px_rgba(139,92,246,0.3)]">
                                  <svg className="absolute inset-0 w-full h-full -rotate-90">
                                      <circle cx="64" cy="64" r="56" className="text-slate-800" strokeWidth="8" fill="none" stroke="currentColor" />
                                      <circle cx="64" cy="64" r="56" className="text-violet-500" strokeWidth="8" fill="none" stroke="currentColor" strokeDasharray="351" strokeDashoffset="105" strokeLinecap="round" />
                                  </svg>
                                  <div className="text-center">
                                      <span className="text-3xl font-black text-white block">70%</span>
                                      <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Ready</span>
                                  </div>
                              </div>
                          </div>

                          {/* Content */}
                          <div className="flex-1 text-center md:text-left">
                              <div className="flex items-center justify-center md:justify-start gap-3 mb-3">
                                  <div className="p-2 bg-violet-500/20 rounded-lg text-violet-400">
                                      <BrainCircuit size={20} />
                                  </div>
                                  <h3 className="text-xl font-bold text-white">AI Career Coach</h3>
                              </div>
                              
                              <div className="space-y-2 mb-4">
                                  <p className="text-slate-300 text-sm leading-relaxed">
                                      Your profile is looking good! Your <span className="text-green-400 font-bold">General Knowledge</span> is top-tier.
                                  </p>
                                  <p className="text-slate-400 text-sm">
                                      <span className="text-orange-400 font-bold">Focus Area:</span> Analytical Ability scores are slightly below average for Bank Exams.
                                  </p>
                              </div>

                              <div className="flex flex-wrap justify-center md:justify-start gap-2">
                                  <span className="px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs text-slate-400">CV Strength: Good</span>
                                  <span className="px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs text-slate-400">Mock Avg: 65%</span>
                              </div>
                          </div>

                          {/* Actions */}
                          <div className="flex flex-col sm:flex-row md:flex-col gap-3 w-full md:w-auto min-w-[160px]">
                              <Link 
                                  to="/quiz" 
                                  state={{ category: user.studentClass }}
                                  className="flex items-center justify-center gap-2 px-6 py-3 bg-white text-slate-900 font-bold rounded-xl hover:bg-slate-200 transition-colors shadow-lg shadow-white/10"
                              >
                                  <Zap size={18} className="text-yellow-600" /> Daily Quiz
                              </Link>
                              <Link to="/jobs/create-cv" className="flex items-center justify-center gap-2 px-6 py-3 bg-slate-800 text-white font-bold rounded-xl border border-slate-700 hover:bg-slate-700 transition-colors">
                                  <FileText size={18} className="text-blue-400" /> Improve CV
                              </Link>
                          </div>
                      </div>
                      
                      {/* Decorative Background Elements */}
                      <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/10 rounded-full blur-3xl pointer-events-none -mr-16 -mt-16" />
                      <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none -ml-16 -mb-16" />
                  </div>
              )}

              {/* 3. Action Grid (Quiz, Question Bank, CV, Mentor, Analytics) */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                  {[
                      { label: 'Job Quiz', icon: Zap, color: 'text-yellow-400', bg: 'bg-yellow-500/10', link: '/quiz' },
                      { label: 'Question Bank', icon: Database, color: 'text-cyan-400', bg: 'bg-cyan-500/10', link: '/question-bank' },
                      { label: 'CV Builder', icon: FileText, color: 'text-pink-400', bg: 'bg-pink-500/10', link: '/jobs/create-cv' },
                      { label: 'Find Mentor', icon: Users, color: 'text-green-400', bg: 'bg-green-500/10', link: '/mentors', restricted: true },
                      { label: 'Analytics', icon: TrendingUp, color: 'text-blue-400', bg: 'bg-blue-500/10', link: '/leaderboard' },
                      { label: 'Job Portal', icon: Search, color: 'text-violet-400', bg: 'bg-violet-500/10', link: '/jobs/search' },
                  ].map((item, i) => (
                      <Link 
                          to={user.plan === 'free' && item.restricted ? '/pricing' : item.link} 
                          state={item.label === 'Job Quiz' && user.studentClass ? { category: user.studentClass } : undefined}
                          key={i} 
                          className="bg-slate-800 border border-slate-700 p-4 rounded-2xl flex flex-col items-center justify-center text-center gap-3 hover:bg-slate-750 hover:border-slate-600 transition-all group relative"
                      >
                          {user.plan === 'free' && item.restricted && <div className="absolute top-2 right-2"><Lock size={12} className="text-slate-500" /></div>}
                          <div className={`p-3 rounded-xl ${item.bg} ${item.color} group-hover:scale-110 transition-transform`}>
                              <item.icon size={24} />
                          </div>
                          <span className="font-bold text-white text-sm">{item.label}</span>
                      </Link>
                  ))}
              </div>

              {/* 4. Your Subjects (Job Modules) */}
              <div className="mt-8">
                  <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                      <BookOpen className="text-cyan-500" size={24} /> {t('dash_your_subjects')} ({user.studentClass})
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      {categories.length > 0 ? categories.map((cat: any) => (
                          <div 
                              onClick={() => setSelectedSubject(cat)}
                              key={cat.id} 
                              className="bg-slate-800 border border-slate-700 p-5 rounded-2xl hover:bg-slate-750 hover:border-slate-600 hover:-translate-y-1 transition-all duration-300 group cursor-pointer relative overflow-hidden"
                          >
                              <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${cat.color} opacity-10 blur-2xl rounded-full -mr-10 -mt-10 group-hover:opacity-20 transition-opacity`} />
                              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${cat.color} flex items-center justify-center text-white mb-4 shadow-lg`}>
                                  {cat.icon}
                              </div>
                              <h3 className="font-bold text-white text-lg leading-tight mb-1">{cat.name}</h3>
                              <p className="text-slate-500 text-sm">{cat.count}</p>
                          </div>
                      )) : (
                          <div className="col-span-full p-8 text-center bg-slate-800/50 rounded-2xl border border-slate-700 border-dashed">
                              <p className="text-slate-400">No subjects selected.</p>
                              <Link to="/pricing" className="text-cyan-400 text-sm font-bold mt-2 inline-block">Edit Selection</Link>
                          </div>
                      )}
                  </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* 5. Prep Materials */}
                  <div className="lg:col-span-1 space-y-4">
                      <div className="flex items-center justify-between">
                          <h2 className="text-xl font-bold text-white flex items-center gap-2"><BookOpen className="text-cyan-400" /> Prep Materials</h2>
                          <button className="text-xs text-slate-400 hover:text-white">View All</button>
                      </div>
                      <div className="space-y-3">
                          {user.plan === 'free' ? (
                              <div className="p-6 bg-slate-800 rounded-xl border border-slate-700 border-dashed text-center">
                                  <Lock size={24} className="mx-auto mb-2 text-slate-500" />
                                  <p className="text-sm text-slate-400 mb-2">Study materials are locked.</p>
                                  <Link to="/pricing" className="text-cyan-400 text-xs font-bold hover:underline">Upgrade to Unlock</Link>
                              </div>
                          ) : (
                              [
                                  { title: "Bank Job Math Shortcuts", type: "PDF", size: "2.4 MB" },
                                  { title: "Recent General Knowledge 2024", type: "Article", size: "5 min read" },
                                  { title: "BCS English Grammar Rules", type: "Video", size: "15 mins" },
                                  { title: "Analytical Puzzle Solvers", type: "PDF", size: "1.1 MB" },
                              ].map((mat, i) => (
                                  <div key={i} className="flex items-center justify-between p-3 bg-slate-800 rounded-xl border border-slate-700 hover:border-cyan-500/30 cursor-pointer transition-colors">
                                      <div className="flex items-center gap-3">
                                          <div className="w-8 h-8 bg-slate-700 rounded-lg flex items-center justify-center text-slate-400">
                                              {mat.type === 'PDF' ? <FileText size={16} /> : mat.type === 'Video' ? <Video size={16} /> : <BookOpen size={16} />}
                                          </div>
                                          <div>
                                              <div className="text-sm font-bold text-slate-200">{mat.title}</div>
                                              <div className="text-xs text-slate-500">{mat.type} • {mat.size}</div>
                                          </div>
                                      </div>
                                      <button className="text-slate-500 hover:text-cyan-400"><Download size={16} /></button>
                                  </div>
                              ))
                          )}
                      </div>
                  </div>

                  {/* 6. My Applications */}
                  <div className="lg:col-span-2 space-y-4">
                      <div className="flex items-center justify-between">
                          <h2 className="text-xl font-bold text-white flex items-center gap-2"><Briefcase className="text-violet-400" /> Active Applications</h2>
                      </div>
                      {applications.length > 0 ? (
                          <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
                              <table className="w-full text-left text-sm text-slate-400">
                                  <thead className="bg-slate-900 text-slate-300 uppercase font-bold text-xs">
                                      <tr>
                                          <th className="px-6 py-4">Role</th>
                                          <th className="px-6 py-4">Company</th>
                                          <th className="px-6 py-4">Status</th>
                                      </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-700">
                                      {applications.map(app => (
                                          <tr key={app.id} className="hover:bg-slate-700/30">
                                              <td className="px-6 py-4 font-bold text-white">{app.jobTitle}</td>
                                              <td className="px-6 py-4">{app.dept}</td>
                                              <td className="px-6 py-4">
                                                  <span className={`px-2 py-1 rounded text-xs font-bold ${
                                                      app.status === 'Interview Scheduled' || app.status === 'Email Sent' ? 'bg-green-500/10 text-green-400' :
                                                      app.status === 'Pending Test' ? 'bg-yellow-500/10 text-yellow-400' :
                                                      'bg-blue-500/10 text-blue-400'
                                                  }`}>
                                                      {app.status}
                                                  </span>
                                              </td>
                                          </tr>
                                      ))}
                                  </tbody>
                              </table>
                          </div>
                      ) : (
                          <div className="bg-slate-800 rounded-2xl border border-slate-700 p-6">
                              <div className="flex flex-col items-center justify-center text-center mb-6">
                                  <div className="w-12 h-12 bg-slate-700/50 rounded-full flex items-center justify-center mb-3 text-slate-400">
                                      <Briefcase size={20} />
                                  </div>
                                  <h3 className="text-white font-bold text-lg">No active applications</h3>
                                  <p className="text-slate-400 text-sm">You haven't applied to any jobs yet.</p>
                              </div>

                              <div className="space-y-3">
                                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Recommended Opportunities</h4>
                                  {RECOMMENDED_JOBS.map(job => (
                                      <div key={job.id} className="flex items-center justify-between p-3 bg-slate-900/50 rounded-xl border border-slate-700/50 hover:border-violet-500/30 transition-colors group">
                                          <div className="flex items-center gap-3">
                                              <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-violet-400 font-bold text-xs border border-slate-700">
                                                  {job.company[0]}
                                              </div>
                                              <div>
                                                  <h5 className="font-bold text-white text-sm group-hover:text-violet-400 transition-colors">{job.title}</h5>
                                                  <p className="text-xs text-slate-500">{job.company} • {job.location} • {job.type}</p>
                                              </div>
                                          </div>
                                          <Link to="/jobs/search" className="text-xs font-bold bg-white text-slate-900 px-3 py-1.5 rounded-lg hover:bg-violet-50 transition-colors shadow-lg">
                                              Apply
                                          </Link>
                                      </div>
                                  ))}
                              </div>
                              
                              <Link to="/jobs/search" className="mt-4 flex items-center justify-center gap-2 w-full py-3 bg-violet-600/10 hover:bg-violet-600/20 text-violet-400 font-bold rounded-xl transition-colors border border-violet-600/20 text-sm">
                                  View All Jobs <ArrowRight size={14} />
                              </Link>
                          </div>
                      )}
                  </div>
              </div>
          </div>
      );
  }

  // --- ACADEMIC / STUDENT DASHBOARD RENDERER (HSC, Admission, etc.) ---
  
  if (selectedSubject) {
      return (
          <div className="max-w-7xl mx-auto px-4 py-8 animate-in fade-in">
              <SubjectDetailView subject={selectedSubject} onBack={() => setSelectedSubject(null)} plan={user.plan} category={user.studentClass!} />
          </div>
      );
  }

  // --- STANDARD STUDENT DASHBOARD (PROFILE VIEW) or LIVE DEMO ---
  if (isProfileView || isDemo) {
      return (
          <div className="space-y-6">
              {isDemo && (
                  <div className="max-w-7xl mx-auto px-4 pt-6">
                      <div className="bg-gradient-to-r from-yellow-500 via-amber-500 to-orange-500 text-slate-900 py-4 px-6 rounded-3xl font-black shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4 border border-yellow-400">
                          <div className="flex items-center gap-3">
                              <Crown size={24} className="animate-bounce shrink-0" fill="currentColor" />
                              <div className="text-left">
                                  <span className="block text-sm font-black uppercase tracking-wider">Premium Live Preview</span>
                                  <span className="block text-xs font-bold text-slate-800/95">You are previewing the interactive dashboard in Full Premium Mode! Study subjects, check AI mentor insights, or complete focus tasks.</span>
                              </div>
                          </div>
                          <Link to="/pricing" className="bg-slate-950 text-yellow-400 px-6 py-2 rounded-2xl text-xs font-black uppercase hover:bg-slate-800 tracking-wider transition-all scale-100 hover:scale-[1.03] active:scale-[0.98] shrink-0">
                              Unlock Full Access
                          </Link>
                      </div>
                  </div>
              )}
              <ProfileHub user={user} onUpdateUser={setUser} />
          </div>
      );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 animate-in fade-in">
      {isDemo && (
        <div className="bg-gradient-to-r from-yellow-500 via-amber-500 to-orange-500 text-slate-900 py-4 px-6 rounded-3xl font-black shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4 border border-yellow-400">
          <div className="flex items-center gap-3">
            <Crown size={24} className="animate-bounce shrink-0" fill="currentColor" />
            <div className="text-left">
              <span className="block text-sm font-black uppercase tracking-wider">Premium Live Preview</span>
              <span className="block text-xs font-bold text-slate-800/95">You are previewing the interactive dashboard in Full Premium Mode! Study subjects, check AI mentor insights, or complete focus tasks.</span>
            </div>
          </div>
          <Link to="/pricing" className="bg-slate-950 text-yellow-400 px-6 py-2 rounded-2xl text-xs font-black uppercase hover:bg-slate-800 tracking-wider transition-all scale-100 hover:scale-[1.03] active:scale-[0.98] shrink-0">
            Unlock Full Access
          </Link>
        </div>
      )}
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">
            Hello, <span className="text-cyan-400">{user.name.split(' ')[0]}</span>!
          </h1>
          <p className="text-slate-400">You have <span className="text-green-400 font-bold">3 tasks</span> pending today. Let's keep the streak!</p>
        </div>
        
        <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input 
                    type="text" 
                    placeholder="Search for courses, mentors..." 
                    className="w-full bg-slate-800 border border-slate-700 rounded-full py-2.5 pl-10 pr-4 text-sm text-white focus:border-cyan-500 focus:outline-none"
                />
            </div>
            <button className="p-2.5 bg-slate-800 rounded-full text-slate-400 hover:text-white border border-slate-700 relative">
                <Bell size={20} />
                <div className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border border-slate-800" />
            </button>
            <Link to="/demo" className="px-5 py-2.5 bg-green-500 hover:bg-green-400 text-slate-900 font-bold rounded-full flex items-center gap-2 transition-all shadow-lg shadow-green-900/20 whitespace-nowrap">
                <Lock size={16} /> Enter Study Room
            </Link>
            <button 
                onClick={() => setShowProfileModal(true)} 
                className="md:hidden p-2.5 bg-slate-800 rounded-full text-slate-400 hover:text-white border border-slate-700"
            >
                <Settings size={20} />
            </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Row 1: AI Suggestion & Active Plan */}
          <div className="lg:col-span-2 relative group overflow-hidden rounded-[2.5rem] border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-black p-8 flex flex-col justify-center min-h-[320px]">
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03]" />
              <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
              
              <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                  <div className="flex-1 text-center md:text-left">
                      <div className="flex items-center justify-center md:justify-start gap-2 mb-4">
                          <Sparkles className="text-green-400 animate-pulse" size={18} />
                          <span className="text-xs font-bold text-green-400 uppercase tracking-widest">AI Suggestion</span>
                      </div>
                      <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 leading-tight">
                          Review: <br/>
                          <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-500">Quantum Mechanics 101</span>
                      </h2>
                      <p className="text-slate-400 text-sm mb-8 leading-relaxed max-w-md">
                          Based on your recent quiz scores, our AI recommends a quick review of wave functions before moving to the next module.
                      </p>
                      <button onClick={handleViewPlan} className="px-8 py-3 bg-green-500 hover:bg-green-400 text-slate-900 font-bold rounded-xl transition-all shadow-lg shadow-green-900/20">
                          Start Review
                      </button>
                  </div>
                  <div className="relative w-48 h-48 flex-shrink-0">
                      <div className="absolute inset-0 bg-green-500/20 rounded-full blur-2xl animate-pulse" />
                      <BrainCircuit className="w-full h-full text-green-500/80 relative z-10" strokeWidth={1} />
                  </div>
              </div>
          </div>

          <div className="bg-slate-800 rounded-[2.5rem] border border-slate-700 p-8 flex flex-col justify-between relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Rocket size={80} />
              </div>
              <div>
                  <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-blue-500/10 rounded-2xl text-blue-400">
                          <Rocket size={24} />
                      </div>
                      <span className="bg-slate-900 text-slate-400 text-[10px] font-bold px-3 py-1 rounded-full border border-slate-700">Active Plan</span>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-1">Web Dev Bootcamp</h3>
                  <p className="text-slate-500 text-sm">Frontend Mastery Path</p>
              </div>
              <div>
                  <div className="flex justify-between text-sm font-bold text-slate-300 mb-2">
                      <span>45%</span>
                      <span className="text-slate-500">12/26 Modules</span>
                  </div>
                  <div className="h-2 bg-slate-900 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 w-[45%] rounded-full" />
                  </div>
              </div>
          </div>

          {/* Row 2: Routine, Mentors, Tools */}
          <div className="lg:col-span-1 bg-slate-800 rounded-[2.5rem] border border-slate-700 p-6 flex flex-col">
              <div className="flex justify-between items-center mb-6">
                  <h3 className="font-bold text-white text-lg">Today's Routine</h3>
                  <button className="text-slate-500 hover:text-white"><Plus size={20} /></button>
              </div>
              <div className="space-y-3 flex-1">
                  {[
                      { task: 'Morning Reading (30m)', done: true },
                      { task: 'Solve 2 Algorithm problems', done: false },
                      { task: 'Review CSS Grid Notes', done: false },
                      { task: 'Watch Lecture 4', done: false },
                  ].map((item, i) => (
                      <div key={i} className="flex items-center gap-3 group cursor-pointer">
                          <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${item.done ? 'bg-green-500 border-green-500' : 'border-slate-500 group-hover:border-green-400'}`}>
                              {item.done && <CheckCircle2 size={12} className="text-slate-900" strokeWidth={3} />}
                          </div>
                          <span className={`text-sm ${item.done ? 'text-slate-500 line-through' : 'text-slate-300 group-hover:text-white transition-colors'}`}>{item.task}</span>
                      </div>
                  ))}
              </div>
          </div>

          <div className="lg:col-span-1 bg-slate-800 rounded-[2.5rem] border border-slate-700 p-6 flex flex-col">
              <div className="flex justify-between items-center mb-6">
                  <div>
                      <h3 className="font-bold text-white text-lg">Find a Mentor</h3>
                      <p className="text-xs text-slate-500">Get 1-on-1 guidance</p>
                  </div>
                  <div className="p-2 bg-purple-500/10 rounded-xl text-purple-400">
                      <Users size={20} />
                  </div>
              </div>
              
              <div className="flex-1 flex flex-col justify-end">
                  <div className="flex items-center justify-between bg-slate-900/50 p-4 rounded-2xl border border-slate-700/50">
                      <div className="flex -space-x-3">
                          {[1,2,3].map(i => (
                              <img key={i} src={`https://picsum.photos/id/${i*10}/50`} className="w-8 h-8 rounded-full border-2 border-slate-800" alt="Mentor" />
                          ))}
                          <div className="w-8 h-8 rounded-full bg-slate-700 border-2 border-slate-800 flex items-center justify-center text-[10px] font-bold text-white">+5</div>
                      </div>
                      <Link to="/mentors" className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold rounded-lg transition-colors">
                          Connect
                      </Link>
                  </div>
              </div>
          </div>

          <div className="lg:col-span-1 bg-slate-800 rounded-[2.5rem] border border-slate-700 p-6">
              <div className="flex justify-between items-center mb-6">
                  <h3 className="font-bold text-white text-lg">Study Tools</h3>
                  <button className="text-xs text-green-400 hover:text-green-300 font-bold">View All</button>
              </div>
              <div className="grid grid-cols-2 gap-3 h-full pb-2">
                  <Link to="/tools/calculator" className="bg-slate-900/50 hover:bg-slate-700 border border-slate-700/50 rounded-2xl flex items-center justify-center aspect-square transition-colors group">
                      <CalcIcon size={24} className="text-slate-400 group-hover:text-green-400 transition-colors" />
                  </Link>
                  <div className="bg-slate-900/50 hover:bg-slate-700 border border-slate-700/50 rounded-2xl flex items-center justify-center aspect-square transition-colors group cursor-pointer">
                      <Timer size={24} className="text-slate-400 group-hover:text-yellow-400 transition-colors" />
                  </div>
                  <div className="bg-slate-900/50 hover:bg-slate-700 border border-slate-700/50 rounded-2xl flex items-center justify-center aspect-square transition-colors group cursor-pointer">
                      <Languages size={24} className="text-slate-400 group-hover:text-blue-400 transition-colors" />
                  </div>
                  <div className="bg-slate-900/50 hover:bg-slate-700 border border-slate-700/50 rounded-2xl flex items-center justify-center aspect-square transition-colors group cursor-pointer">
                      <StickyNote size={24} className="text-slate-400 group-hover:text-pink-400 transition-colors" />
                  </div>
              </div>
          </div>

          {/* Row 3: Question Bank & Rewards */}
          <div className="lg:col-span-2 relative overflow-hidden rounded-[2.5rem] bg-gradient-to-r from-orange-500 to-rose-600 p-8 flex items-center justify-between shadow-lg shadow-orange-500/20 group cursor-pointer hover:scale-[1.01] transition-transform">
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />
              <div className="relative z-10">
                  <h2 className="text-3xl font-black text-white mb-2">Question Bank</h2>
                  <p className="text-white/80 font-medium mb-6">Test your knowledge now.</p>
                  <button onClick={() => navigate('/question-bank')} className="px-8 py-3 bg-white/20 hover:bg-white/30 backdrop-blur-md text-white font-bold rounded-xl border border-white/30 transition-all flex items-center gap-2">
                      Start Quiz <ChevronRight size={18} />
                  </button>
              </div>
              <div className="relative z-10 text-white/10 group-hover:text-white/20 transition-colors transform rotate-12">
                  <Database size={120} />
              </div>
          </div>

          <div className="lg:col-span-1 bg-slate-800 rounded-[2.5rem] border border-slate-700 p-8 flex items-center gap-6 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity">
                  <Gift size={100} />
              </div>
              <div className="w-14 h-14 rounded-2xl bg-green-500/10 flex items-center justify-center text-green-500 group-hover:scale-110 transition-transform">
                  <Gift size={28} />
              </div>
              <div>
                  <div className="text-xs font-bold text-green-500 uppercase tracking-widest mb-1">Rewards</div>
                  <h3 className="text-2xl font-bold text-white mb-1">You've earned <br/> 500 pts!</h3>
                  <button className="text-sm text-slate-400 hover:text-white underline decoration-slate-600 underline-offset-4 decoration-dashed">Redeem for voucher</button>
              </div>
          </div>

      </div>

      {/* Profile Settings Modal */}
      <ProfileModal 
          isOpen={showProfileModal} 
          onClose={() => setShowProfileModal(false)} 
          userData={user}
          onUpdateUser={setUser}
      />

      {/* AI Plan Modal */}
      {showPlanModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity" onClick={() => setShowPlanModal(false)} />
            <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-2xl p-6 shadow-2xl animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
                <button 
                    onClick={() => setShowPlanModal(false)}
                    className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors bg-slate-800 rounded-full p-1"
                >
                    <X size={20} />
                </button>
                
                <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
                    <Sparkles className="text-purple-400" fill="currentColor" size={24} /> 
                    Today's Study Task
                </h2>
                <p className="text-slate-400 text-sm mb-6">Generated by Gemini 2.0 based on your weak areas.</p>
                
                <div className="flex-1 overflow-y-auto custom-scrollbar">
                    {generatingPlan ? (
                        <div className="py-20 flex flex-col items-center justify-center text-slate-400 space-y-4">
                            <Loader2 className="w-12 h-12 animate-spin text-purple-500" />
                            <p className="animate-pulse">Generating today's mission...</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                             <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
                                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Identified Focus Areas</h3>
                                <div className="flex flex-wrap gap-2">
                                    {['Organic Chemistry', 'Calculus Integration', 'English Grammar'].map(t => (
                                        <span key={t} className="px-3 py-1 bg-red-500/10 text-red-400 text-xs font-medium rounded-full border border-red-500/20 flex items-center gap-1">
                                            <Target size={12} /> {t}
                                        </span>
                                    ))}
                                </div>
                             </div>

                             <div className="prose prose-invert max-w-none prose-p:text-slate-300 prose-headings:text-white prose-strong:text-cyan-300">
                                 <div className="whitespace-pre-wrap leading-relaxed font-light text-sm md:text-base">
                                    {studyPlan}
                                 </div>
                             </div>
                        </div>
                    )}
                </div>
                
                {!generatingPlan && (
                    <div className="mt-6 pt-4 border-t border-slate-800 flex justify-end gap-3 shrink-0">
                        <button onClick={() => setShowPlanModal(false)} className="px-4 py-2 text-slate-300 hover:text-white text-sm font-medium">Close</button>
                        <button onClick={() => alert("Added to your Google Calendar!")} className="px-5 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-bold text-sm shadow-lg shadow-purple-900/20 flex items-center gap-2 transition-colors">
                            <Calendar size={16} /> Save to Calendar
                        </button>
                    </div>
                )}
            </div>
        </div>
      )}

    </div>
  );
};
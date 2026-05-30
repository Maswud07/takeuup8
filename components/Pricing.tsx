import React, { useState, useEffect } from 'react';
import { Check, X, Tag, CreditCard, User, Mail, Lock, ArrowRight, ChevronDown, Sparkles, Star, Zap, Shield, BookOpen } from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useLanguage } from '../LanguageContext';

interface PricingProps {
    onLogin?: () => void;
    isAuthenticated?: boolean;
}

const EXAM_GOALS = [
    { id: 'HSC', label: 'HSC Academic' },
    { id: 'Admission', label: 'University Admission' },
    { id: 'Job', label: 'Job Preparation' },
    { id: 'BCS', label: 'BCS Preliminary' },
    { id: 'JobPostAccess', label: 'Job Post Full Access (Employers)' },
];

const SUBJECTS_BY_CLASS: Record<string, string[]> = {
    HSC: ['Physics', 'Chemistry', 'Math', 'Biology', 'ICT', 'English', 'Bangla'],
    Admission: ['Physics', 'Chemistry', 'Math', 'Biology', 'General Knowledge', 'English', 'Bangla'],
    Job: ['Bangla Language', 'English Literature', 'General Knowledge', 'Math', 'Mental Ability', 'International Affairs', 'Bangladesh Affairs'],
    BCS: ['Bangladesh Affairs', 'International Affairs', 'English Language', 'Bangla Literature', 'Mathematical Reasoning', 'Mental Ability', 'General Science', 'ICT'],
    JobPostAccess: ['Screening Tests', 'Unlimited Job Posts', 'Advanced Analytics', 'Candidate Filtering', 'Priority Support'],
};

export const Pricing: React.FC<PricingProps> = ({ onLogin, isAuthenticated }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const { t } = useLanguage();
  
  // Modal States
  const [showModal, setShowModal] = useState(false); // Payment Modal
  const [showSignUp, setShowSignUp] = useState(false); // Sign Up Modal
  
  // Payment States
  const [couponCode, setCouponCode] = useState('');
  const [isDiscountApplied, setIsDiscountApplied] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState('HSC'); // Default goal

  // Sign Up Form State
  const [signUpForm, setSignUpForm] = useState({ name: '', email: '', password: '' });

  const PLANS: Record<string, number> = {
      'Starter': 0,
      '2 Months': 349,
      '4 Months': 599,
      '6 Months': 799
  };

  useEffect(() => {
      if (location.state?.selectedGoalId) {
          let goalId = location.state.selectedGoalId;
          // Normalize IDs coming from URL params (e.g., job-prep -> Job)
          if (goalId === 'job-prep') goalId = 'Job';
          if (goalId === 'bcs') goalId = 'BCS';
          if (goalId === 'hsc') goalId = 'HSC';
          if (goalId === 'admission') goalId = 'Admission';
          
          // Verify if the normalized ID exists in our options, otherwise fallback to HSC
          const exists = EXAM_GOALS.some(g => g.id === goalId);
          if (exists) {
              setSelectedGoal(goalId);
          }
      }
      
      if (location.state?.returnTo === '/jobs/create') {
          setSelectedGoal('JobPostAccess');
      }
  }, [location.state]);

  const openPaymentModal = (plan: string) => {
      setSelectedPlan(plan);
      setCouponCode('');
      setIsDiscountApplied(false);
      
      if (isAuthenticated || plan === 'Starter') {
          setShowModal(true);
      } else {
          setShowSignUp(true);
      }
  };

  const handleSignUpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setSignUpForm({ ...signUpForm, [e.target.name]: e.target.value });
  };

  const handleSignUpSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      
      const newUser = {
          name: signUpForm.name || 'New Student',
          email: signUpForm.email,
          role: selectedGoal === 'JobPostAccess' ? 'employer' : 'student',
          plan: 'free',
          streak: 0,
          points: 0,
          studentClass: selectedGoal, 
          selectedSubjects: SUBJECTS_BY_CLASS[selectedGoal]
      };
      
      localStorage.setItem('takeuup_user', JSON.stringify(newUser));
      
      if (onLogin) onLogin();
      
      setShowSignUp(false);
      setShowModal(true);
  };

  const handleApplyCoupon = () => {
      if (couponCode.toLowerCase().trim() === 'free') {
          setIsDiscountApplied(true);
      } else {
          alert("Invalid coupon code. Try 'free'.");
          setCouponCode('');
          setIsDiscountApplied(false);
      }
  };

  const handleConfirmPayment = () => {
      const userStr = localStorage.getItem('takeuup_user');
      if (userStr) {
          const user = JSON.parse(userStr);
          
          let planId = 'free';
          if (selectedPlan === '2 Months') planId = '2_months';
          if (selectedPlan === '4 Months') planId = '4_months';
          if (selectedPlan === '6 Months') planId = '6_months';
          if (selectedPlan === 'Starter') planId = 'starter';

          user.plan = planId;
          user.studentClass = selectedGoal;
          user.selectedSubjects = SUBJECTS_BY_CLASS[selectedGoal];
          
          if (selectedGoal === 'JobPostAccess') {
              user.role = 'employer';
          }

          localStorage.setItem('takeuup_user', JSON.stringify(user));
      }

      const state = location.state as { returnTo?: string } | null;
      const returnPath = state?.returnTo || (selectedGoal === 'JobPostAccess' ? '/jobs/create' : '/dashboard');
      
      navigate(returnPath);
      setShowModal(false);
  };

  const PLAN_DETAILS = [
    {
        name: 'Starter',
        price: 0,
        period: '/forever',
        desc: 'Essential tools to get you started.',
        icon: <Shield className="text-slate-500 dark:text-slate-400" size={24} />,
        features: ['Daily Quizzes (Limited)', 'Basic Analytics', 'Community Access', 'Ad-Supported'],
        buttonText: t('pricing_free_btn'),
        featured: false,
        btnColor: 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700'
    },
    {
        name: '2 Months',
        price: 349,
        period: '/2 months',
        desc: 'Perfect for quick exam revisions.',
        icon: <Zap className="text-purple-500 dark:text-purple-400" size={24} />,
        features: ['Unlimited Quizzes', 'Full Analytics Report', 'Job & Admission Prep', 'Ad-Free Experience'],
        buttonText: 'Choose 2 Months',
        featured: false,
        btnColor: 'bg-purple-100 dark:bg-purple-900/20 hover:bg-purple-200 dark:hover:bg-purple-900/40 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-800'
    },
    {
        name: '4 Months',
        price: 599,
        period: '/4 months',
        desc: 'Our most popular choice for students.',
        icon: <Sparkles className="text-cyan-600 dark:text-cyan-400" size={24} />,
        features: ['Everything in 2 Months', 'Exclusive Live Classes', 'Priority Support', 'Offline Download'],
        buttonText: 'Get 4 Months',
        featured: true,
        btnColor: 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-lg shadow-cyan-500/25'
    },
    {
        name: '6 Months',
        price: 799,
        period: '/6 months',
        desc: 'Complete coverage for your goals.',
        icon: <Zap className="text-orange-500 dark:text-orange-400" size={24} />,
        features: ['Full Access Pass', 'Mentor 1-on-1 Access', 'Premium Resources', 'No Restrictions'],
        buttonText: 'Choose 6 Months',
        featured: false,
        btnColor: 'bg-orange-100 dark:bg-orange-900/20 hover:bg-orange-200 dark:hover:bg-orange-900/40 text-orange-600 dark:text-orange-400 border border-orange-200 dark:border-orange-800'
    }
  ];

  return (
    <div className="relative min-h-screen bg-slate-50 dark:bg-[#020617] text-slate-900 dark:text-white font-sans selection:bg-cyan-500/30 overflow-hidden pt-20 transition-colors duration-500">
        
        {/* Background Glows */}
        <div className="fixed inset-0 pointer-events-none">
            <div className="absolute top-[-10%] left-[-10%] w-[800px] h-[800px] bg-purple-200/40 dark:bg-purple-500/10 rounded-full blur-[120px]" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[800px] h-[800px] bg-cyan-200/40 dark:bg-cyan-500/10 rounded-full blur-[120px]" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 relative z-10 py-16">
            
            {/* Header */}
            <div className="text-center max-w-3xl mx-auto mb-20">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/80 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-cyan-600 dark:text-cyan-400 text-sm font-bold mb-6 animate-in fade-in slide-in-from-bottom-4 shadow-sm backdrop-blur-md">
                    <Sparkles size={14} /> Investing in your future
                </div>
                <h1 className="text-5xl md:text-7xl font-black text-slate-900 dark:text-white mb-6 tracking-tight leading-tight drop-shadow-sm">
                    Simple Pricing, <br/>
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 via-blue-600 to-purple-600 dark:from-cyan-400 dark:via-blue-500 dark:to-purple-500">Unlimited Potential.</span>
                </h1>
                <p className="text-slate-600 dark:text-slate-400 text-xl font-light leading-relaxed">
                    {t('pricing_subtitle')}
                </p>
            </div>

            {/* Pricing Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch max-w-7xl mx-auto mb-32">
                {PLAN_DETAILS.map((plan, idx) => (
                    <div 
                        key={idx} 
                        className={`relative flex flex-col bg-white dark:bg-slate-900/40 backdrop-blur-md border rounded-[2.5rem] p-8 transition-all duration-300 group hover:-translate-y-2 shadow-xl dark:shadow-none ${
                            plan.featured 
                            ? 'border-2 border-cyan-500 lg:scale-105 z-10 bg-slate-50/50 dark:bg-slate-900 shadow-cyan-500/10' 
                            : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-600'
                        }`}
                    >
                        {plan.featured && (
                            <div className="absolute top-0 right-0 px-4 py-1.5 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-bl-2xl text-[10px] font-bold text-white shadow-lg uppercase tracking-wider">
                                Recommended
                            </div>
                        )}

                        <div className="mb-8">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110 ${
                                plan.featured ? 'bg-cyan-100 dark:bg-cyan-900/30' : 'bg-slate-100 dark:bg-slate-800'
                            }`}>
                                {plan.icon}
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{plan.name}</h3>
                            <p className="text-slate-500 dark:text-slate-400 text-sm h-10 leading-snug">{plan.desc}</p>
                        </div>
                        
                        <div className="mb-8 flex items-baseline gap-1">
                            <span className="text-4xl font-black text-slate-900 dark:text-white">৳{plan.price}</span>
                            <span className="text-slate-500 font-medium text-sm">{plan.period}</span>
                        </div>

                        <button 
                            onClick={() => openPaymentModal(plan.name)}
                            className={`w-full py-4 rounded-2xl font-bold transition-all mb-8 shadow-sm ${plan.btnColor}`}
                        >
                            {plan.buttonText}
                        </button>

                        <ul className="space-y-4 flex-1">
                            {plan.features.map((feat, i) => (
                                <li key={i} className="flex items-start gap-3 text-slate-600 dark:text-slate-400 text-sm">
                                    <Check size={16} className={`${plan.featured ? 'text-cyan-500' : 'text-slate-400'} shrink-0 mt-0.5`} />
                                    {feat}
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>

            {/* Feature Comparison */}
            <div className="max-w-4xl mx-auto">
                <div className="text-center mb-12">
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">Detailed Comparison</h2>
                    <div className="w-20 h-1 bg-gradient-to-r from-cyan-500 to-purple-500 mx-auto rounded-full" />
                </div>
                
                <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden backdrop-blur-sm shadow-xl dark:shadow-none">
                    {/* Header Row */}
                    <div className="grid grid-cols-3 p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80">
                        <div className="col-span-1 text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Feature</div>
                        <div className="text-center text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Free</div>
                        <div className="text-center text-sm font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider">Pro</div>
                    </div>

                    {/* Rows */}
                    {[
                        { name: 'Subject-wise Quizzes', free: true, pro: true },
                        { name: 'Detailed Explanations', free: true, pro: true },
                        { name: 'Performance Analytics', free: 'Basic', pro: 'Advanced AI' },
                        { name: 'Job & Admission Modules', free: false, pro: true },
                        { name: 'Employer Tools (Screening)', free: false, pro: true },
                        { name: 'Mentor Chat Access', free: false, pro: true },
                        { name: 'Ad-Free Experience', free: false, pro: true },
                        { name: 'Offline Downloads', free: false, pro: true },
                    ].map((row, idx) => (
                        <div key={idx} className={`grid grid-cols-3 p-5 text-sm items-center transition-colors ${idx % 2 === 0 ? 'bg-slate-50/50 dark:bg-white/[0.02]' : 'bg-white dark:bg-transparent'} hover:bg-slate-50 dark:hover:bg-white/[0.05]`}>
                            <div className="col-span-1 text-slate-700 dark:text-slate-300 font-medium flex items-center gap-2">
                                {row.name}
                                {!row.free && <Lock size={12} className="text-slate-400 dark:text-slate-600" />}
                            </div>
                            <div className="text-center flex justify-center">
                                {row.free === true 
                                    ? <Check size={18} className="text-slate-400" /> 
                                    : row.free === false 
                                    ? <X size={18} className="text-slate-300 dark:text-slate-700" /> 
                                    : <span className="text-slate-500 dark:text-slate-400 text-xs font-bold">{row.free}</span>
                                }
                            </div>
                            <div className="text-center flex justify-center">
                                {row.pro === true 
                                    ? <div className="w-6 h-6 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg shadow-cyan-500/20"><Check size={14} className="text-white" strokeWidth={3} /></div> 
                                    : <span className="text-cyan-600 dark:text-cyan-400 font-bold">{row.pro}</span>
                                }
                            </div>
                        </div>
                    ))}
                </div>
            </div>

        </div>

        {/* --- MODALS --- */}

        {/* Sign Up Modal */}
        {showSignUp && selectedPlan && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 dark:bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
                <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-3xl w-full max-w-md p-8 shadow-2xl relative animate-in zoom-in-95 duration-200">
                    <button onClick={() => setShowSignUp(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full">
                        <X size={20} />
                    </button>
                    
                    <div className="text-center mb-8">
                        <div className="w-12 h-12 bg-cyan-100 dark:bg-cyan-900/30 text-cyan-600 dark:text-cyan-400 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-cyan-200 dark:border-cyan-500/20">
                            <User size={24} />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Create Account</h2>
                        <p className="text-slate-500 dark:text-slate-400 text-sm">Sign up to unlock your {selectedPlan} subscription.</p>
                    </div>

                    <form onSubmit={handleSignUpSubmit} className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase ml-1">Full Name</label>
                            <input 
                                type="text"
                                name="name"
                                required
                                value={signUpForm.name}
                                onChange={handleSignUpChange}
                                placeholder="John Doe" 
                                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl py-3 px-4 text-slate-900 dark:text-white focus:border-cyan-500 outline-none transition-all"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase ml-1">Email Address</label>
                            <input 
                                type="email"
                                name="email"
                                required
                                value={signUpForm.email}
                                onChange={handleSignUpChange}
                                placeholder="you@example.com" 
                                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl py-3 px-4 text-slate-900 dark:text-white focus:border-cyan-500 outline-none transition-all"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase ml-1">Password</label>
                            <input 
                                type="password"
                                name="password"
                                required
                                value={signUpForm.password}
                                onChange={handleSignUpChange}
                                placeholder="••••••••" 
                                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl py-3 px-4 text-slate-900 dark:text-white focus:border-cyan-500 outline-none transition-all"
                            />
                        </div>

                        {/* Goal Selection in Signup */}
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase ml-1">Select Goal / Class</label>
                            <div className="relative">
                                <select
                                    value={selectedGoal}
                                    onChange={(e) => setSelectedGoal(e.target.value)}
                                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 pr-10 text-slate-900 dark:text-white focus:border-cyan-500 outline-none appearance-none cursor-pointer font-medium transition-all hover:border-slate-400 dark:hover:border-slate-600"
                                >
                                    {EXAM_GOALS.map(goal => (
                                        <option key={goal.id} value={goal.id}>{goal.label}</option>
                                    ))}
                                </select>
                                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={16} />
                            </div>
                        </div>

                        <button 
                            type="submit"
                            className="w-full py-3.5 mt-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold rounded-xl shadow-lg shadow-cyan-900/20 flex items-center justify-center gap-2 transition-all transform hover:-translate-y-1"
                        >
                            Create Account & Continue <ArrowRight size={18} />
                        </button>
                    </form>
                    
                    <p className="text-center text-xs text-slate-500 mt-6">
                        Already have an account? <Link to="/login" className="text-cyan-600 dark:text-cyan-400 hover:underline">Log in</Link>
                    </p>
                </div>
            </div>
        )}

        {/* Payment / Goal Selection Modal */}
        {showModal && selectedPlan && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 dark:bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
                <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 rounded-3xl w-full max-w-md p-6 shadow-2xl relative animate-in zoom-in-95 duration-200">
                    <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full">
                        <X size={20} />
                    </button>
                    
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">
                        {selectedPlan === 'Starter' ? 'Activate Free Plan' : `Subscribe to ${selectedPlan}`}
                    </h2>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">
                        {selectedPlan === 'Starter' ? 'Get started with essential features.' : 'Unlock unlimited access today.'}
                    </p>

                    {selectedPlan !== 'Starter' && (
                        <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-xl mb-6 border border-slate-200 dark:border-slate-800">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-slate-500 dark:text-slate-400 text-sm">Subtotal</span>
                                <span className="text-slate-900 dark:text-white font-mono">৳{PLANS[selectedPlan]}</span>
                            </div>
                            {isDiscountApplied && (
                                <div className="flex justify-between items-center mb-2 text-green-600 dark:text-green-400 text-sm animate-in slide-in-from-left-2">
                                    <span className="flex items-center gap-1"><Tag size={12} /> Coupon (FREE)</span>
                                    <span className="font-mono">-৳{PLANS[selectedPlan]}</span>
                                </div>
                            )}
                            <div className="border-t border-slate-200 dark:border-slate-800 my-2 pt-2 flex justify-between items-center font-bold text-lg">
                                <span className="text-slate-900 dark:text-white">Total</span>
                                <span className={isDiscountApplied ? "text-green-600 dark:text-green-400" : "text-cyan-600 dark:text-cyan-400"}>
                                    ৳{isDiscountApplied ? 0 : PLANS[selectedPlan]}
                                </span>
                            </div>
                        </div>
                    )}

                    <div className="mb-6 space-y-5">
                        {/* Exam Goal Selection */}
                        <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Select Your Goal / Exam</label>
                            <div className="relative">
                                <select
                                    value={selectedGoal}
                                    onChange={(e) => setSelectedGoal(e.target.value)}
                                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 pr-10 text-slate-900 dark:text-white focus:border-cyan-500 outline-none appearance-none cursor-pointer font-medium transition-all hover:border-slate-400 dark:hover:border-slate-600"
                                >
                                    {EXAM_GOALS.map(goal => (
                                        <option key={goal.id} value={goal.id}>{goal.label}</option>
                                    ))}
                                </select>
                                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={16} />
                            </div>
                            
                            {/* Visual Feedback for Subjects */}
                            <div className="mt-4 bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl border border-slate-200 dark:border-slate-700/50">
                                <span className="text-xs font-bold text-slate-500 uppercase block mb-2 flex items-center gap-1">
                                    <BookOpen size={12} /> Subjects Included:
                                </span>
                                <div className="flex flex-wrap gap-2">
                                    {SUBJECTS_BY_CLASS[selectedGoal]?.map(sub => (
                                        <span key={sub} className="text-[10px] bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 font-medium">
                                            {sub}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Coupon Section (Only for Paid Plans) */}
                        {selectedPlan !== 'Starter' && (
                            <div>
                                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Have a coupon?</label>
                                <div className="flex gap-2">
                                    <input 
                                        type="text" 
                                        value={couponCode}
                                        onChange={(e) => setCouponCode(e.target.value)}
                                        placeholder="Enter code" 
                                        className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-slate-900 dark:text-white focus:border-cyan-500 outline-none uppercase placeholder-slate-400 dark:placeholder-slate-600 transition-all"
                                    />
                                    <button 
                                        onClick={handleApplyCoupon}
                                        disabled={isDiscountApplied}
                                        className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white rounded-xl font-bold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed border border-slate-200 dark:border-slate-700"
                                    >
                                        Apply
                                    </button>
                                </div>
                                {isDiscountApplied && <p className="text-green-600 dark:text-green-400 text-xs mt-2 flex items-center gap-1 font-bold ml-1 animate-in fade-in"><Check size={12} /> Coupon applied successfully!</p>}
                            </div>
                        )}
                    </div>

                    <button 
                        onClick={handleConfirmPayment}
                        className={`w-full py-3.5 font-bold rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all transform hover:-translate-y-1 active:scale-[0.98] ${
                            selectedPlan === 'Starter' || isDiscountApplied
                            ? 'bg-green-600 hover:bg-green-500 text-white shadow-green-900/20'
                            : 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-cyan-900/20'
                        }`}
                    >
                        {selectedPlan === 'Starter' ? (
                            <>Activate Free Plan <ArrowRight size={18} /></>
                        ) : (
                            <><CreditCard size={18} /> {isDiscountApplied ? 'Activate Now' : 'Pay & Subscribe'}</>
                        )}
                    </button>
                </div>
            </div>
        )}
    </div>
  );
};
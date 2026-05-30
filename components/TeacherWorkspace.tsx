import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trash2, Save, Share2, CreditCard, CheckCircle2, ShieldCheck, Clock, ListChecks, Link as LinkIcon, Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface TeacherQuizQuestion {
    id: string;
    text: string;
    options: string[];
    correctIndex: number;
}

export const TeacherWorkspace = () => {
    const [title, setTitle] = useState('');
    const [timeLimit, setTimeLimit] = useState(10); // minutes
    const [questions, setQuestions] = useState<TeacherQuizQuestion[]>([
        { id: '1', text: '', options: ['', '', '', ''], correctIndex: 0 }
    ]);
    const [showPayment, setShowPayment] = useState(false);
    const [isPaid, setIsPaid] = useState(false);
    const [shareUrl, setShareUrl] = useState('');
    const navigate = useNavigate();

    const addQuestion = () => {
        setQuestions([...questions, { 
            id: Date.now().toString(), 
            text: '', 
            options: ['', '', '', ''], 
            correctIndex: 0 
        }]);
    };

    const removeQuestion = (id: string) => {
        if (questions.length > 1) {
            setQuestions(questions.filter(q => q.id !== id));
        }
    };

    const updateQuestion = (id: string, field: keyof TeacherQuizQuestion, value: any) => {
        setQuestions(questions.map(q => q.id === id ? { ...q, [field]: value } : q));
    };

    const updateOption = (qId: string, optIndex: number, value: string) => {
        setQuestions(questions.map(q => {
            if (q.id === qId) {
                const newOptions = [...q.options];
                newOptions[optIndex] = value;
                return { ...q, options: newOptions };
            }
            return q;
        }));
    };

    const handlePublish = () => {
        if (!title || questions.some(q => !q.text || q.options.some(o => !o))) {
            alert('Please fill in all fields before publishing.');
            return;
        }
        setShowPayment(true);
    };

    const simulatePayment = () => {
        setQuestions(prev => prev); // trigger re-render
        setTimeout(() => {
            setIsPaid(true);
            const quizData = {
                title,
                timeLimit,
                questions
            };
            // Encode data to Base64 for URL persistence
            const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(quizData))));
            const url = `${window.location.origin}/#/quiz/v/${encoded}`;
            setShareUrl(url);
        }, 1500);
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-24 pb-12 px-4 transition-colors">
            <div className="max-w-4xl mx-auto">
                <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-3">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key="header-icon"
                                    initial={{ scale: 0.5, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                >
                                    <ShieldCheck className="text-cyan-500" size={32} />
                                </motion.div>
                            </AnimatePresence>
                            Teacher Workspace
                        </h1>
                        <p className="text-slate-500 dark:text-slate-400 mt-1">Create proctored, secure quizzes for your students.</p>
                    </div>
                    {!isPaid && (
                        <button
                            onClick={handlePublish}
                            className="bg-cyan-600 hover:bg-cyan-700 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-cyan-500/20 transition-all flex items-center gap-2"
                        >
                            <Save size={18} />
                            Publish Quiz
                        </button>
                    )}
                </header>

                {isPaid ? (
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-white/10 shadow-xl text-center"
                    >
                        <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <CheckCircle2 size={32} />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Quiz Published Successfully!</h2>
                        <p className="text-slate-500 dark:text-slate-400 mb-6">Your secured quiz is live. Share the link below with your students.</p>
                        
                        <div className="bg-slate-100 dark:bg-black/40 p-4 rounded-2xl flex items-center gap-3 mb-6 font-mono text-sm break-all text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/5">
                            <LinkIcon size={18} className="shrink-0 text-cyan-500" />
                            <span className="flex-1 text-left">{shareUrl}</span>
                            <button 
                                onClick={() => {
                                    navigator.clipboard.writeText(shareUrl);
                                    alert('Link copied to clipboard!');
                                }}
                                className="bg-white dark:bg-slate-800 p-2 rounded-xl border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                            >
                                <Share2 size={16} />
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                            <div className="p-4 rounded-2xl bg-cyan-50 dark:bg-cyan-900/10 border border-cyan-100 dark:border-cyan-800/30">
                                <h3 className="font-bold text-cyan-700 dark:text-cyan-400 flex items-center gap-2 mb-1">
                                    <ShieldCheck size={16} />
                                    Anti-Cheat Enabled
                                </h3>
                                <p className="text-xs text-cyan-600/80 dark:text-cyan-400/60">Students cannot paste or switch tabs. Quiz will end automatically if they leave the page.</p>
                            </div>
                            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-800/30">
                                <h3 className="font-bold text-amber-700 dark:text-amber-400 flex items-center gap-2 mb-1">
                                    <Info size={16} />
                                    No Database Needed
                                </h3>
                                <p className="text-xs text-amber-600/80 dark:text-amber-400/60">This unique link contains the quiz data. No login required for students to take the test.</p>
                            </div>
                        </div>

                        <button 
                            onClick={() => window.location.reload()}
                            className="mt-8 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white transition-colors text-sm font-medium"
                        >
                            Create Another Quiz
                        </button>
                    </motion.div>
                ) : (
                    <div className="space-y-6">
                        {/* Meta Data */}
                        <section className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-white/10 shadow-sm transition-colors">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Quiz Title</label>
                                    <input 
                                        type="text" 
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        placeholder="e.g., Weekly Math Test - Trigonometry"
                                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl p-4 focus:ring-2 focus:ring-cyan-500 transition-all dark:text-white"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1 flex items-center gap-2">
                                        <Clock size={16} /> Time Limit (Minutes)
                                    </label>
                                    <input 
                                        type="number" 
                                        value={timeLimit}
                                        onChange={(e) => setTimeLimit(parseInt(e.target.value) || 0)}
                                        min="1"
                                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl p-4 focus:ring-2 focus:ring-cyan-500 transition-all dark:text-white"
                                    />
                                </div>
                            </div>
                        </section>

                        {/* Questions List */}
                        <div className="space-y-4">
                            {questions.map((q, idx) => (
                                <motion.div 
                                    layout
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    key={q.id}
                                    className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-white/10 shadow-sm relative group"
                                >
                                    <div className="flex items-center justify-between mb-4">
                                        <span className="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                                            Question {idx + 1}
                                        </span>
                                        <button 
                                            onClick={() => removeQuestion(q.id)}
                                            className="text-slate-400 hover:text-red-500 transition-colors"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                    
                                    <input 
                                        type="text" 
                                        value={q.text}
                                        onChange={(e) => updateQuestion(q.id, 'text', e.target.value)}
                                        placeholder="Enter your question here..."
                                        className="w-full bg-transparent border-b-2 border-slate-100 dark:border-slate-800 p-2 mb-6 text-lg font-medium focus:border-cyan-500 transition-all dark:text-white focus:outline-none"
                                    />

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {q.options.map((opt, optIdx) => (
                                            <div key={optIdx} className="relative flex items-center">
                                                <button
                                                    onClick={() => updateQuestion(q.id, 'correctIndex', optIdx)}
                                                    className={`absolute left-4 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                                                        q.correctIndex === optIdx 
                                                        ? 'bg-green-500 border-green-500 text-white' 
                                                        : 'border-slate-300 dark:border-slate-600 hover:border-cyan-500'
                                                    }`}
                                                >
                                                    {q.correctIndex === optIdx && <CheckCircle2 size={14} />}
                                                </button>
                                                <input 
                                                    type="text"
                                                    value={opt}
                                                    onChange={(e) => updateOption(q.id, optIdx, e.target.value)}
                                                    placeholder={`Option ${optIdx + 1}`}
                                                    className={`w-full bg-slate-50 dark:bg-slate-800 pl-14 p-4 rounded-2xl focus:ring-2 focus:ring-cyan-500 transition-all dark:text-white ${
                                                        q.correctIndex === optIdx ? 'ring-2 ring-green-500/50 bg-green-50/50 dark:bg-green-900/10' : ''
                                                    }`}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                        <button 
                            onClick={addQuestion}
                            className="w-full py-4 rounded-3xl border-2 border-dashed border-slate-300 dark:border-slate-700 text-slate-500 hover:text-cyan-500 hover:border-cyan-500 transition-all flex items-center justify-center gap-2 font-bold"
                        >
                            <Plus size={20} />
                            Add Question
                        </button>
                    </div>
                )}
            </div>

            {/* Payment Modal */}
            <AnimatePresence>
                {showPayment && !isPaid && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center px-4">
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowPayment(false)}
                            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[2.5rem] p-8 relative overflow-hidden shadow-2xl"
                        >
                            <div className="absolute top-0 right-0 p-6 opacity-10">
                                <CreditCard size={120} className="rotate-12" />
                            </div>
                            
                            <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2 italic uppercase">Unlock Public Link</h3>
                            <p className="text-slate-500 dark:text-slate-400 mb-8">Maintain your quiz on our secure cloud with encrypted sharing.</p>
                            
                            <div className="bg-slate-50 dark:bg-black/20 p-6 rounded-3xl border border-slate-100 dark:border-white/5 mb-8">
                                <div className="flex justify-between items-center mb-4">
                                    <span className="text-slate-500 dark:text-slate-400">Hosting Fee</span>
                                    <span className="text-2xl font-bold dark:text-white">৳ 50.00</span>
                                </div>
                                <div className="space-y-3">
                                    {['Secure Proctoring', 'Unlimited Students', 'Direct Link Share'].map((f, i) => (
                                        <div key={i} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                                            <CheckCircle2 size={16} className="text-green-500" />
                                            {f}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <button 
                                onClick={simulatePayment}
                                className="w-full bg-cyan-600 hover:bg-cyan-700 text-white py-4 rounded-2xl font-bold text-lg shadow-xl shadow-cyan-500/20 active:scale-95 transition-all flex items-center justify-center gap-3 overflow-hidden relative group"
                            >
                                <span className="relative z-10">Confirm & Pay</span>
                                <CreditCard className="relative z-10 group-hover:translate-x-1 transition-transform" />
                                <motion.div 
                                    className="absolute inset-0 bg-white/20 translate-x-[-100%]"
                                    animate={{ translateX: '100%' }}
                                    transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                                />
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

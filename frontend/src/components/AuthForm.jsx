import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { deriveKey } from '../utils/crypto';
import api from '../api/axios';
import { Lock, User, KeyRound, ShieldAlert, ShieldCheck, ArrowRight, Loader2 } from 'lucide-react';
import zxcvbn from 'zxcvbn';

export default function AuthForm() {
    const { login } = useContext(AuthContext);
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({ username: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [strength, setStrength] = useState({ score: 0, warning: '' });

    useEffect(() => {
        if (!isLogin && formData.password) {
            const result = zxcvbn(formData.password);
            setStrength({ score: result.score, warning: result.feedback.warning });
        }
    }, [formData.password, isLogin]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const endpoint = isLogin ? '/auth/login' : '/auth/signup';
            // We pass the master password to auth (with TLS) so server can bcrypt and verify it.
            const response = await api.post(endpoint, {
                username: formData.username,
                password: formData.password
            });

            const { token } = response.data;

            // Immediately derive the client-side encryption key using the master password
            const derivedKey = await deriveKey(formData.password, formData.username);

            // Log into application context with both the JWT and the in-memory crypto key
            login(token, derivedKey);
            
        } catch (err) {
            setError(err.response?.data?.error || 'Authentication failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    const getStrengthColor = (score) => {
        if(score === 0) return 'bg-red-500';
        if(score === 1) return 'bg-orange-500';
        if(score === 2) return 'bg-yellow-500';
        if(score === 3) return 'bg-blue-500';
        return 'bg-emerald-500';
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-4 relative overflow-hidden">
            {/* Decorative background blurs */}
            <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none"></div>
            <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-emerald-600/10 rounded-full blur-[100px] pointer-events-none"></div>

            <div className="w-full max-w-md bg-slate-900/60 backdrop-blur-2xl p-8 rounded-3xl border border-slate-700/50 shadow-[0_0_40px_-10px_rgba(0,0,0,0.5)] relative z-10 transition-all">
                <div className="relative text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-500 shadow-lg shadow-indigo-500/30 mb-4 ring-1 ring-white/20">
                        <Lock size={32} className="text-white" />
                    </div>
                    <h2 className="text-3xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                        Lockr
                    </h2>
                    <p className="text-slate-400 mt-2 text-sm font-medium tracking-wide">
                        Zero-Knowledge Architecture
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    {error && (
                        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                            <ShieldAlert className="text-red-400 flex-shrink-0" size={20} />
                            <p className="text-sm text-red-200 leading-tight">{error}</p>
                        </div>
                    )}

                    <div className="space-y-4">
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <User className="h-5 w-5 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                            </div>
                            <input
                                type="text"
                                required
                                className="w-full bg-slate-950/50 border border-slate-700 rounded-xl py-3.5 pl-12 pr-4 text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all placeholder-slate-500 shadow-inner"
                                placeholder="Username"
                                value={formData.username}
                                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                            />
                        </div>

                        <div className="relative group flex flex-col gap-2">
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <KeyRound className="h-5 w-5 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                                </div>
                                <input
                                    type="password"
                                    required
                                    className="w-full bg-slate-950/50 border border-slate-700 rounded-xl py-3.5 pl-12 pr-4 text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all placeholder-slate-500 shadow-inner"
                                    placeholder="Master Password"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                />
                            </div>
                            
                            {!isLogin && formData.password && (
                                <div className="space-y-1.5 px-1 animate-in fade-in">
                                    <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden flex gap-1 items-center">
                                        {[1,2,3,4].map((level) => (
                                            <div 
                                                key={level} 
                                                className={`h-full flex-1 transition-all duration-300 ${strength.score >= level ? getStrengthColor(strength.score) : 'bg-transparent'}`} 
                                            />
                                        ))}
                                    </div>
                                    <div className="flex items-center justify-between text-[11px] font-semibold tracking-wide uppercase">
                                        <span className={strength.score > 2 ? 'text-emerald-400' : 'text-slate-500'}>
                                            {['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'][strength.score]}
                                        </span>
                                        {strength.warning && <span className="text-orange-400 lowercase normal-case">{strength.warning}</span>}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading || (!isLogin && strength.score < 2 && formData.password.length > 0)}
                        className="w-full relative overflow-hidden group bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3.5 px-4 rounded-xl transition-all shadow-[0_0_20px_rgba(99,102,241,0.3)] active:scale-[0.98]"
                    >
                        <span className="flex justify-center items-center gap-2 relative z-10">
                            {loading ? <Loader2 className="animate-spin" size={20} /> : (isLogin ? 'Unlock Vault' : 'Initialize Vault')}
                            {!loading && <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />}
                        </span>
                    </button>
                    
                    <div className="text-center mt-6">
                        <p className="text-sm text-slate-400">
                            {isLogin ? "New to Lockr?" : "Already have a vault?"}{' '}
                            <button
                                type="button"
                                onClick={() => { setIsLogin(!isLogin); setError(''); setFormData({...formData, password: ''}); }}
                                className="text-indigo-400 font-semibold hover:text-indigo-300 transition-colors focus:outline-none"
                            >
                                {isLogin ? 'Create one now' : 'Access it here'}
                            </button>
                        </p>
                    </div>
                </form>
            </div>
            
            <div className="absolute bottom-8 flex mx-auto items-center justify-center w-full pointer-events-none">
                <div className="flex items-center gap-2 text-slate-500 text-sm bg-slate-900/50 px-4 py-2 rounded-full border border-slate-800/50 backdrop-blur-md">
                    <ShieldCheck size={16} className="text-emerald-500/70" />
                    <span>In-memory master key derivation prevents data leaks.</span>
                </div>
            </div>
        </div>
    );
}

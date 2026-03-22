import React, { useState, useEffect } from 'react';
import { RefreshCw, Copy, Check } from 'lucide-react';

export default function PasswordGenerator({ onSelect }) {
    const [password, setPassword] = useState('');
    const [copied, setCopied] = useState(false);

    const generate = () => {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+~`|}{[]:;?><,./-=';
        const array = new Uint32Array(16);
        window.crypto.getRandomValues(array);
        let pass = '';
        for (let i = 0; i < 16; i++) {
            pass += chars[array[i] % chars.length];
        }
        setPassword(pass);
        setCopied(false);
    };

    // Auto-generate on mount
    useEffect(() => {
        generate();
    }, []);

    const handleCopy = () => {
        navigator.clipboard.writeText(password);
        setCopied(true);
        if(onSelect) onSelect(password);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-700/50 mt-4 backdrop-blur-sm">
            <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-medium text-slate-300">Secure Password Generator</span>
                <button type="button" onClick={generate} className="text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1.5 text-sm">
                    <RefreshCw size={14} className="hover:rotate-180 transition-transform duration-500" /> Generate
                </button>
            </div>
            {password && (
                <div className="flex items-center gap-2 bg-slate-950/80 p-2.5 rounded-lg border border-slate-700 shadow-inner">
                    <code className="text-emerald-400 flex-1 px-2 font-mono break-all text-sm tracking-wide">{password}</code>
                    <button type="button" onClick={handleCopy} className="p-2 text-slate-400 hover:text-emerald-400 hover:bg-slate-800 rounded-md transition-all active:scale-95">
                        {copied ? <Check size={18} className="text-emerald-400" /> : <Copy size={18} />}
                    </button>
                </div>
            )}
        </div>
    );
}

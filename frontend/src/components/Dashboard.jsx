import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../api/axios';
import { encryptData, decryptData } from '../utils/crypto';
import PasswordGenerator from './PasswordGenerator';
import { Shield, LogOut, Plus, Search, Eye, EyeOff, Trash2, ExternalLink, Key, Loader2, Globe } from 'lucide-react';

export default function Dashboard() {
    const { logout, masterKey } = useContext(AuthContext);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    // Form state
    const [siteName, setSiteName] = useState('');
    const [siteUrl, setSiteUrl] = useState('');
    const [usernameEmail, setUsernameEmail] = useState('');
    const [password, setPassword] = useState('');
    const [saving, setSaving] = useState(false);

    // Visible passwords map
    const [visiblePasses, setVisiblePasses] = useState({});

    useEffect(() => {
        fetchItems();
    }, []);

    const fetchItems = async () => {
        setLoading(true);
        try {
            const res = await api.get('/vault');
            const decryptedItems = await Promise.all(res.data.map(async (item) => {
                const plaintext_password = await decryptData(item.encrypted_data, item.iv, masterKey);
                return { ...item, plaintext_password };
            }));
            setItems(decryptedItems);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleAddItem = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const { encrypted_data, iv, tag } = await encryptData(password, masterKey);
            
            const payload = {
                site_name: siteName,
                site_url: siteUrl,
                username_email: usernameEmail,
                encrypted_data,
                iv,
                tag
            };

            const res = await api.post('/vault', payload);
            
            // Add to local state (push to top)
            setItems([{ ...res.data, plaintext_password: password }, ...items]);
            
            // Reset form
            setSiteName('');
            setSiteUrl('');
            setUsernameEmail('');
            setPassword('');
            setShowAddForm(false);
        } catch (err) {
            console.error(err);
            alert('Failed to save vault item');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if(!window.confirm('Delete this from your vault permanently?')) return;
        try {
            await api.delete(`/vault/${id}`);
            setItems(items.filter(i => i.id !== id));
            // Remove from visible passes if present
            if(visiblePasses[id]) {
                const newVis = {...visiblePasses};
                delete newVis[id];
                setVisiblePasses(newVis);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const toggleVisibility = (id) => {
        setVisiblePasses(prev => ({ ...prev, [id]: !prev[id] }));
    };

    const filteredItems = items.filter(item => 
        item.site_name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
        item.username_email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-slate-950 flex flex-col relative overflow-hidden">
            {/* Nav */}
            <nav className="border-b border-slate-800 bg-slate-900/60 sticky top-0 z-40 backdrop-blur-xl">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 ring-1 ring-white/10">
                            <Shield size={20} className="text-white" />
                        </div>
                        <span className="text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">Lockr Engine</span>
                    </div>
                    
                    <button onClick={logout} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800/80 transition-all rounded-lg active:scale-95">
                        <LogOut size={16} /> Logout
                    </button>
                </div>
            </nav>

            <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
                {/* Header Controls */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                    <div className="relative flex-1 max-w-md group">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5 group-focus-within:text-indigo-400 transition-colors" />
                        <input 
                            type="text" 
                            placeholder="Search stored credentials..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-11 pr-4 py-3 bg-slate-900/50 border border-slate-700/80 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 text-slate-100 placeholder-slate-500 transition-all shadow-inner backdrop-blur-md"
                        />
                    </div>
                    <button 
                        onClick={() => setShowAddForm(!showAddForm)}
                        className={`flex items-center justify-center gap-2 px-6 py-3 rounded-2xl font-semibold transition-all shadow-lg active:scale-95 ${showAddForm ? 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700' : 'bg-indigo-500 hover:bg-indigo-600 text-white shadow-indigo-500/20'}`}
                    >
                        {showAddForm ? 'Cancel' : <><Plus size={18} /> New Item</>}
                    </button>
                </div>

                {/* Add Form Widget */}
                {showAddForm && (
                    <div className="bg-slate-900/80 border border-slate-700/80 p-6 md:p-8 rounded-3xl mb-10 backdrop-blur-xl shadow-2xl animate-in slide-in-from-top-4 fade-in duration-300 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-[80px]"></div>
                        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                            <Shield className="text-indigo-400" size={24} /> Add Secure Credential
                        </h3>
                        <form onSubmit={handleAddItem} className="space-y-5 relative">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider pl-1">Site / App Name *</label>
                                    <input required type="text" value={siteName} onChange={e=>setSiteName(e.target.value)} className="w-full bg-slate-950/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 transition-colors shadow-inner" placeholder="e.g., Netflix" />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider pl-1">Website URL</label>
                                    <div className="relative">
                                        <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
                                        <input type="url" value={siteUrl} onChange={e=>setSiteUrl(e.target.value)} className="w-full bg-slate-950/50 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-white focus:outline-none focus:border-indigo-500 transition-colors shadow-inner" placeholder="https://netflix.com" />
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider pl-1">Username / Email *</label>
                                    <input required type="text" value={usernameEmail} onChange={e=>setUsernameEmail(e.target.value)} className="w-full bg-slate-950/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 transition-colors shadow-inner" placeholder="user@example.com" />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider pl-1">Password *</label>
                                    <div className="relative">
                                        <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-500/50 w-4 h-4" />
                                        <input required type="text" value={password} onChange={e=>setPassword(e.target.value)} className="w-full bg-slate-950 border border-emerald-900/30 rounded-xl pl-10 pr-4 py-3 text-emerald-400 focus:outline-none focus:border-emerald-500 transition-colors shadow-inner font-mono tracking-wide" placeholder="..." />
                                    </div>
                                </div>
                            </div>
                            
                            <PasswordGenerator onSelect={(pwd) => setPassword(pwd)} />

                            <div className="flex justify-end pt-4 mt-4 border-t border-slate-800">
                                <button disabled={saving} type="submit" className="bg-emerald-500 hover:bg-emerald-600 text-white px-8 py-3 rounded-xl font-semibold transition-all disabled:opacity-50 flex items-center gap-2 active:scale-95 shadow-lg shadow-emerald-500/20">
                                    {saving && <Loader2 size={18} className="animate-spin" />}
                                    {saving ? 'Encrypting & Committing...' : 'Commit to Vault'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Vault Grid */}
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1,2,3,4,5,6].map(i => <div key={i} className="h-44 bg-slate-900/50 rounded-3xl animate-pulse"></div>)}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredItems.map(item => (
                            <div key={item.id} className="bg-slate-900/40 backdrop-blur-sm border border-slate-800 hover:border-indigo-500/50 p-6 rounded-3xl transition-all duration-300 group relative overflow-hidden shadow-sm hover:shadow-indigo-500/10">
                                <div className="absolute top-0 left-0 w-1.5 h-full bg-indigo-500/30 group-hover:bg-indigo-500 transition-colors"></div>
                                <div className="flex justify-between items-start mb-5 pl-2 relative z-10">
                                    <div className="overflow-hidden">
                                        <h4 className="text-xl font-bold text-slate-100 truncate">{item.site_name}</h4>
                                        {item.site_url && (
                                            <a href={item.site_url} target="_blank" rel="noopener noreferrer" className="text-sm text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 mt-1 font-medium truncate inline-flex w-fit max-w-full">
                                                {new URL(item.site_url.startsWith('http') ? item.site_url : `https://${item.site_url}`).hostname} <ExternalLink size={12} className="flex-shrink-0" />
                                            </a>
                                        )}
                                    </div>
                                    <button onClick={() => handleDelete(item.id)} className="p-2 text-slate-600 hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-colors flex-shrink-0" title="Delete">
                                        <Trash2 size={18} />
                                    </button>
                                </div>

                                <div className="space-y-3 pl-2 relative z-10">
                                    <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                                        <div className="text-[10px] uppercase font-bold text-slate-500 mb-1 tracking-wider">Username / Email</div>
                                        <div className="text-sm text-slate-300 font-medium select-all truncate">{item.username_email}</div>
                                    </div>
                                    <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 flex justify-between items-center gap-3 group/pass">
                                        <div className="flex-1 overflow-hidden">
                                            <div className="text-[10px] uppercase font-bold text-slate-500 mb-1 tracking-wider flex items-center gap-1">
                                                <Key size={10}/> Password
                                            </div>
                                            <div className="text-sm font-mono text-emerald-400 truncate select-all h-[20px] flex items-center">
                                                {visiblePasses[item.id] ? item.plaintext_password : <span className="text-slate-500">••••••••••••••••</span>}
                                            </div>
                                        </div>
                                        <button onClick={() => toggleVisibility(item.id)} className="p-2 text-slate-500 hover:text-indigo-400 hover:bg-indigo-500/10 bg-slate-900 rounded-lg transition-colors flex-shrink-0 focus:outline-none border border-slate-800 group-hover/pass:border-slate-700">
                                            {visiblePasses[item.id] ? <EyeOff size={16} /> : <Eye size={16} />}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                        {filteredItems.length === 0 && (
                            <div className="col-span-full py-20 text-center border-2 border-dashed border-slate-800 rounded-3xl bg-slate-900/20">
                                <div className="w-20 h-20 bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-5 border border-slate-800 shadow-inner">
                                    <Shield className="text-slate-500" size={40} />
                                </div>
                                <h3 className="text-xl font-semibold text-slate-300">Your vault is empty</h3>
                                <p className="text-slate-500 mt-2 max-w-sm mx-auto text-sm leading-relaxed">Add your first login credential securely. It will be encrypted locally before touching the cloud.</p>
                                <button onClick={() => setShowAddForm(true)} className="mt-6 text-indigo-400 hover:text-indigo-300 font-semibold px-4 py-2 hover:bg-slate-800 rounded-lg transition-colors inline-block">
                                    + Add Credential
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
}

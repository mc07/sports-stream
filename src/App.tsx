import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Calendar, 
  Trophy, 
  Users, 
  Search, 
  Bell, 
  Menu, 
  X, 
  ChevronRight, 
  Activity,
  Tv,
  Settings,
  LogOut,
  Flame,
  Clock,
  Lock,
  Plus,
  Trash2,
  Edit2,
  Save,
  ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { type Match } from './constants';
import { cn } from './lib/utils';

export default function App() {
  const [view, setView] = useState<'user' | 'admin-login' | 'admin-dashboard'>('user');
  const [activeTab, setActiveTab] = useState<'home' | 'live' | 'schedule' | 'leagues'>('home');
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [matches, setMatches] = useState<Match[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Admin State
  const [adminToken, setAdminToken] = useState<string | null>(localStorage.getItem('adminToken'));
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [editingMatch, setEditingMatch] = useState<Partial<Match> | null>(null);

  useEffect(() => {
    fetchMatches();
    if (adminToken && view === 'admin-login') {
      setView('admin-dashboard');
    }
  }, []);

  const fetchMatches = async () => {
    try {
      const res = await fetch('/api/matches');
      const data = await res.json();
      setMatches(data);
    } catch (err) {
      console.error("Failed to fetch matches", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm)
      });
      const data = await res.json();
      if (data.success) {
        setAdminToken(data.token);
        localStorage.setItem('adminToken', data.token);
        setView('admin-dashboard');
      } else {
        setLoginError(data.message);
      }
    } catch (err) {
      setLoginError('Login failed. Please try again.');
    }
  };

  const handleLogout = () => {
    setAdminToken(null);
    localStorage.removeItem('adminToken');
    setView('user');
  };

  const handleSaveMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMatch) return;
    try {
      const res = await fetch('/api/matches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingMatch)
      });
      if (res.ok) {
        setEditingMatch(null);
        fetchMatches();
      }
    } catch (err) {
      console.error("Failed to save match", err);
    }
  };

  const handleDeleteMatch = async (id: string) => {
    if (!confirm('Are you sure you want to delete this match?')) return;
    try {
      const res = await fetch(`/api/matches/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchMatches();
      }
    } catch (err) {
      console.error("Failed to delete match", err);
    }
  };

  const liveMatches = matches.filter(m => m.status === 'live');
  const upcomingMatches = matches.filter(m => m.status === 'upcoming');

  const cleanEmbedCode = (code: string) => {
    if (!code) return '';
    // Remove sandbox attribute from iframe tags
    return code.replace(/<iframe([^>]*)\ssandbox="[^"]*"([^>]*)>/gi, '<iframe$1$2>')
               .replace(/<iframe([^>]*)\ssandbox='[^']*'([^>]*)>/gi, '<iframe$1$2>')
               .replace(/<iframe([^>]*)\ssandbox\s([^>]*)>/gi, '<iframe$1$2>');
  };

  const handleMatchClick = (match: Match) => {
    setSelectedMatch(match);
    setActiveTab('live');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (view === 'admin-login') {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md bg-[#0A0A0A] border border-white/10 rounded-3xl p-10 shadow-2xl"
        >
          <div className="flex flex-col items-center mb-10">
            <div className="w-16 h-16 bg-emerald-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-emerald-500/20">
              <Lock className="text-black w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">Admin CMS Login</h1>
            <p className="text-white/40 text-sm mt-2">Enter your credentials to manage streams</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-2">Username</label>
              <input 
                type="text" 
                required
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm focus:outline-none focus:border-emerald-500/50 transition-colors"
                value={loginForm.username}
                onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-2">Password</label>
              <input 
                type="password" 
                required
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm focus:outline-none focus:border-emerald-500/50 transition-colors"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
              />
            </div>
            {loginError && <p className="text-red-500 text-xs font-medium">{loginError}</p>}
            <button 
              type="submit"
              className="w-full py-4 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-2xl transition-all shadow-lg shadow-emerald-500/20"
            >
              Sign In
            </button>
            <button 
              type="button"
              onClick={() => setView('user')}
              className="w-full py-4 bg-white/5 hover:bg-white/10 text-white/60 font-bold rounded-2xl transition-all"
            >
              Back to Site
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  if (view === 'admin-dashboard') {
    return (
      <div className="min-h-screen bg-[#050505] text-white">
        <header className="sticky top-0 z-40 bg-[#0A0A0A]/80 backdrop-blur-xl border-b border-white/5 px-8 py-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center">
              <Activity className="text-black w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">CMS Dashboard</h1>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setEditingMatch({ id: '', sport: 'Football', status: 'upcoming', homeTeam: '', awayTeam: '', league: '', thumbnail: 'https://picsum.photos/seed/new/800/450', embedCode: '' })}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-500 text-black font-bold rounded-xl hover:bg-emerald-400 transition-all"
            >
              <Plus size={18} />
              Add Match
            </button>
            <button 
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-white/60 font-bold rounded-xl transition-all"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </header>

        <main className="p-8 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 gap-6">
            {matches.map((match) => (
              <div key={match.id} className="bg-[#0A0A0A] border border-white/5 rounded-3xl p-6 flex items-center justify-between gap-6 hover:bg-white/5 transition-colors">
                <div className="flex items-center gap-6">
                  <img src={match.thumbnail} className="w-24 h-16 object-cover rounded-xl border border-white/10" alt="Thumb" referrerPolicy="no-referrer" />
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={cn(
                        "px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest",
                        match.status === 'live' ? "bg-red-500/20 text-red-500" : "bg-emerald-500/20 text-emerald-500"
                      )}>
                        {match.status}
                      </span>
                      <span className="text-xs text-white/30 font-bold uppercase tracking-widest">{match.league}</span>
                    </div>
                    <h3 className="text-lg font-bold">{match.homeTeam} vs {match.awayTeam}</h3>
                    {match.embedCode && <p className="text-xs text-emerald-500 mt-1 flex items-center gap-1"><ExternalLink size={12} /> Embed code active</p>}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setEditingMatch(match)}
                    className="p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all text-white/60 hover:text-white"
                  >
                    <Edit2 size={20} />
                  </button>
                  <button 
                    onClick={() => handleDeleteMatch(match.id)}
                    className="p-3 bg-red-500/10 hover:bg-red-500/20 rounded-xl transition-all text-red-500"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </main>

        <AnimatePresence>
          {editingMatch && (
            <>
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setEditingMatch(null)}
                className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
              />
              <motion.div 
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 50 }}
                className="fixed inset-x-6 top-10 bottom-10 lg:inset-x-auto lg:right-10 lg:w-[500px] bg-[#0A0A0A] border border-white/10 rounded-3xl z-[60] p-8 overflow-y-auto shadow-2xl"
              >
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-bold">{editingMatch.id ? 'Edit Match' : 'New Match'}</h2>
                  <button onClick={() => setEditingMatch(null)} className="p-2 hover:bg-white/5 rounded-lg">
                    <X size={24} />
                  </button>
                </div>

                <form onSubmit={handleSaveMatch} className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-2">Sport</label>
                      <select 
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-emerald-500/50"
                        value={editingMatch.sport || 'Football'}
                        onChange={(e) => setEditingMatch({ ...editingMatch, sport: e.target.value as any })}
                      >
                        <option value="Football">Football</option>
                        <option value="Basketball">Basketball</option>
                        <option value="Formula 1">Formula 1</option>
                        <option value="Tennis">Tennis</option>
                        <option value="UFC">UFC</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-2">Status</label>
                      <select 
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-emerald-500/50"
                        value={editingMatch.status || 'upcoming'}
                        onChange={(e) => setEditingMatch({ ...editingMatch, status: e.target.value as any })}
                      >
                        <option value="live">Live</option>
                        <option value="upcoming">Upcoming</option>
                        <option value="finished">Finished</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-2">Home Team</label>
                      <input 
                        type="text" 
                        required
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-emerald-500/50"
                        value={editingMatch.homeTeam || ''}
                        onChange={(e) => setEditingMatch({ ...editingMatch, homeTeam: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-2">Away Team</label>
                      <input 
                        type="text" 
                        required
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-emerald-500/50"
                        value={editingMatch.awayTeam || ''}
                        onChange={(e) => setEditingMatch({ ...editingMatch, awayTeam: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-2">League / Event Name</label>
                    <input 
                      type="text" 
                      required
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-emerald-500/50"
                      value={editingMatch.league || ''}
                      onChange={(e) => setEditingMatch({ ...editingMatch, league: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-2">Thumbnail URL</label>
                    <input 
                      type="text" 
                      required
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-emerald-500/50"
                      value={editingMatch.thumbnail || ''}
                      onChange={(e) => setEditingMatch({ ...editingMatch, thumbnail: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-2">Start Time / Schedule</label>
                    <input 
                      type="text" 
                      required
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-emerald-500/50"
                      value={editingMatch.startTime || ''}
                      onChange={(e) => setEditingMatch({ ...editingMatch, startTime: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-2">Stream Embed Code (HTML)</label>
                    <textarea 
                      rows={4}
                      placeholder="<iframe src='...' />"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-emerald-500/50 font-mono"
                      value={editingMatch.embedCode || ''}
                      onChange={(e) => setEditingMatch({ ...editingMatch, embedCode: e.target.value })}
                    />
                    <p className="text-[10px] text-white/20 mt-2 italic">Paste the iframe or video embed code from your streaming provider.</p>
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-4 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-2xl transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
                  >
                    <Save size={20} />
                    Save Match
                  </button>
                </form>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-emerald-500/30">
      {/* Sidebar - Desktop */}
      <aside className="fixed left-0 top-0 bottom-0 w-64 bg-[#0A0A0A] border-r border-white/5 hidden lg:flex flex-col z-50">
        <div className="p-8">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Activity className="text-black w-6 h-6" />
            </div>
            <span className="text-xl font-bold tracking-tight">VELOCITY</span>
          </div>

          <nav className="space-y-2">
            <NavItem 
              icon={<Tv size={20} />} 
              label="Home" 
              active={activeTab === 'home'} 
              onClick={() => setActiveTab('home')} 
            />
            <NavItem 
              icon={<Play size={20} />} 
              label="Live Now" 
              active={activeTab === 'live'} 
              onClick={() => setActiveTab('live')} 
            />
            <NavItem 
              icon={<Calendar size={20} />} 
              label="Schedule" 
              active={activeTab === 'schedule'} 
              onClick={() => setActiveTab('schedule')} 
            />
            <NavItem 
              icon={<Trophy size={20} />} 
              label="Leagues" 
              active={activeTab === 'leagues'} 
              onClick={() => setActiveTab('leagues')} 
            />
          </nav>

          <div className="mt-12">
            <h3 className="text-xs font-semibold text-white/30 uppercase tracking-widest mb-4 px-4">My Teams</h3>
            <div className="space-y-2">
              <TeamItem name="Real Madrid" logo="https://picsum.photos/seed/rm/40/40" />
              <TeamItem name="LA Lakers" logo="https://picsum.photos/seed/lal/40/40" />
              <TeamItem name="Ferrari F1" logo="https://picsum.photos/seed/fer/40/40" />
            </div>
          </div>
        </div>

        <div className="mt-auto p-8 border-t border-white/5">
          <div className="flex items-center gap-4 mb-6">
            <img src="https://picsum.photos/seed/user/80/80" className="w-10 h-10 rounded-full border border-white/10" alt="User" referrerPolicy="no-referrer" />
            <div>
              <p className="text-sm font-medium">Alex Rivera</p>
              <p className="text-xs text-white/40">Premium Plan</p>
            </div>
          </div>
          <button 
            onClick={() => setView('admin-login')}
            className="flex items-center gap-3 text-white/40 hover:text-white transition-colors text-sm w-full"
          >
            <Settings size={18} />
            <span>CMS Admin</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className={cn(
        "transition-all duration-300",
        "lg:ml-64 min-h-screen pb-20"
      )}>
        {/* Header */}
        <header className="sticky top-0 z-40 bg-[#050505]/80 backdrop-blur-xl border-b border-white/5 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4 lg:hidden">
            <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 hover:bg-white/5 rounded-lg">
              <Menu size={24} />
            </button>
            <span className="text-lg font-bold tracking-tight">VELOCITY</span>
          </div>

          <div className="relative max-w-md w-full hidden md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Search matches, teams, or players..." 
              className="w-full bg-white/5 border border-white/10 rounded-full py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-emerald-500/50 transition-colors"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-4">
            <button className="relative p-2 hover:bg-white/5 rounded-full transition-colors">
              <Bell size={20} className="text-white/70" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-emerald-500 rounded-full border-2 border-[#050505]"></span>
            </button>
            <button className="hidden sm:block px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-sm rounded-full transition-all shadow-lg shadow-emerald-500/20">
              Upgrade to Pro
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="p-6 lg:p-10 max-w-7xl mx-auto">
          {isLoading ? (
            <div className="h-[60vh] flex items-center justify-center">
              <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin"></div>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {activeTab === 'home' && (
                <motion.div 
                  key="home"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-12"
                >
                  {/* Hero Section */}
                  {matches.length > 0 && (
                    <section className="relative h-[400px] lg:h-[500px] rounded-3xl overflow-hidden group">
                      <img 
                        src={matches[0].thumbnail} 
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                        alt="Hero"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/40 to-transparent"></div>
                      <div className="absolute bottom-0 left-0 p-8 lg:p-12 w-full max-w-2xl">
                        <div className="flex items-center gap-3 mb-4">
                          <span className="px-3 py-1 bg-red-500 text-white text-[10px] font-bold uppercase tracking-widest rounded-full flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></span>
                            {matches[0].status === 'live' ? 'Live Now' : 'Upcoming'}
                          </span>
                          <span className="text-white/60 text-xs font-medium uppercase tracking-widest">{matches[0].league}</span>
                        </div>
                        <h1 className="text-4xl lg:text-6xl font-bold mb-6 tracking-tight leading-tight italic serif">
                          {matches[0].homeTeam} <span className="text-emerald-500">vs</span> {matches[0].awayTeam}
                        </h1>
                        <div className="flex items-center gap-4">
                          <button 
                            onClick={() => handleMatchClick(matches[0])}
                            className="flex items-center gap-2 px-8 py-4 bg-white text-black font-bold rounded-2xl hover:bg-emerald-500 transition-all transform hover:-translate-y-1"
                          >
                            <Play fill="currentColor" size={20} />
                            Watch Now
                          </button>
                          <button className="flex items-center gap-2 px-6 py-4 bg-white/10 backdrop-blur-md border border-white/10 font-bold rounded-2xl hover:bg-white/20 transition-all">
                            Match Details
                          </button>
                        </div>
                      </div>
                    </section>
                  )}

                  {/* Live Matches Grid */}
                  <section>
                    <div className="flex items-center justify-between mb-8">
                      <h2 className="text-2xl font-bold flex items-center gap-3">
                        <Flame className="text-orange-500" />
                        Live Matches
                      </h2>
                      <button className="text-emerald-500 text-sm font-semibold flex items-center gap-1 hover:gap-2 transition-all">
                        View All <ChevronRight size={16} />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {liveMatches.map((match) => (
                        <MatchCard key={match.id} match={match} onClick={() => handleMatchClick(match)} />
                      ))}
                      {liveMatches.length === 0 && <p className="text-white/40 col-span-full py-10 text-center bg-white/5 rounded-3xl border border-white/5 border-dashed">No matches currently live.</p>}
                    </div>
                  </section>

                  {/* Upcoming Schedule */}
                  <section>
                    <div className="flex items-center justify-between mb-8">
                      <h2 className="text-2xl font-bold flex items-center gap-3">
                        <Clock className="text-emerald-500" />
                        Upcoming Events
                      </h2>
                    </div>
                    <div className="bg-[#0A0A0A] rounded-3xl border border-white/5 overflow-hidden">
                      {upcomingMatches.map((match, idx) => (
                        <div 
                          key={match.id} 
                          className={cn(
                            "p-6 flex flex-col sm:flex-row items-center justify-between gap-6 hover:bg-white/5 transition-colors cursor-pointer",
                            idx !== upcomingMatches.length - 1 && "border-bottom border-white/5"
                          )}
                        >
                          <div className="flex items-center gap-6 w-full sm:w-auto">
                            <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center shrink-0">
                              <Calendar size={20} className="text-white/40" />
                            </div>
                            <div>
                              <p className="text-xs text-white/40 font-medium uppercase tracking-widest mb-1">{match.league}</p>
                              <p className="font-bold text-lg">{match.homeTeam} vs {match.awayTeam}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-8 w-full sm:w-auto justify-between sm:justify-end">
                            <div className="text-right">
                              <p className="text-sm font-bold text-emerald-500">{match.startTime}</p>
                              <p className="text-xs text-white/40">Set Reminder</p>
                            </div>
                            <button className="p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all">
                              <ChevronRight size={20} />
                            </button>
                          </div>
                        </div>
                      ))}
                      {upcomingMatches.length === 0 && <p className="text-white/40 py-10 text-center">No upcoming events scheduled.</p>}
                    </div>
                  </section>
                </motion.div>
              )}

              {activeTab === 'live' && (
                <motion.div 
                  key="live"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-8"
                >
                  {/* Video Player Area */}
                  <div className="aspect-video bg-black rounded-3xl overflow-hidden relative group border border-white/10 shadow-2xl">
                    {selectedMatch ? (
                      selectedMatch.embedCode ? (
                        <div className="w-full h-full" dangerouslySetInnerHTML={{ __html: cleanEmbedCode(selectedMatch.embedCode) }} />
                      ) : (
                        <>
                          <img 
                            src={selectedMatch.thumbnail} 
                            className="w-full h-full object-cover opacity-40 blur-sm" 
                            alt="Stream Background"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6">
                            <div className="w-24 h-24 bg-emerald-500 rounded-full flex items-center justify-center mb-6 shadow-2xl shadow-emerald-500/40 animate-pulse cursor-pointer">
                              <Play fill="black" size={40} className="ml-2" />
                            </div>
                            <h2 className="text-3xl font-bold mb-2">{selectedMatch.homeTeam} vs {selectedMatch.awayTeam}</h2>
                            <p className="text-white/60 mb-8 max-w-md">Streaming live in 4K Ultra HD with spatial audio. Enjoy the game!</p>
                            
                            <div className="flex items-center gap-6">
                              <div className="flex items-center gap-2 bg-red-500 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest">
                                <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
                                Live
                              </div>
                              <div className="flex items-center gap-2 text-white/60 text-sm">
                                <Users size={18} />
                                {selectedMatch.viewerCount || '0'} watching
                              </div>
                            </div>
                          </div>
                        </>
                      )
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6">
                        <Tv size={64} className="text-white/10 mb-6" />
                        <h2 className="text-2xl font-bold mb-2">Select a match to start watching</h2>
                        <p className="text-white/40">Choose from the live matches below</p>
                      </div>
                    )}
                  </div>

                  {/* Live Chat / Stats Sidebar (Simulated) */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-8">
                      <div className="flex items-center justify-between">
                        <div>
                          <h1 className="text-3xl font-bold mb-2">
                            {selectedMatch ? `${selectedMatch.homeTeam} vs ${selectedMatch.awayTeam}` : 'Featured Live Stream'}
                          </h1>
                          <p className="text-white/40">{selectedMatch?.league || 'Select a match'}</p>
                        </div>
                        <div className="flex gap-2">
                          <button className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl transition-all border border-white/5">
                            <Bell size={20} />
                          </button>
                          <button className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl transition-all border border-white/5">
                            <Activity size={20} />
                          </button>
                        </div>
                      </div>
                      
                      <div className="bg-[#0A0A0A] rounded-3xl p-8 border border-white/5">
                        <h3 className="text-lg font-bold mb-6">Match Stats</h3>
                        <div className="space-y-6">
                          <StatBar label="Possession" home={54} away={46} />
                          <StatBar label="Shots on Target" home={8} away={5} />
                          <StatBar label="Corners" home={6} away={3} />
                          <StatBar label="Fouls" home={12} away={15} />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-8">
                      <div className="bg-[#0A0A0A] rounded-3xl p-6 border border-white/5 h-[500px] flex flex-col">
                        <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                          <Users size={20} className="text-emerald-500" />
                          Live Chat
                        </h3>
                        <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                          <ChatMessage user="Marco" text="What a goal by Vinicius! 🚀" time="20:12" />
                          <ChatMessage user="Sarah" text="City is dominating possession though." time="20:13" />
                          <ChatMessage user="James" text="Ref is blind today smh" time="20:15" />
                          <ChatMessage user="Elena" text="Hala Madrid! ⚪️⚪️" time="20:16" />
                          <ChatMessage user="Kevin" text="Lakers game starting soon too!" time="20:18" />
                        </div>
                        <div className="mt-6 pt-6 border-t border-white/5">
                          <input 
                            type="text" 
                            placeholder="Say something..." 
                            className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 px-4 text-sm focus:outline-none focus:border-emerald-500/50"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>
      </main>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] lg:hidden"
            />
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed left-0 top-0 bottom-0 w-80 bg-[#0A0A0A] z-[70] p-8 lg:hidden"
            >
              <div className="flex items-center justify-between mb-12">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center">
                    <Activity className="text-black w-6 h-6" />
                  </div>
                  <span className="text-xl font-bold tracking-tight">VELOCITY</span>
                </div>
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 hover:bg-white/5 rounded-lg">
                  <X size={24} />
                </button>
              </div>

              <nav className="space-y-2">
                <NavItem 
                  icon={<Tv size={20} />} 
                  label="Home" 
                  active={activeTab === 'home'} 
                  onClick={() => { setActiveTab('home'); setIsMobileMenuOpen(false); }} 
                />
                <NavItem 
                  icon={<Play size={20} />} 
                  label="Live Now" 
                  active={activeTab === 'live'} 
                  onClick={() => { setActiveTab('live'); setIsMobileMenuOpen(false); }} 
                />
                <NavItem 
                  icon={<Calendar size={20} />} 
                  label="Schedule" 
                  active={activeTab === 'schedule'} 
                  onClick={() => { setActiveTab('schedule'); setIsMobileMenuOpen(false); }} 
                />
                <NavItem 
                  icon={<Trophy size={20} />} 
                  label="Leagues" 
                  active={activeTab === 'leagues'} 
                  onClick={() => { setActiveTab('leagues'); setIsMobileMenuOpen(false); }} 
                />
                <NavItem 
                  icon={<Lock size={20} />} 
                  label="CMS Admin" 
                  active={false} 
                  onClick={() => { setView('admin-login'); setIsMobileMenuOpen(false); }} 
                />
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function NavItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all group",
        active 
          ? "bg-emerald-500 text-black font-bold shadow-lg shadow-emerald-500/20" 
          : "text-white/40 hover:text-white hover:bg-white/5"
      )}
    >
      <span className={cn("transition-transform duration-300 group-hover:scale-110", active ? "text-black" : "text-white/40 group-hover:text-emerald-500")}>
        {icon}
      </span>
      <span className="text-sm tracking-wide">{label}</span>
      {active && <motion.div layoutId="nav-pill" className="ml-auto w-1.5 h-1.5 bg-black rounded-full" />}
    </button>
  );
}

function TeamItem({ name, logo }: { name: string, logo: string }) {
  return (
    <button className="w-full flex items-center gap-4 px-4 py-2 rounded-xl hover:bg-white/5 transition-colors group">
      <img src={logo} className="w-6 h-6 rounded-full grayscale group-hover:grayscale-0 transition-all" alt={name} referrerPolicy="no-referrer" />
      <span className="text-sm text-white/40 group-hover:text-white transition-colors">{name}</span>
    </button>
  );
}

function MatchCard({ match, onClick }: { match: Match, onClick: () => void }) {
  return (
    <motion.div 
      whileHover={{ y: -8 }}
      onClick={onClick}
      className="bg-[#0A0A0A] rounded-3xl border border-white/5 overflow-hidden cursor-pointer group shadow-xl hover:shadow-emerald-500/5 transition-all"
    >
      <div className="relative aspect-video overflow-hidden">
        <img 
          src={match.thumbnail} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
          alt={match.homeTeam}
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-4 left-4 flex gap-2">
          <span className="px-2.5 py-1 bg-red-500 text-white text-[10px] font-bold uppercase tracking-widest rounded-lg flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></span>
            {match.status}
          </span>
          <span className="px-2.5 py-1 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-widest rounded-lg flex items-center gap-1.5">
            <Users size={12} />
            {match.viewerCount || '0'}
          </span>
        </div>
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <div className="w-14 h-14 bg-emerald-500 rounded-full flex items-center justify-center shadow-2xl shadow-emerald-500/40 transform scale-75 group-hover:scale-100 transition-transform">
            <Play fill="black" size={24} className="ml-1" />
          </div>
        </div>
      </div>
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest">{match.league}</span>
          <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">{match.sport}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1 text-center">
            <p className="font-bold text-sm truncate">{match.homeTeam}</p>
          </div>
          <div className="flex flex-col items-center gap-1">
            <div className="bg-white/5 px-3 py-1 rounded-lg border border-white/5">
              <span className="font-mono text-lg font-bold tracking-tighter">
                {match.homeScore ?? '-'} : {match.awayScore ?? '-'}
              </span>
            </div>
            <span className="text-[10px] text-white/20 font-bold uppercase tracking-widest">Score</span>
          </div>
          <div className="flex-1 text-center">
            <p className="font-bold text-sm truncate">{match.awayTeam}</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function StatBar({ label, home, away }: { label: string, home: number, away: number }) {
  const total = home + away;
  const homePercent = (home / total) * 100;
  
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-white/40">
        <span>{home}</span>
        <span className="text-white">{label}</span>
        <span>{away}</span>
      </div>
      <div className="h-1.5 w-full bg-white/5 rounded-full flex overflow-hidden">
        <div style={{ width: `${homePercent}%` }} className="h-full bg-emerald-500 rounded-full"></div>
        <div className="h-full flex-1 bg-white/10"></div>
      </div>
    </div>
  );
}

function ChatMessage({ user, text, time }: { user: string, text: string, time: string }) {
  return (
    <div className="flex gap-3 group">
      <div className="w-8 h-8 rounded-full bg-white/5 shrink-0 flex items-center justify-center text-[10px] font-bold text-white/40 uppercase">
        {user[0]}
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-bold text-emerald-500">{user}</span>
          <span className="text-[10px] text-white/20">{time}</span>
        </div>
        <p className="text-sm text-white/70 leading-relaxed">{text}</p>
      </div>
    </div>
  );
}

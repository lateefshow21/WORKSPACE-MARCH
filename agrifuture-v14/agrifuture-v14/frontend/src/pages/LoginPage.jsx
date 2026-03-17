import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const ROLES = [
  { value: 'farmer',      label: 'Farmer',       icon: '👨‍🌾', desc: 'Sell produce, manage farm', color: 'green' },
  { value: 'buyer',       label: 'Buyer',         icon: '🛍️',  desc: 'Buy farm produce', color: 'blue' },
  { value: 'transporter', label: 'Transporter',   icon: '🚛',  desc: 'Deliver agricultural goods', color: 'amber' },
  { value: 'admin',       label: 'Administrator', icon: '🔑',  desc: 'Platform management', color: 'purple' },
];

export default function LoginPage() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { login } = useAuth();

  const [step,     setStep]     = useState('role');     // 'role' | 'credentials'
  const [role,     setRole]     = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  const from = location.state?.from || null;

  const ROLE_DASHBOARDS = {
    farmer: '/', buyer: '/buyer/dashboard',
    transporter: '/transporter/dashboard', admin: '/admin/dashboard',
  };

  const handleRoleSelect = (r) => {
    setRole(r);
    setStep('credentials');
    setError('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) return setError('Please enter email and password.');
    setLoading(true);
    setError('');
    try {
      const user = await login(email, password, role);
      const dest = from || ROLE_DASHBOARDS[user.role] || '/';
      navigate(dest, { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const selectedRole = ROLES.find(r => r.value === role);

  const colorMap = {
    green:  { ring: 'ring-green-400',  bg: 'bg-green-50 dark:bg-green-900/20', badge: 'bg-green-100 text-green-700',  btn: 'bg-green-600 hover:bg-green-700', border: 'border-green-400' },
    blue:   { ring: 'ring-blue-400',   bg: 'bg-blue-50 dark:bg-blue-900/20',   badge: 'bg-blue-100 text-blue-700',    btn: 'bg-blue-600 hover:bg-blue-700',   border: 'border-blue-400' },
    amber:  { ring: 'ring-amber-400',  bg: 'bg-amber-50 dark:bg-amber-900/20', badge: 'bg-amber-100 text-amber-700',  btn: 'bg-amber-600 hover:bg-amber-700', border: 'border-amber-400' },
    purple: { ring: 'ring-purple-400', bg: 'bg-purple-50 dark:bg-purple-900/20',badge:'bg-purple-100 text-purple-700',btn: 'bg-purple-600 hover:bg-purple-700',border: 'border-purple-400' },
  };

  const c = colorMap[selectedRole?.color || 'green'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-green-950 to-gray-900 flex items-center justify-center p-4">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-5" style={{backgroundImage:'radial-gradient(circle at 2px 2px, #fff 1px, transparent 0)',backgroundSize:'40px 40px'}}/>

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-2xl bg-green-500 flex items-center justify-center text-white text-2xl shadow-lg shadow-green-500/30">🌿</div>
            <div className="text-left">
              <h1 className="text-2xl font-black text-white">Agrifuture</h1>
              <p className="text-green-400 text-xs font-semibold tracking-widest">v13.0 · APEX EDITION</p>
            </div>
          </div>
          <p className="text-gray-400 text-sm">Nigeria's Smart Agricultural Platform</p>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl overflow-hidden">
          {/* ── STEP 1: Role Selection ─────────────────────────── */}
          {step === 'role' && (
            <div className="p-8">
              <h2 className="text-xl font-extrabold text-gray-900 dark:text-white mb-2">Welcome back</h2>
              <p className="text-gray-500 text-sm mb-6">Select your role to continue</p>

              <div className="space-y-3">
                {ROLES.map(r => {
                  const colors = colorMap[r.color];
                  return (
                    <button key={r.value} onClick={() => handleRoleSelect(r.value)}
                      className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 border-transparent hover:border-gray-200 dark:hover:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all group text-left`}>
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${colors.bg} shrink-0`}>{r.icon}</div>
                      <div className="flex-1">
                        <p className="font-extrabold text-gray-900 dark:text-white">{r.label}</p>
                        <p className="text-gray-500 text-xs">{r.desc}</p>
                      </div>
                      <span className="text-gray-300 group-hover:text-gray-500 transition text-xl">›</span>
                    </button>
                  );
                })}
              </div>

              <p className="text-center text-sm text-gray-500 mt-6">
                Don't have an account?{' '}
                <Link to="/signup" className="text-green-600 font-semibold hover:underline">Sign up free</Link>
              </p>
            </div>
          )}

          {/* ── STEP 2: Credentials ───────────────────────────── */}
          {step === 'credentials' && (
            <div>
              {/* Role header */}
              <div className={`px-8 pt-6 pb-5 ${c.bg} border-b border-gray-100 dark:border-gray-800`}>
                <button onClick={() => { setStep('role'); setError(''); }}
                  className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 mb-3 transition">
                  ← Back to role selection
                </button>
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${c.bg} border-2 ${c.border}`}>
                    {selectedRole?.icon}
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Logging in as</p>
                    <p className="font-extrabold text-gray-900 dark:text-white">{selectedRole?.label}</p>
                  </div>
                </div>
              </div>

              <form onSubmit={handleLogin} className="p-8 space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Email Address</label>
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                    placeholder="you@example.com" autoComplete="email" autoFocus
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 transition text-sm"/>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Password</label>
                    <Link to="/forgot-password" className="text-xs text-green-600 hover:underline">Forgot password?</Link>
                  </div>
                  <div className="relative">
                    <input type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required
                      placeholder="••••••••" autoComplete="current-password"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 transition text-sm pr-12"/>
                    <button type="button" onClick={() => setShowPass(v => !v)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-sm">
                      {showPass ? '🙈' : '👁️'}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 rounded-xl text-xs text-red-600">
                    <span>⚠️</span><span>{error}</span>
                  </div>
                )}

                <button type="submit" disabled={loading}
                  className={`w-full py-3.5 rounded-xl text-white font-extrabold text-sm transition ${c.btn} disabled:opacity-60 shadow-md`}>
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/>
                      Signing in…
                    </span>
                  ) : `Sign in as ${selectedRole?.label}`}
                </button>

                <p className="text-center text-sm text-gray-500">
                  Don't have an account?{' '}
                  <Link to="/signup" className="text-green-600 font-semibold hover:underline">Create one free</Link>
                </p>
              </form>
            </div>
          )}
        </div>

        {/* Demo credentials hint */}
        <div className="mt-4 p-4 bg-white/5 rounded-2xl border border-white/10 text-xs text-gray-400">
          <p className="font-semibold text-gray-300 mb-2">🧪 Demo credentials:</p>
          <div className="grid grid-cols-2 gap-1.5">
            {[['👨‍🌾 Farmer','farmer@demo.ng'],['🛍️ Buyer','buyer@demo.ng'],['🚛 Transporter','transporter@demo.ng'],['🔑 Admin','admin@demo.ng']].map(([r,e]) => (
              <div key={e} className="flex gap-1.5"><span>{r}</span><code className="opacity-70">{e}</code></div>
            ))}
          </div>
          <p className="mt-1 opacity-60">All passwords: <code>Demo@12345</code></p>
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Leaf, Eye, EyeOff, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';
import { FormField, Input, Button } from '../components/ui/index.jsx';

export default function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState('james@agrifuture.com');
  const [password, setPassword] = useState('password123');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) return toast.error('Please fill in all fields.');
    setLoading(true);
    try {
      await login({ email, password });
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message || 'Invalid credentials. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-[rgb(var(--c-bg))] flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col flex-1 p-12 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #052e16 0%, #14532d 40%, #166534 100%)' }}>
        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 10% 90%, rgba(22,163,74,0.2) 0%, transparent 50%), radial-gradient(circle at 90% 10%, rgba(249,115,22,0.15) 0%, transparent 50%)' }} />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div className="relative w-10 h-10">
              <div className="absolute inset-0 bg-orange-400 rounded-xl rotate-6 opacity-80" />
              <div className="absolute inset-0 bg-green-500 rounded-xl -rotate-3" />
              <Leaf className="absolute inset-0 m-auto text-white w-5 h-5 z-10" />
            </div>
            <div>
              <p className="font-extrabold text-white text-xl">Agrifuture</p>
              <p className="text-green-300 text-xs font-medium">v10.0 · Apex Pro Farm Intelligence</p>
            </div>
          </div>
          <div className="max-w-md">
            <h1 className="text-4xl font-extrabold text-white mb-4 leading-tight">AI-powered farm intelligence at your fingertips.</h1>
            <p className="text-green-200 text-lg leading-relaxed mb-10">The most advanced farm management platform for the modern African farmer — with AI Advisor, IoT Sensor Hub, Yield Forecasting, and more.</p>
            <div className="grid grid-cols-2 gap-4">
              {[['29 Pages','Full farm management'],['AI Advisor','Smart crop intelligence'],['IoT Sensors','Real-time field data'],['$12.8K','Monthly Revenue']].map(([val, label]) => (
                <div key={label} className="bg-white/10 backdrop-blur-sm rounded-2xl p-4">
                  <p className="text-2xl font-extrabold text-white">{val}</p>
                  <p className="text-green-300 text-xs font-medium mt-0.5">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        <p className="relative z-10 text-green-400 text-xs mt-auto">© 2024 Agrifuture · Built for African Farmers</p>
      </div>

      {/* Right panel */}
      <div className="flex-1 lg:max-w-md flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2.5 mb-10">
            <div className="relative w-9 h-9">
              <div className="absolute inset-0 bg-orange-400 rounded-xl rotate-6 opacity-80" />
              <div className="absolute inset-0 bg-green-600 rounded-xl -rotate-3" />
              <Leaf className="absolute inset-0 m-auto text-white w-4 h-4 z-10" />
            </div>
            <p className="font-extrabold text-[rgb(var(--c-text))] text-lg">Agrifuture</p>
          </div>
          <h2 className="text-2xl font-extrabold text-[rgb(var(--c-text))] mb-1">Welcome back</h2>
          <p className="text-sm text-[rgb(var(--c-muted))] mb-8">Sign in to your farm management account</p>

          <form onSubmit={handleLogin} className="space-y-4">
            <FormField label="Email Address">
              <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@farm.com" autoComplete="email" />
            </FormField>
            <FormField label="Password">
              <div className="relative">
                <Input type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" autoComplete="current-password" />
                <button type="button" onClick={() => setShowPass(p => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[rgb(var(--c-muted))] hover:text-[rgb(var(--c-text))] transition">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </FormField>
            <div className="flex justify-end"><Link to="/forgot-password" className="text-xs text-green-600 hover:underline font-semibold">Forgot password?</Link></div>
            <Button type="submit" className="w-full justify-center py-3" loading={loading} icon={<LogIn className="w-4 h-4" />}>Sign In to Agrifuture</Button>
          </form>

          <p className="text-center text-sm text-[rgb(var(--c-muted))] mt-6">
            Don't have an account? <Link to="/signup" className="text-green-600 font-bold hover:underline">Sign up free</Link>
          </p>
          <div className="mt-6 p-3 bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] rounded-xl text-center">
            <p className="text-[10px] text-[rgb(var(--c-muted))] font-medium">Demo credentials</p>
            <p className="text-xs font-bold text-[rgb(var(--c-text))] mt-0.5">james@agrifuture.com / password123</p>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Leaf, AlertCircle, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const PASSWORD_RULES = [
  { label: 'At least 6 characters', test: v => v.length >= 6 },
  { label: 'Contains a number', test: v => /\d/.test(v) },
  { label: 'Contains a letter', test: v => /[a-zA-Z]/.test(v) },
];

export default function SignupPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', role: 'surveyor', department: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => { setForm(p => ({ ...p, [e.target.name]: e.target.value })); setError(''); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) return setError('Passwords do not match.');
    if (form.password.length < 6) return setError('Password must be at least 6 characters.');
    setLoading(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-amber-50 to-orange-50 flex">
      <div className="hidden lg:flex lg:w-2/5 bg-gradient-to-br from-green-700 to-green-900 flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          {[...Array(18)].map((_, i) => (
            <div key={i} className="absolute rounded-full bg-[rgb(var(--c-surface))]" style={{ width: `${20+Math.random()*80}px`, height: `${20+Math.random()*80}px`, top: `${Math.random()*100}%`, left: `${Math.random()*100}%`, opacity: Math.random()*0.5 }} />
          ))}
        </div>
        <div className="relative z-10 flex items-center gap-3">
          <div className="relative w-10 h-10">
            <div className="absolute inset-0 bg-orange-400 rounded-xl rotate-3" />
            <div className="absolute inset-0 bg-green-600 rounded-xl -rotate-3 opacity-80" />
            <Leaf className="absolute inset-0 m-auto text-white w-5 h-5 z-10" />
          </div>
          <div><p className="text-white font-bold text-xl">Agrifuture</p><p className="text-green-200 text-xs">For Farmers · v2.0</p></div>
        </div>
        <div className="relative z-10">
          <h2 className="text-4xl font-bold text-white leading-snug mb-4">Smarter Farming<br />Starts Here</h2>
          <p className="text-green-200 text-lg mb-8">Monitor fields, plan harvests, track pests, manage equipment — all in one dashboard.</p>
          <div className="grid grid-cols-3 gap-4">
            {['500+ Fields', '12K Harvests', '200+ Farms'].map((label, i) => (
              <div key={label} className="bg-[rgb(var(--c-surface))]/10 rounded-2xl p-4 text-center backdrop-blur-sm">
                <p className="text-2xl font-bold text-orange-300">{['500+', '12K', '200+'][i]}</p>
                <p className="text-green-200 text-xs mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>
        <p className="relative z-10 text-green-300 text-sm">© 2024 Agrifuture. All rights reserved.</p>
      </div>

      <div className="flex-1 flex items-center justify-center p-8 overflow-y-auto">
        <div className="w-full max-w-md py-4">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center"><Leaf className="text-white w-4 h-4" /></div>
            <span className="font-bold text-green-800 text-lg">Agrifuture</span>
          </div>
          <h1 className="text-2xl font-bold text-[rgb(var(--c-text))] mb-1">Create your account</h1>
          <p className="text-[rgb(var(--c-muted))] mb-6 text-sm">Join thousands of farmers managing smarter.</p>

          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-5 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />{error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[rgb(var(--c-text))] mb-1">Full Name *</label>
                <input name="name" value={form.name} onChange={handleChange} required placeholder="James Mason"
                  className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--c-border))] focus:outline-none focus:ring-2 focus:ring-green-500 text-sm text-[rgb(var(--c-text))] placeholder-gray-400 transition" />
              </div>
              <div>
                <label className="block text-sm font-medium text-[rgb(var(--c-text))] mb-1">Department</label>
                <input name="department" value={form.department} onChange={handleChange} placeholder="Field Ops"
                  className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--c-border))] focus:outline-none focus:ring-2 focus:ring-green-500 text-sm text-[rgb(var(--c-text))] placeholder-gray-400 transition" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-[rgb(var(--c-text))] mb-1">Email Address *</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} required placeholder="james@farmco.com"
                className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--c-border))] focus:outline-none focus:ring-2 focus:ring-green-500 text-sm text-[rgb(var(--c-text))] placeholder-gray-400 transition" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[rgb(var(--c-text))] mb-1">Role</label>
              <select name="role" value={form.role} onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-[rgb(var(--c-border))] focus:outline-none focus:ring-2 focus:ring-green-500 text-sm text-[rgb(var(--c-text))] bg-[rgb(var(--c-surface))] transition">
                <option value="surveyor">Field Surveyor</option>
                <option value="manager">Farm Manager</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[rgb(var(--c-text))] mb-1">Password *</label>
              <div className="relative">
                <input type={showPassword ? 'text' : 'password'} name="password" value={form.password} onChange={handleChange} required placeholder="Min. 6 characters"
                  className="w-full px-4 py-3 pr-12 rounded-xl border border-[rgb(var(--c-border))] focus:outline-none focus:ring-2 focus:ring-green-500 text-sm text-[rgb(var(--c-text))] placeholder-gray-400 transition" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-[rgb(var(--c-muted))] hover:text-[rgb(var(--c-muted))]">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {form.password && (
                <div className="mt-2 flex gap-2 flex-wrap">
                  {PASSWORD_RULES.map(rule => (
                    <span key={rule.label} className={`flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full transition
                      ${rule.test(form.password) ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-[rgb(var(--c-muted))]'}`}>
                      {rule.test(form.password) && <Check className="w-2.5 h-2.5" />}
                      {rule.label}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-[rgb(var(--c-text))] mb-1">Confirm Password *</label>
              <input type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} required placeholder="Re-enter password"
                className={`w-full px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-green-500 text-sm text-[rgb(var(--c-text))] placeholder-gray-400 transition
                  ${form.confirmPassword && form.confirmPassword !== form.password ? 'border-red-300' : 'border-[rgb(var(--c-border))]'}`} />
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-3 bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white font-semibold rounded-xl transition-all duration-200 flex items-center justify-center gap-2 mt-2">
              {loading ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Creating account...</> : 'Create Account'}
            </button>
          </form>
          <p className="text-center text-sm text-[rgb(var(--c-muted))] mt-6">
            Already have an account? <Link to="/login" className="text-green-600 font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

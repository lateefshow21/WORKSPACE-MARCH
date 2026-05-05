import { useState } from 'react';
import { Link } from 'react-router-dom';
const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true); setError('');
    try {
      const res = await fetch(`${API}/auth/forgot-password`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ email }) });
      const data = await res.json();
      if (data.success) setSent(true); else setError(data.message);
    } catch { setError('Network error. Try again.'); } finally { setLoading(false); }
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-green-950 to-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-3xl shadow-2xl p-8">
        <div className="text-center mb-6"><div className="text-4xl mb-2">🔑</div><h1 className="text-2xl font-black">Reset Password</h1><p className="text-gray-500 text-sm">We'll send a reset link to your email</p></div>
        {sent ? (
          <div className="text-center p-4 bg-green-50 border border-green-200 rounded-2xl"><p className="text-green-700 font-semibold">✅ Reset link sent! Check your email.</p><Link to="/login" className="text-green-600 text-sm font-bold hover:underline mt-2 block">← Back to login</Link></div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="your@email.com" required className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500/30 text-sm"/>
            {error && <p className="text-red-500 text-xs">{error}</p>}
            <button type="submit" disabled={loading} className="w-full py-3 bg-green-600 hover:bg-green-700 text-white font-extrabold rounded-xl transition disabled:opacity-60">{loading ? 'Sending…' : 'Send Reset Link'}</button>
            <Link to="/login" className="block text-center text-sm text-gray-500 hover:text-gray-700">← Back to login</Link>
          </form>
        )}
      </div>
    </div>
  );
}

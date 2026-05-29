import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
export default function OnboardingPage() {
  const { user, completeOnboarding, getDashboardPath } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({});
  const role = user?.role;
  const handle = async (e) => {
    e.preventDefault(); setLoading(true);
    await completeOnboarding(form);
    navigate(getDashboardPath());
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-green-950 to-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white dark:bg-gray-900 rounded-3xl p-8 shadow-2xl">
        <h1 className="text-2xl font-black mb-1">Complete your {role} profile</h1>
        <p className="text-gray-500 text-sm mb-6">Help us personalise your experience</p>
        <form onSubmit={handle} className="space-y-4">
          {role === 'farmer' && <>
            <input placeholder="Farm Name" onChange={e => setForm(f => ({...f, farmName: e.target.value}))} className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-green-500/30"/>
            <input placeholder="Farm Location (State, City)" onChange={e => setForm(f => ({...f, farmLocation: e.target.value}))} className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-green-500/30"/>
            <input type="number" placeholder="Farm Size (Hectares)" onChange={e => setForm(f => ({...f, farmSize: Number(e.target.value)}))} className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-green-500/30"/>
          </>}
          {role === 'buyer' && <>
            <input placeholder="Company Name" onChange={e => setForm(f => ({...f, companyName: e.target.value}))} className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"/>
            <input placeholder="Business Address" onChange={e => setForm(f => ({...f, businessAddress: e.target.value}))} className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"/>
          </>}
          {role === 'transporter' && <>
            <input placeholder="Company/Driver Name" onChange={e => setForm(f => ({...f, companyName: e.target.value}))} className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30"/>
            <input placeholder="License Number" onChange={e => setForm(f => ({...f, licenseNumber: e.target.value}))} className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30"/>
          </>}
          <div className="flex gap-3">
            <button type="button" onClick={() => navigate(getDashboardPath())} className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-semibold hover:bg-gray-50 transition">Skip for now</button>
            <button type="submit" disabled={loading} className="flex-1 py-3 bg-green-600 hover:bg-green-700 text-white font-extrabold rounded-xl transition">{loading ? '…' : 'Save & Continue'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

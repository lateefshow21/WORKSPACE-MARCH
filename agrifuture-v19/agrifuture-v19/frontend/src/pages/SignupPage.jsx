import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth, ROLE_DASHBOARDS } from '../context/AuthContext.jsx';

const ROLES = [
  { value:'farmer',      label:'Farmer',       icon:'👨‍🌾', desc:'I grow and sell agricultural produce', color:'green',
    benefits:['Create product listings','Accept orders from buyers','Manage farm operations','Access AI farming tools'] },
  { value:'buyer',       label:'Buyer',         icon:'🛍️',  desc:'I purchase agricultural produce', color:'blue',
    benefits:['Browse verified farmers','Place bulk orders','Track deliveries','Access price intelligence'] },
  { value:'transporter', label:'Transporter',   icon:'🚛',  desc:'I transport agricultural goods', color:'amber',
    benefits:['Bid on delivery jobs','Track shipments','Earn per delivery','Manage your fleet'] },
];

const STEP_LABELS = ['Choose Role','Account Info','Role Profile','Done'];

export default function SignupPage() {
  const navigate    = useNavigate();
  const { register, completeOnboarding } = useAuth();

  const [step,     setStep]    = useState(0);
  const [role,     setRole]    = useState('');
  const [form,     setForm]    = useState({ name:'', email:'', password:'', phone:'' });
  const [profile,  setProfile] = useState({});
  const [loading,  setLoading] = useState(false);
  const [error,    setError]   = useState('');

  const update  = (k,v) => setForm(f => ({ ...f, [k]:v }));
  const updateP = (k,v) => setProfile(f => ({ ...f, [k]:v }));

  const selectedRole = ROLES.find(r => r.value === role);

  const colorMap = {
    green:  'border-green-400 bg-green-50 dark:bg-green-900/20',
    blue:   'border-blue-400 bg-blue-50 dark:bg-blue-900/20',
    amber:  'border-amber-400 bg-amber-50 dark:bg-amber-900/20',
  };

  const handleRoleNext = () => { if (!role) return setError('Please select a role.'); setError(''); setStep(1); };

  const handleAccountNext = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) return setError('All fields are required.');
    if (form.password.length < 8) return setError('Password must be at least 8 characters.');
    setLoading(true);
    setError('');
    try {
      await register({ ...form, role });
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleProfileNext = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await completeOnboarding(profile);
      setStep(3);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDone = () => navigate(ROLE_DASHBOARDS[role] || '/');

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-green-950 to-gray-900 flex items-center justify-center p-4">
      <div className="absolute inset-0 opacity-5" style={{backgroundImage:'radial-gradient(circle at 2px 2px, #fff 1px, transparent 0)',backgroundSize:'40px 40px'}}/>

      <div className="relative z-10 w-full max-w-lg">
        {/* Logo */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-green-500 flex items-center justify-center text-white text-xl">🌿</div>
            <h1 className="text-xl font-black text-white">Agrifuture</h1>
          </div>
        </div>

        {/* Step indicators */}
        <div className="flex items-center gap-0 mb-6">
          {STEP_LABELS.map((label, i) => (
            <div key={label} className="flex items-center flex-1">
              <div className="flex flex-col items-center flex-1">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black transition ${i < step ? 'bg-green-500 text-white' : i === step ? 'bg-white text-gray-900' : 'bg-white/20 text-white/40'}`}>
                  {i < step ? '✓' : i + 1}
                </div>
                <p className={`text-[9px] mt-1 font-semibold ${i === step ? 'text-white' : 'text-white/40'}`}>{label}</p>
              </div>
              {i < STEP_LABELS.length - 1 && <div className={`h-0.5 flex-1 mx-1 ${i < step ? 'bg-green-500' : 'bg-white/20'}`}/>}
            </div>
          ))}
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl overflow-hidden">

          {/* ── STEP 0: Role ─────────────────────────────────── */}
          {step === 0 && (
            <div className="p-8">
              <h2 className="text-xl font-extrabold mb-1">Create your account</h2>
              <p className="text-gray-500 text-sm mb-6">I am joining Agrifuture as a…</p>
              <div className="space-y-3">
                {ROLES.map(r => (
                  <button key={r.value} onClick={() => { setRole(r.value); setError(''); }}
                    className={`w-full flex items-start gap-4 p-4 rounded-2xl border-2 transition text-left ${role === r.value ? colorMap[r.color] + ' border-2' : 'border-gray-100 dark:border-gray-800 hover:border-gray-200'}`}>
                    <span className="text-3xl shrink-0">{r.icon}</span>
                    <div className="flex-1">
                      <p className="font-extrabold">{r.label}</p>
                      <p className="text-xs text-gray-500 mb-2">{r.desc}</p>
                      {role === r.value && (
                        <div className="grid grid-cols-2 gap-1">
                          {r.benefits.map(b => (
                            <p key={b} className="text-[10px] flex gap-1"><span className="text-green-500">✓</span>{b}</p>
                          ))}
                        </div>
                      )}
                    </div>
                    {role === r.value && <span className="text-green-500 shrink-0">✓</span>}
                  </button>
                ))}
              </div>
              {error && <p className="text-red-500 text-xs mt-3">{error}</p>}
              <button onClick={handleRoleNext} className="w-full mt-5 py-3.5 bg-green-600 hover:bg-green-700 text-white font-extrabold rounded-xl transition">
                Continue as {selectedRole?.label || '…'} →
              </button>
              <p className="text-center text-sm text-gray-500 mt-4">
                Already have an account? <Link to="/login" className="text-green-600 font-semibold hover:underline">Sign in</Link>
              </p>
            </div>
          )}

          {/* ── STEP 1: Account Info ─────────────────────────── */}
          {step === 1 && (
            <form onSubmit={handleAccountNext} className="p-8 space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-2xl">{selectedRole?.icon}</span>
                <div>
                  <h2 className="font-extrabold text-lg">Account Details</h2>
                  <p className="text-xs text-gray-500">Registering as: {selectedRole?.label}</p>
                </div>
              </div>
              {[
                { key:'name',     label:'Full Name',       type:'text',     placeholder:'John Adeyemi' },
                { key:'email',    label:'Email Address',   type:'email',    placeholder:'john@example.com' },
                { key:'phone',    label:'Phone Number',    type:'tel',      placeholder:'+234 800 000 0000' },
                { key:'password', label:'Password',        type:'password', placeholder:'Min. 8 characters' },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">{f.label}</label>
                  <input type={f.type} value={form[f.key]} onChange={e => update(f.key, e.target.value)}
                    placeholder={f.placeholder} required={f.key !== 'phone'}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 transition text-sm"/>
                </div>
              ))}
              {error && <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600">⚠️ {error}</div>}
              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(0)} className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-semibold hover:bg-gray-50 transition">← Back</button>
                <button type="submit" disabled={loading} className="flex-1 py-3 bg-green-600 hover:bg-green-700 text-white font-extrabold rounded-xl transition disabled:opacity-60">
                  {loading ? '...' : 'Create Account →'}
                </button>
              </div>
            </form>
          )}

          {/* ── STEP 2: Role Profile ─────────────────────────── */}
          {step === 2 && (
            <form onSubmit={handleProfileNext} className="p-8 space-y-4">
              <h2 className="font-extrabold text-lg mb-1">Complete your {selectedRole?.label} profile</h2>
              <p className="text-xs text-gray-500 mb-4">Help buyers/farmers discover you with accurate details</p>

              {role === 'farmer' && (
                <>
                  {[['farmName','Farm Name','text','e.g. Sunrise Farms Ltd'],['farmLocation','Farm Location','text','e.g. Nasarawa State, Nigeria'],['farmSize','Farm Size (Hectares)','number','e.g. 12.5']].map(([k,l,t,p]) => (
                    <div key={k}>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">{l}</label>
                      <input type={t} value={profile[k]||''} onChange={e => updateP(k, e.target.value)} placeholder={p}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500/30 text-sm"/>
                    </div>
                  ))}
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Primary Crops (comma-separated)</label>
                    <input type="text" placeholder="Rice, Chilli, Cabbage, Potato"
                      onChange={e => updateP('primaryCrops', e.target.value.split(',').map(s => s.trim()))}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500/30 text-sm"/>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-2">Farming Method</label>
                    <div className="grid grid-cols-2 gap-2">
                      {['conventional','organic','integrated','precision'].map(m => (
                        <button key={m} type="button" onClick={() => updateP('farmingMethod', m)}
                          className={`py-2 rounded-xl border text-xs font-semibold transition capitalize ${profile.farmingMethod===m ? 'bg-green-600 text-white border-green-600' : 'border-gray-200 hover:border-green-300'}`}>
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {role === 'buyer' && (
                <>
                  {[['companyName','Company Name','text','e.g. FoodMart Superstores PLC'],['businessAddress','Business Address','text','e.g. Wuse 2, Abuja'],['cacNumber','CAC Registration Number','text','RC-1234567']].map(([k,l,t,p]) => (
                    <div key={k}>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">{l}</label>
                      <input type={t} value={profile[k]||''} onChange={e => updateP(k, e.target.value)} placeholder={p}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/30 text-sm"/>
                    </div>
                  ))}
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-2">Company Type</label>
                    <div className="grid grid-cols-3 gap-2">
                      {['retailer','wholesaler','processor','exporter','restaurant','individual'].map(t => (
                        <button key={t} type="button" onClick={() => updateP('companyType', t)}
                          className={`py-2 rounded-xl border text-xs font-semibold transition capitalize ${profile.companyType===t ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-200 hover:border-blue-300'}`}>
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-2">Volume Requirement</label>
                    <div className="grid grid-cols-4 gap-2">
                      {['small','medium','large','bulk'].map(v => (
                        <button key={v} type="button" onClick={() => updateP('volumeRequirement', v)}
                          className={`py-2 rounded-xl border text-xs font-semibold transition capitalize ${profile.volumeRequirement===v ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-200 hover:border-blue-300'}`}>
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {role === 'transporter' && (
                <>
                  {[['companyName','Company / Driver Name','text','e.g. Swift Agri Logistics'],['baseLocation','Base Location','text','e.g. Kano, Nigeria'],['licenseNumber','Driver License Number','text','e.g. FKJ-4829A'],['maxLoadCapacity','Max Load Capacity (kg)','number','e.g. 5000']].map(([k,l,t,p]) => (
                    <div key={k}>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">{l}</label>
                      <input type={t} value={profile[k]||''} onChange={e => updateP(k, t === 'number' ? Number(e.target.value) : e.target.value)} placeholder={p}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-amber-500/30 text-sm"/>
                    </div>
                  ))}
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-2">Vehicle Types</label>
                    <div className="grid grid-cols-3 gap-2">
                      {['pickup','van','truck','refrigerated','flatbed','motorcycle'].map(v => (
                        <button key={v} type="button" onClick={() => {
                          const current = profile.vehicleTypes || [];
                          updateP('vehicleTypes', current.includes(v) ? current.filter(x=>x!==v) : [...current, v]);
                        }}
                          className={`py-2 rounded-xl border text-xs font-semibold transition capitalize ${(profile.vehicleTypes||[]).includes(v) ? 'bg-amber-600 text-white border-amber-600' : 'border-gray-200 hover:border-amber-300'}`}>
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-xl border border-gray-200 cursor-pointer" onClick={() => updateP('hasRefrigeration', !profile.hasRefrigeration)}>
                    <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center ${profile.hasRefrigeration ? 'bg-amber-500 border-amber-500' : 'border-gray-300'}`}>
                      {profile.hasRefrigeration && <span className="text-white text-xs">✓</span>}
                    </div>
                    <span className="text-xs font-semibold">Has refrigeration capability</span>
                  </div>
                </>
              )}

              {error && <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600">⚠️ {error}</div>}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setStep(2); setError(''); }} className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-semibold hover:bg-gray-50 transition">Skip for now</button>
                <button type="submit" disabled={loading} className={`flex-1 py-3 text-white font-extrabold rounded-xl transition disabled:opacity-60 ${role==='farmer'?'bg-green-600 hover:bg-green-700':role==='buyer'?'bg-blue-600 hover:bg-blue-700':'bg-amber-600 hover:bg-amber-700'}`}>
                  {loading ? '...' : 'Complete Profile →'}
                </button>
              </div>
            </form>
          )}

          {/* ── STEP 3: Done ─────────────────────────────────── */}
          {step === 3 && (
            <div className="p-8 text-center">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-2xl flex items-center justify-center text-4xl mx-auto mb-4">🎉</div>
              <h2 className="text-2xl font-black mb-2">Welcome aboard!</h2>
              <p className="text-gray-500 text-sm mb-2">Your <strong>{selectedRole?.label}</strong> account is ready.</p>
              {role !== 'admin' && (
                <div className="p-3 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 rounded-xl text-xs text-amber-700 mb-5">
                  📋 Our team will verify your profile within 24 hours. You can still explore the platform while waiting.
                </div>
              )}
              <div className="space-y-2">
                <button onClick={handleDone} className="w-full py-3.5 bg-green-600 hover:bg-green-700 text-white font-extrabold rounded-xl transition">
                  Go to my Dashboard →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

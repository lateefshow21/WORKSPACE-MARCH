import { useState, useRef, useEffect } from 'react';
import { Bot, Send, Mic, RefreshCw, Download, ThumbsUp, ThumbsDown, Copy, Sparkles, Zap, TrendingUp, AlertTriangle, CheckCircle, Leaf, Droplets, Bug, DollarSign, BarChart2, ChevronRight, Plus, X, Clock, Star } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, ComposedChart, Legend } from 'recharts';
import { PageHeader, StatCard, Button, Badge, DataCard, Tabs, ProgressBar, AlertBanner, Modal, LiveBadge , DataTable } from '../components/ui/index.jsx';
import { useToast } from '../context/ToastContext';

const QUICK_PROMPTS = [
  { icon: '🌾', text: 'What crops should I plant this season based on my soil data?', category: 'planting' },
  { icon: '💧', text: 'How can I optimize water usage across all my fields?', category: 'irrigation' },
  { icon: '🐛', text: 'I have aphids on Field X. What\'s the best treatment?', category: 'pest' },
  { icon: '💰', text: 'What is my most profitable crop this year and why?', category: 'financial' },
  { icon: '🌡️', text: 'How will next week\'s weather affect my tomato crop?', category: 'weather' },
  { icon: '🧪', text: 'My soil pH is 5.2. What amendments should I apply?', category: 'soil' },
  { icon: '📊', text: 'Generate a report of my farm\'s performance this quarter', category: 'analytics' },
  { icon: '🚜', text: 'Which equipment needs maintenance in the next 30 days?', category: 'equipment' },
];

const AI_INSIGHTS = [
  { id: 1, type: 'critical', icon: '🌾', title: 'Harvest Window Alert', message: 'Rice on Field X (4.2ha) is 94% mature. Optimal harvest window opens in 3 days and closes in 10 days. Delay risks 15–20% yield loss.', confidence: 94, action: 'Schedule Harvest', module: 'harvest', impact: 'High' },
  { id: 2, type: 'warning', icon: '⚗️', title: 'Nitrogen Deficiency Detected', message: 'Soil sensors on Field M show nitrogen at 28ppm — 40% below optimal. Recommend 45kg/ha urea application before next irrigation cycle.', confidence: 89, action: 'View Soil Data', module: 'soil', impact: 'Medium' },
  { id: 3, type: 'warning', icon: '🐛', title: 'Pest Pressure Rising', message: 'Aphid population on Field K has tripled in 5 days. Historical data suggests outbreak in 4–6 days if untreated. Spray window: tomorrow 6–9 AM.', confidence: 87, action: 'Log Treatment', module: 'pest', impact: 'High' },
  { id: 4, type: 'info', icon: '💧', title: 'Irrigation Optimization', message: 'Field Z is using 22% more water than optimal for current growth stage. Reducing drip timer from 6h to 4.5h would save ~380L/day without yield impact.', confidence: 83, action: 'Update Schedule', module: 'water', impact: 'Low' },
  { id: 5, type: 'success', icon: '📈', title: 'Revenue Opportunity', message: 'Tomato prices in Lagos market are 34% above seasonal average this week. Your harvest timing aligns with peak demand. Projected revenue uplift: +$2,100.', confidence: 78, action: 'View Marketplace', module: 'market', impact: 'High' },
  { id: 6, type: 'info', icon: '🌧️', title: 'Rain Planning Alert', message: 'Heavy rainfall forecast Tuesday–Wednesday. Postpone fertilizer application on Field M by 3 days. Pre-harvest drainage check recommended for Field X.', confidence: 91, action: 'View Weather', module: 'weather', impact: 'Medium' },
];

const MOCK_CHAT = [
  {
    role: 'assistant',
    content: `Hello! I'm Agrifuture AI — your intelligent farm advisor powered by agricultural AI. I have full visibility into your **24 fields**, **financial data**, **weather patterns**, **soil readings**, and **crop history**.\n\nI can help you with:\n• 🌱 Crop planning & rotation recommendations\n• 💧 Irrigation optimization\n• 🐛 Pest & disease diagnosis\n• 💰 Market timing & revenue analysis\n• 🧪 Soil amendment prescriptions\n• 📊 Farm performance insights\n\nWhat would you like to know about your farm today?`,
    timestamp: new Date(Date.now() - 120000).toISOString(),
    sources: [],
  }
];

const SUGGESTIONS_AFTER = [
  'Tell me more about the nitrogen deficiency',
  'What\'s the recommended fertilizer rate?',
  'Show me field M\'s soil history',
  'Can I apply this during the rain forecast?',
];

export default function AIAdvisorPage() {
  const toast = useToast();
  const [tab, setTab] = useState('chat');
  const [messages, setMessages] = useState(MOCK_CHAT);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [insights, setInsights] = useState(AI_INSIGHTS);
  const [dismissed, setDismissed] = useState([]);
  const [feedbackGiven, setFeedbackGiven] = useState({});
  const [chatHistory, setChatHistory] = useState([
    { id: 1, title: 'Rice harvest timing analysis', date: '2 days ago', messages: 8 },
    { id: 2, title: 'Field M nitrogen deficiency', date: '4 days ago', messages: 14 },
    { id: 3, title: 'Q3 revenue optimization', date: '1 week ago', messages: 6 },
    { id: 4, title: 'Aphid treatment protocol', date: '2 weeks ago', messages: 11 },
  ]);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const sendMessage = async (text = input) => {
    if (!text.trim() || loading) return;
    const userMsg = { role: 'user', content: text, timestamp: new Date().toISOString() };
    setMessages(p => [...p, userMsg]);
    setInput('');
    setLoading(true);

    // Simulate AI response
    await new Promise(r => setTimeout(r, 1400 + Math.random() * 600));

    const responses = {
      'crop': `Based on your **Field M soil profile** (pH 6.2, loam, moderate organic matter) and current season (Oct–Nov), I recommend:\n\n**Top 3 Crops for This Season:**\n\n1. 🌾 **Maize (Hybrid)** — 92% suitability\n   • Expected yield: 4–5 tonnes/ha\n   • Revenue: $680–$850/ha\n   • Days to harvest: 90–120\n\n2. 🥬 **Cabbage (F1)** — 88% suitability\n   • Expected yield: 25–35 tonnes/ha\n   • Revenue: $1,200–$1,600/ha\n   • Days to harvest: 70–85\n\n3. 🌶️ **Chilli Pepper** — 84% suitability\n   • Expected yield: 8–12 tonnes/ha\n   • Revenue: $2,100–$2,800/ha\n   • Days to harvest: 100–130\n\n**Recommendation:** Cabbage offers the best cash flow cycle this season given current market prices in Lagos (+28% above average). Consider splitting Field M between cabbage (60%) and chilli (40%) for risk diversification.`,
      'water': `Analyzing your irrigation data across all fields...\n\n**Current Water Usage:** 8,240L/day\n**Optimal Target:** 6,820L/day\n**Potential Savings: 1,420L/day (17%)**\n\n**Optimization Recommendations:**\n\n• **Field Z (critical):** Reduce from 6h → 4.5h drip. Soil moisture at 74% — above saturation point. Saves 380L/day.\n• **Field X (rice):** Current 1,240L/day is optimal for tillering stage. No change needed.\n• **Field M:** Switch irrigation to early morning (5–7 AM) to reduce evaporation losses by ~12%.\n• **Field K (chilli):** Increase to 3 irrigations/week — currently showing mild water stress (SM: 42%).\n\nImplementing these changes would reduce your monthly water bill by approximately $180.`,
      'aphid': `**Aphid Management Protocol for Field X:**\n\n**Current Status:** Medium severity — estimated 850 aphids per plant tip (threshold: 500)\n\n**Immediate Actions:**\n\n1. **Chemical Control (Recommended)**\n   • Imidacloprid 200SL @ 0.5ml/L\n   • Spray 200L/ha in the early morning (6–9 AM)\n   • Re-apply in 7 days if >30% aphids survive\n   • Pre-harvest interval: 14 days\n\n2. **Biological Control (Supplementary)**\n   • Release Aphidius colemani parasitoids (available from AgroChemicals Ltd)\n   • Introduce ladybird beetles — naturally present in neighboring areas\n\n3. **Cultural Controls**\n   • Remove heavily infested plant tips\n   • Avoid excessive nitrogen — it promotes soft growth aphids prefer\n\n**Spray Window:** Tomorrow morning (6–9 AM) is ideal. Wind: 8 km/h SW, humidity 62%, temp 26°C — all within safe parameters.\n\n**Cost Estimate:** ₦4,200 for chemical treatment on 4.2ha`,
      default: `I've analyzed your farm data to provide this recommendation.\n\nBased on your current farm status:\n\n**Key Observations:**\n• 24 fields across 6 active crops\n• Current harvest forecast: 1,456 kg this season\n• Financial position: Net profit margin of 63.5%\n• 4 active alerts requiring attention\n\n**My Top Recommendations:**\n\n1. **Prioritize Field X harvest** — rice is 94% mature, 10-day window\n2. **Apply nitrogen to Field M** — 45kg/ha urea recommended\n3. **Reduce Field Z irrigation** — currently 22% over-watered\n4. **Spray Field K for aphids** — before population doubles in 4 days\n\nWould you like me to dive deeper into any of these areas? I can generate a detailed action plan for each.`
    };

    const lc = text.toLowerCase();
    const reply = lc.includes('crop') || lc.includes('plant') || lc.includes('season') ? responses.crop
      : lc.includes('water') || lc.includes('irrigat') ? responses.water
      : lc.includes('aphid') || lc.includes('pest') || lc.includes('insect') ? responses.aphid
      : responses.default;

    setMessages(p => [...p, {
      role: 'assistant',
      content: reply,
      timestamp: new Date().toISOString(),
      sources: ['Field sensors', 'Weather API', 'Historical yields', 'Market data'],
      suggestions: SUGGESTIONS_AFTER.slice(0, 2 + Math.floor(Math.random() * 2)),
    }]);
    setLoading(false);
  };

  const formatMessage = (content) => {
    return content.split('\n').map((line, i) => {
      if (line.startsWith('**') && line.endsWith('**')) return <p key={i} className="font-extrabold text-[rgb(var(--c-text))] mt-2 mb-1">{line.replace(/\*\*/g, '')}</p>;
      if (line.startsWith('• ')) return <p key={i} className="flex items-start gap-2 text-[rgb(var(--c-muted))] my-0.5 pl-2"><span className="text-green-500 shrink-0 mt-0.5">•</span><span dangerouslySetInnerHTML={{ __html: line.slice(2).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>') }} /></p>;
      if (line.startsWith('#')) return <p key={i} className="font-bold text-[rgb(var(--c-text))] text-sm mt-3 mb-1">{line.replace(/^#+\s/, '')}</p>;
      if (!line.trim()) return <div key={i} className="h-1" />;
      return <p key={i} className="text-sm text-[rgb(var(--c-text))] leading-relaxed" dangerouslySetInnerHTML={{ __html: line.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>') }} />;
    });
  };

  const INSIGHT_COLORS = { critical: 'red', warning: 'amber', info: 'blue', success: 'green' };
  const INSIGHT_BG = { critical: 'bg-red-50 dark:bg-red-900/10 border-red-200', warning: 'bg-amber-50 dark:bg-amber-900/10 border-amber-200', info: 'bg-blue-50 dark:bg-blue-900/10 border-blue-200', success: 'bg-green-50 dark:bg-green-900/10 border-green-200' };

  return (
    <div className="p-4 lg:p-6">
      <PageHeader
        title="AI Farm Advisor"
        subtitle="Intelligent recommendations powered by your farm data, weather, market prices, and agricultural AI"
        actions={<>
          <LiveBadge label="AI Online" color="green" />
          <Button variant="secondary" size="sm" icon={<Download className="w-4 h-4" />} onClick={() => toast.success('Chat exported!')}>Export Chat</Button>
          <Button icon={<Plus className="w-4 h-4" />} onClick={() => { setMessages(MOCK_CHAT); toast.success('New conversation started!'); }}>New Chat</Button>
        </>}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <StatCard label="Insights Generated" value="247" subtitle="This season" color="green" />
        <StatCard label="Accuracy Rate" value="91%" subtitle="Validated predictions" color="blue" />
        <StatCard label="Yield Improvement" value="+18%" subtitle="AI-guided farms" color="purple" />
        <StatCard label="Active Alerts" value={insights.filter(i => !dismissed.includes(i.id)).length} color="amber" />
      </div>

      <div className="mb-4">
        <Tabs tabs={[{ value: 'chat', label: '💬 AI Chat' }, { value: 'insights', label: '🧠 Smart Insights', count: insights.filter(i => !dismissed.includes(i.id)).length }, { value: 'history', label: '📚 History' }, { value: 'models', label: '🤖 AI Models' }, { value: 'automation', label: '⚡ Automation' }, { value: 'predictions', label: '🔮 Predictions' }]} active={tab} onChange={setTab} variant="underline" />
      </div>

      {/* AI CHAT */}
      {tab === 'chat' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 h-[70vh]">
          {/* Quick prompts sidebar */}
          <div className="hidden lg:flex flex-col gap-2">
            <p className="text-[10px] font-extrabold text-[rgb(var(--c-muted))] uppercase tracking-wider mb-1">Quick Prompts</p>
            {QUICK_PROMPTS.map((p, i) => (
              <button key={i} onClick={() => sendMessage(p.text)}
                className="text-left p-2.5 bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl hover:border-green-300 hover:shadow-sm transition text-xs text-[rgb(var(--c-muted))] hover:text-[rgb(var(--c-text))]">
                <span className="text-base">{p.icon}</span>
                <span className="block mt-1 line-clamp-2">{p.text}</span>
              </button>
            ))}
          </div>

          {/* Chat area */}
          <div className="lg:col-span-3 flex flex-col bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl overflow-hidden">
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
              {messages.map((msg, i) => (
                <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-green-600 text-white' : 'bg-gradient-to-br from-purple-500 to-blue-600 text-white'}`}>
                    {msg.role === 'user' ? '👤' : <Bot className="w-4 h-4" />}
                  </div>
                  <div className={`max-w-[78%] ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                    <div className={`px-4 py-3 rounded-2xl ${msg.role === 'user' ? 'bg-green-600 text-white rounded-tr-sm' : 'bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] rounded-tl-sm'}`}>
                      {msg.role === 'user' ? (
                        <p className="text-sm">{msg.content}</p>
                      ) : (
                        <div className="space-y-0.5">{formatMessage(msg.content)}</div>
                      )}
                    </div>
                    {msg.sources?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {msg.sources.map(s => <span key={s} className="text-[9px] px-1.5 py-0.5 bg-[rgb(var(--c-border))] text-[rgb(var(--c-muted))] rounded-full">{s}</span>)}
                      </div>
                    )}
                    {msg.suggestions?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {msg.suggestions.map((s, si) => (
                          <button key={si} onClick={() => sendMessage(s)} className="text-[10px] px-2.5 py-1 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 rounded-full hover:bg-green-100 transition">
                            {s}
                          </button>
                        ))}
                      </div>
                    )}
                    {msg.role === 'assistant' && (
                      <div className="flex gap-1 mt-1">
                        <button onClick={() => { navigator.clipboard?.writeText(msg.content); toast.success('Copied!'); }} className="p-1 rounded hover:bg-[rgb(var(--c-bg))] text-[rgb(var(--c-muted))] hover:text-[rgb(var(--c-text))] transition"><Copy className="w-3 h-3" /></button>
                        {!feedbackGiven[i] ? (
                          <>
                            <button onClick={() => { setFeedbackGiven(p => ({ ...p, [i]: 'up' })); toast.success('Thanks for the feedback!'); }} className="p-1 rounded hover:bg-green-50 text-[rgb(var(--c-muted))] hover:text-green-600 transition"><ThumbsUp className="w-3 h-3" /></button>
                            <button onClick={() => { setFeedbackGiven(p => ({ ...p, [i]: 'down' })); toast.success('Feedback noted — we\'ll improve!'); }} className="p-1 rounded hover:bg-red-50 text-[rgb(var(--c-muted))] hover:text-red-500 transition"><ThumbsDown className="w-3 h-3" /></button>
                          </>
                        ) : <span className="text-[10px] text-green-600 font-semibold px-1">{feedbackGiven[i] === 'up' ? '👍' : '👎'}</span>}
                      </div>
                    )}
                    <span className="text-[9px] text-[rgb(var(--c-muted))]">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center shrink-0"><Bot className="w-4 h-4 text-white" /></div>
                  <div className="bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] rounded-2xl rounded-tl-sm px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      {[0, 1, 2].map(d => <div key={d} className="w-2 h-2 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: `${d * 0.15}s` }} />)}
                      <span className="text-xs text-[rgb(var(--c-muted))] ml-1">AI is thinking...</span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="border-t border-[rgb(var(--c-border))] p-3">
              <div className="flex gap-2 items-end">
                <div className="flex-1 relative">
                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                    placeholder="Ask me anything about your farm... (Enter to send, Shift+Enter for new line)"
                    rows={2}
                    className="w-full px-4 py-2.5 text-sm bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] rounded-xl resize-none text-[rgb(var(--c-text))] placeholder-[rgb(var(--c-muted))] focus:outline-none focus:ring-2 focus:ring-green-300 focus:border-green-400"
                  />
                </div>
                <button onClick={() => sendMessage()} disabled={!input.trim() || loading}
                  className="p-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl transition disabled:opacity-40 disabled:cursor-not-allowed shrink-0">
                  <Send className="w-4 h-4" />
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {QUICK_PROMPTS.slice(0, 4).map((p, i) => (
                  <button key={i} onClick={() => sendMessage(p.text)} className="text-[9px] px-2 py-0.5 bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] rounded-full text-[rgb(var(--c-muted))] hover:text-green-600 hover:border-green-300 transition">{p.icon} {p.text.slice(0, 30)}...</button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SMART INSIGHTS */}
      {tab === 'insights' && (
        <div className="space-y-3">
          {insights.filter(i => !dismissed.includes(i.id)).map(insight => (
            <div key={insight.id} className={`border rounded-2xl p-4 ${INSIGHT_BG[insight.type]}`}>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-white dark:bg-gray-800 rounded-xl flex items-center justify-center text-2xl shrink-0 shadow-sm">{insight.icon}</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{insight.title}</p>
                    <Badge color={INSIGHT_COLORS[insight.type]} size="xs">{insight.type}</Badge>
                    <Badge color={insight.impact === 'High' ? 'red' : insight.impact === 'Medium' ? 'amber' : 'green'} size="xs">{insight.impact} Impact</Badge>
                  </div>
                  <p className="text-xs text-[rgb(var(--c-muted))] leading-relaxed mb-3">{insight.message}</p>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 text-xs text-[rgb(var(--c-muted))]">
                      <span>🎯 AI Confidence:</span>
                      <ProgressBar value={insight.confidence} max={100} color={insight.confidence >= 85 ? 'green' : 'amber'} height="h-1.5" className="w-20" />
                      <span className="font-bold">{insight.confidence}%</span>
                    </div>
                    <div className="flex gap-2 ml-auto">
                      <Button size="xs" variant="secondary" onClick={() => { setDismissed(p => [...p, insight.id]); toast.success('Insight dismissed.'); }}>Dismiss</Button>
                      <Button size="xs" onClick={() => toast.success(`Opening ${insight.module}...`)}>{insight.action} →</Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {insights.filter(i => !dismissed.includes(i.id)).length === 0 && (
            <div className="text-center py-16 bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl">
              <p className="text-5xl mb-3">🎉</p>
              <p className="text-xl font-extrabold text-green-600">All caught up!</p>
              <p className="text-sm text-[rgb(var(--c-muted))] mt-1">No pending AI insights right now. Check back in a few hours.</p>
              <Button className="mt-4" variant="secondary" icon={<RefreshCw className="w-4 h-4" />} onClick={() => { setDismissed([]); toast.success('Insights refreshed!'); }}>Refresh Insights</Button>
            </div>
          )}
        </div>
      )}

      {/* HISTORY */}
      {tab === 'history' && (
        <div className="space-y-3">
          <p className="text-sm font-bold text-[rgb(var(--c-text))]">Recent AI Conversations</p>
          {chatHistory.map(h => (
            <div key={h.id} onClick={() => { toast.success(`Loading: ${h.title}`); setTab('chat'); }}
              className="flex items-center gap-4 p-4 bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl hover:shadow-md hover:border-green-300 transition cursor-pointer">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-600 rounded-xl flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <p className="font-bold text-sm text-[rgb(var(--c-text))]">{h.title}</p>
                <p className="text-xs text-[rgb(var(--c-muted))]">{h.date} · {h.messages} messages</p>
              </div>
              <ChevronRight className="w-4 h-4 text-[rgb(var(--c-muted))]" />
            </div>
          ))}
        </div>
      )}

      {/* AI MODELS TAB - v10 */}
      {tab === 'models' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🤖 v12 Horizon Pro AI Engine" message="Agrifuture v10 uses specialized agricultural AI models fine-tuned on African farming datasets, Nigerian commodity data, and 10M+ field records." dismissible/>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Active AI Models">
              <div className="space-y-3">
                {[
                  { name:'CropAdvisor-v3', type:'Crop Planning', accuracy:94.2, lastTrained:'Oct 2023', datasets:'48M records', status:'active', description:'Recommends optimal crop rotations, planting dates, variety selection based on soil, weather and market.' },
                  { name:'YieldPredictor-v2', type:'Yield Forecasting', accuracy:91.8, lastTrained:'Sep 2023', datasets:'28M records', status:'active', description:'Predicts field-level yield up to 12 weeks ahead using NDVI, weather and historical data.' },
                  { name:'PestPatrol-v4', type:'Pest & Disease', accuracy:97.1, lastTrained:'Oct 2023', datasets:'15M images', status:'active', description:'Image and symptom-based pest/disease identification with treatment recommendations.' },
                  { name:'PriceOracle-v2', type:'Market Intelligence', accuracy:88.4, lastTrained:'Weekly', datasets:'Real-time feeds', status:'active', description:'Commodity price forecasting for 32 Nigerian and African crops, 7-day ahead predictions.' },
                  { name:'CarbonCalc-v1', type:'Carbon Accounting', accuracy:95.0, lastTrained:'Aug 2023', datasets:'2.4M farms', status:'beta', description:'Scope 1, 2, 3 farm emissions calculation and sequestration estimation.' },
                ].map(m => (
                  <div key={m.name} className={`p-4 rounded-2xl border ${m.status==='active'?'border-green-200 bg-green-50/30 dark:bg-green-900/5':'border-amber-200 bg-amber-50/30 dark:bg-amber-900/5'}`}>
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="flex items-center gap-2"><p className="font-extrabold text-sm">{m.name}</p><Badge color={m.status==='active'?'green':'amber'} dot size="xs">{m.status}</Badge></div>
                        <p className="text-[10px] text-[rgb(var(--c-muted))]">{m.type} · Trained: {m.lastTrained} · {m.datasets}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-black text-green-600">{m.accuracy}%</p>
                        <p className="text-[9px] text-[rgb(var(--c-muted))]">accuracy</p>
                      </div>
                    </div>
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">{m.description}</p>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="📊 Model Performance Metrics">
              <div className="space-y-4">
                {[['CropAdvisor-v3',94.2,'green'],['PestPatrol-v4',97.1,'green'],['CarbonCalc-v1',95.0,'teal'],['YieldPredictor-v2',91.8,'blue'],['PriceOracle-v2',88.4,'amber']].map(([name,acc,color]) => (
                  <div key={name}>
                    <div className="flex justify-between text-xs mb-1"><span className="font-bold">{name}</span><span className="font-extrabold">{acc}%</span></div>
                    <ProgressBar value={acc} max={100} color={color} height="h-2"/>
                  </div>
                ))}
                <div className="mt-4 p-3 bg-[rgb(var(--c-bg))] rounded-xl text-xs text-[rgb(var(--c-muted))]">
                  <p className="font-bold mb-1">🔄 Model Update Schedule</p>
                  <p>CropAdvisor: Monthly re-training · PestPatrol: Weekly image sync · PriceOracle: Daily feed refresh</p>
                </div>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* AUTOMATION TAB - v10 */}
      {tab === 'automation' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="⚡ AI-Driven Farm Automation" message="Set up rules that trigger automatic actions based on AI predictions, sensor readings, or calendar events. No-code automation builder." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Active Rules','7','green'],['Triggered Today','3','blue'],['Actions Executed','142 this month','teal'],['Time Saved','4.2 hrs/week','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="⚡ Automation Rules" headerRight={<Button size="xs" icon={<Plus className="w-3 h-3"/>} onClick={() => toast.success('Automation builder opened!')}>New Rule</Button>}>
            <div className="space-y-3">
              {[
                { name:'Auto-Alert: Critical Pest', trigger:'When pest severity = critical', action:'Send Telegram + Email + Create urgent task', active:true, runs:12 },
                { name:'Auto-Schedule: Irrigation', trigger:'When soil moisture < 35% AND no rain forecast 24h', action:'Add irrigation task to next available slot', active:true, runs:28 },
                { name:'Auto-Reorder: Low Stock', trigger:'When inventory item falls below reorder point', action:'Create supply order draft for approval', active:true, runs:7 },
                { name:'Auto-Harvest Alert', trigger:'When crop NDVI maturity > 92% OR days in field > 180', action:'Notify farm manager + create harvest plan draft', active:true, runs:3 },
                { name:'Price Spike Sell Signal', trigger:'When crop price rises > 8% in 3 days AND stock available', action:'Send sell signal alert to farmer', active:true, runs:5 },
                { name:'Carbon Credit Auto-Log', trigger:'When cover crop planting confirmed', action:'Log carbon sequestration activity in registry', active:false, runs:0 },
                { name:'Weather Delay Warning', trigger:'When heavy rain (>20mm) forecast within 24h AND spray task scheduled', action:'Postpone spray task by 2 days automatically', active:true, runs:4 },
              ].map(rule => (
                <div key={rule.name} className={`flex items-start gap-4 p-4 rounded-2xl border ${rule.active?'border-green-200 bg-green-50/20 dark:bg-green-900/5':'border-[rgb(var(--c-border))] opacity-60'}`}>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-extrabold text-xs">{rule.name}</p>
                      {rule.active && <Badge color="green" dot size="xs">active</Badge>}
                    </div>
                    <p className="text-[10px] text-amber-700 dark:text-amber-400 mb-0.5">🔔 IF: {rule.trigger}</p>
                    <p className="text-[10px] text-blue-700 dark:text-blue-400">⚡ THEN: {rule.action}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-bold">{rule.runs}×</p>
                    <p className="text-[9px] text-[rgb(var(--c-muted))]">executed</p>
                    <button onClick={() => toast.success(rule.active ? 'Rule disabled' : 'Rule enabled')} className="mt-1 text-[10px] text-blue-600 font-bold hover:underline">{rule.active ? 'Disable' : 'Enable'}</button>
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {/* AI PREDICTIONS TAB - v10 */}
      {tab === 'predictions' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Next 30d Revenue Forecast','$24,600 ± 8%','green'],['Yield Risk Level','Low (84/100)','teal'],['Pest Outbreak Risk','Medium (3 fields)','amber'],['Carbon Balance (Q4)','Net positive','blue']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="🔮 30-Day Revenue Prediction">
              <ResponsiveContainer width="100%" height={180}>
                <ComposedChart data={[
                  {day:'W1',actual:8400,predicted:8200,lower:7800,upper:8600},{day:'W2',actual:6800,predicted:7100,lower:6600,upper:7600},
                  {day:'W3',predicted:9200,lower:8400,upper:10000},{day:'W4',predicted:7100,lower:6400,upper:7800},{day:'W5',predicted:8900,lower:8000,upper:9800},
                ]}>
                  <XAxis dataKey="day" tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <YAxis tickFormatter={v=>`$${v/1000}k`} tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <Tooltip formatter={(v,n) => [`$${v?.toLocaleString()}`,n]}/>
                  <Legend iconSize={8} wrapperStyle={{fontSize:10}}/>
                  <Bar dataKey="actual" name="Actual" fill="#22c55e" radius={[4,4,0,0]} barSize={20}/>
                  <Line type="monotone" dataKey="predicted" name="AI Forecast" stroke="#3b82f6" strokeWidth={2.5} strokeDasharray="5 3" dot={false}/>
                </ComposedChart>
              </ResponsiveContainer>
              <p className="text-[10px] text-[rgb(var(--c-muted))] mt-2">Model: YieldPredictor-v2 + PriceOracle-v2 · Confidence: 87% · Updated: 2h ago</p>
            </DataCard>
            <DataCard title="⚠️ Risk Forecast — Next 30 Days">
              <div className="space-y-3">
                {[
                  { risk:'Aphid outbreak — Field K', probability:68, impact:'Medium', window:'Days 8–14', recommendation:'Proactive scouting recommended. Monitor NDVI.', color:'amber' },
                  { risk:'Rainfall deficit — Field E', probability:54, impact:'High', window:'Days 5–20', recommendation:'Pre-position drip irrigation equipment. Book water tanker.', color:'red' },
                  { risk:'Rice price decline', probability:42, impact:'Medium', window:'Days 18–30', recommendation:'Consider selling 60% of rice stock by Day 15.', color:'amber' },
                  { risk:'Equipment failure — S780', probability:31, impact:'High', window:'Days 12–20', recommendation:'Schedule preventive maintenance before harvest season.', color:'amber' },
                ].map(r => (
                  <div key={r.risk} className={`p-3.5 rounded-xl border ${r.color==='red'?'border-red-200 bg-red-50 dark:bg-red-900/10':'border-amber-200 bg-amber-50 dark:bg-amber-900/10'}`}>
                    <div className="flex items-start justify-between mb-1.5">
                      <p className="font-extrabold text-xs">{r.risk}</p>
                      <Badge color={r.color} size="xs">{r.probability}% prob.</Badge>
                    </div>
                    <p className="text-[9px] text-[rgb(var(--c-muted))] mb-1">⏱ {r.window} · Impact: {r.impact}</p>
                    <p className="text-[10px] font-bold text-[rgb(var(--c-text))]">💡 {r.recommendation}</p>
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}
      {/* TRAINING DATA — v11 */}
      {tab === 'training_data' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="📚 AI Model Training Data" message="Your farm data contributes to improving Agrifuture AI models. All data is anonymized. You can opt out at any time in Privacy Settings." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Your Data Points','124,840','blue'],['Contributing Since','Jan 2021','teal'],['AI Accuracy Boost','↑ 8.4% your contribution','green'],['Data Reward Points','2,840 pts','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📊 Your Farm Data Contributions">
              <div className="space-y-3">
                {[
                  { type:'Sensor Readings', count:'84,200', quality:'High', models:['YieldPredictor','PestPatrol'], contribution:'Largest contributor to irrigation optimization model' },
                  { type:'Yield Records', count:'18 seasons', quality:'Excellent', models:['YieldPredictor-v2','CarbonCalc'], contribution:'Ground truth data for yield forecasting accuracy' },
                  { type:'Pest Reports + Outcomes', count:'124 incidents', quality:'High', models:['PestPatrol-v4'], contribution:'Treatment effectiveness data — helps train AI recommendations' },
                  { type:'Lab Results (Soil)', count:'18 tests', quality:'Excellent', models:['CropAdvisor-v3'], contribution:'Nutrient response curves for Nigerian soils' },
                  { type:'Market Sales Records', count:'280 transactions', quality:'Medium', models:['PriceOracle-v2'], contribution:'Local price discovery for Nasarawa commodities' },
                  { type:'Weather + Crop Correlation', count:'1,248 data pairs', quality:'High', models:['YieldPredictor','PriceOracle'], contribution:'Rainfall-yield correlation for Nigerian rice varieties' },
                ].map(d => (
                  <div key={d.type} className="p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-extrabold text-xs">{d.type}</p>
                      <div className="flex gap-1.5">
                        <Badge color="blue" size="xs">{d.count}</Badge>
                        <Badge color={d.quality === 'Excellent' ? 'green' : 'teal'} size="xs">{d.quality}</Badge>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1 mb-1">
                      {d.models.map(m => <Badge key={m} color="purple" size="xs">{m}</Badge>)}
                    </div>
                    <p className="text-[9px] text-[rgb(var(--c-muted))]">{d.contribution}</p>
                  </div>
                ))}
              </div>
            </DataCard>
            <div className="space-y-5">
              <DataCard title="🎁 Data Reward Programme">
                <div className="space-y-3">
                  <div className="bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-900/10 dark:to-yellow-900/10 border border-amber-200 rounded-2xl p-4">
                    <p className="font-extrabold text-amber-700 text-lg">2,840 Reward Points</p>
                    <p className="text-xs text-amber-600">≈ $28.40 credit against subscription</p>
                    <ProgressBar value={2840} max={5000} color="amber" height="h-2" showPct className="mt-2"/>
                    <p className="text-[9px] text-amber-600 mt-1">2,160 pts to next reward tier (Gold)</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-bold">Recent Points Earned</p>
                    {[
                      { action:'Sensor data sync (October)', pts:+480, date:'Oct 31' },
                      { action:'Lab result uploaded', pts:+120, date:'Oct 5' },
                      { action:'Pest report completed (7 fields)', pts:+84, date:'Oct 3' },
                      { action:'Harvest yield recorded', pts:+200, date:'Sep 28' },
                    ].map(r => (
                      <div key={r.action} className="flex items-center justify-between text-xs p-2 bg-[rgb(var(--c-bg))] rounded-xl">
                        <span className="text-[rgb(var(--c-muted))]">{r.action}</span>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-amber-600">+{r.pts} pts</span>
                          <span className="text-[9px] text-[rgb(var(--c-muted))]">{r.date}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </DataCard>
              <DataCard title="🔒 Data Sharing Controls">
                <div className="space-y-3">
                  {[
                    { label:'Contribute sensor data for AI training', enabled:true },
                    { label:'Share anonymized yield records', enabled:true },
                    { label:'Include in regional benchmarking', enabled:true },
                    { label:'Share pesticide usage patterns', enabled:false },
                    { label:'Contribute financial records', enabled:false },
                  ].map(ctrl => (
                    <div key={ctrl.label} className="flex items-center gap-3 p-2 bg-[rgb(var(--c-bg))] rounded-xl">
                      <Toggle checked={ctrl.enabled} onChange={v => toast.success(`${ctrl.label}: ${v ? 'on' : 'off'}`)}/>
                      <p className="text-xs flex-1">{ctrl.label}</p>
                    </div>
                  ))}
                </div>
              </DataCard>
            </div>
          </div>
        </div>
      )}

      {/* EXPLAINABILITY — v11 */}
      {tab === 'explainability' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🔬 AI Explainability Dashboard" message="Understand WHY the AI makes each recommendation. Agrifuture uses interpretable ML — no black boxes. Each prediction includes confidence scores and key feature contributions." dismissible/>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="🌾 Yield Prediction Explanation — Field X (Rice)">
              <div className="space-y-3">
                <div className="p-3 bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-xl text-center">
                  <p className="text-3xl font-black text-green-600">12.4 t/ha</p>
                  <p className="text-xs text-green-700 mt-0.5">Predicted yield — 92% confidence</p>
                </div>
                <p className="text-xs font-bold">Key Factors Driving This Prediction:</p>
                <div className="space-y-2">
                  {[
                    { factor:'Soil moisture (62% — optimal)', impact:+2.4, direction:'positive' },
                    { factor:'Soil pH (6.4 — ideal for rice)', impact:+1.8, direction:'positive' },
                    { factor:'Historical yield (Field X 3yr avg)', impact:+1.2, direction:'positive' },
                    { factor:'Current nitrogen level (48 mg/kg)', impact:+0.8, direction:'positive' },
                    { factor:'Pest risk: medium (aphids)', impact:-0.6, direction:'negative' },
                    { factor:'Rainfall forecast (slightly low Oct)', impact:-0.4, direction:'negative' },
                    { factor:'Days to harvest: 12 (on schedule)', impact:+0.2, direction:'positive' },
                  ].map(f => (
                    <div key={f.factor}>
                      <div className="flex justify-between text-[10px] mb-0.5">
                        <span className="text-[rgb(var(--c-muted))]">{f.factor}</span>
                        <span className={`font-extrabold ${f.direction === 'positive' ? 'text-green-600' : 'text-red-500'}`}>{f.direction === 'positive' ? '+' : ''}{f.impact} t/ha</span>
                      </div>
                      <div className="h-2 bg-[rgb(var(--c-border))] rounded-full overflow-hidden flex">
                        {f.direction === 'positive' 
                          ? <div className="h-full bg-green-500 rounded-full" style={{ width:`${(f.impact/3)*100}%` }}/>
                          : <div className="h-full bg-red-400 rounded-r-full ml-auto" style={{ width:`${(Math.abs(f.impact)/3)*100}%` }}/>
                        }
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </DataCard>
            <DataCard title="🐛 Pest Alert Explanation — Aphids (Field X)">
              <div className="space-y-3">
                <div className="p-3 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 rounded-xl text-center">
                  <p className="text-2xl font-black text-amber-600">Medium Risk</p>
                  <p className="text-xs text-amber-700">82% confidence · Action threshold: HIGH risk</p>
                </div>
                <p className="text-xs font-bold">Evidence used by AI PestPatrol-v4:</p>
                <div className="space-y-2">
                  {[
                    { evidence:'Scout count: 18 aphids/leaf', weight:0.38, impact:'Primary signal' },
                    { evidence:'Temperature 28°C (aphid-favourable)', weight:0.24, impact:'Promotes reproduction' },
                    { evidence:'Humidity 68% (moderate)', weight:0.14, impact:'Neutral to aphids' },
                    { evidence:'No predator detected (last 7d)', weight:0.18, impact:'No biological control' },
                    { evidence:'Historical: Field X had aphids Oct 2022', weight:0.06, impact:'Seasonal pattern match' },
                  ].map(e => (
                    <div key={e.evidence} className="p-2.5 bg-[rgb(var(--c-bg))] rounded-xl">
                      <div className="flex items-center justify-between mb-0.5">
                        <p className="text-[10px] font-semibold">{e.evidence}</p>
                        <span className="text-[9px] font-extrabold text-blue-600">{(e.weight*100).toFixed(0)}% weight</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <ProgressBar value={e.weight*100} max={100} color="blue" height="h-1.5" className="flex-1"/>
                        <span className="text-[9px] text-[rgb(var(--c-muted))] w-28 shrink-0">{e.impact}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-3 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 rounded-xl">
                  <p className="text-[10px] font-bold text-blue-700">💡 Why not HIGH risk?</p>
                  <p className="text-[9px] text-blue-600">Aphid count (18/leaf) is below the economic threshold (25/leaf). Natural predators absent but population not yet explosive. Monitor for 3 days then reassess.</p>
                </div>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* AI AGENT — v11 */}
      {tab === 'agent' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🤖 Autonomous AI Farm Agent — Beta" message="The Agrifuture Agent monitors your farm 24/7 and can take pre-approved actions automatically — like creating tasks, sending alerts, or scheduling irrigation. You set the guardrails." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Agent Status','Active — watching','green'],['Actions Taken (7d)','14 auto-actions','teal'],['Actions Prevented','3 (overridden)','amber'],['Next Scheduled Check','4 min','blue']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📋 Agent Action Log — Last 7 Days">
              <div className="space-y-2">
                {[
                  { time:'Today 09:12', action:'Created irrigation task', detail:'Field M moisture below 30%. Created: "Urgent: Irrigate Field M" assigned to Chukwudi.', outcome:'Task created + SMS sent', type:'task', auto:true },
                  { time:'Today 06:44', action:'Sent pest alert to Telegram', detail:'Armyworm risk elevated in Field K based on trap count + weather. Alert dispatched to #pest-alerts channel.', outcome:'Alert delivered to 4 users', type:'alert', auto:true },
                  { time:'Yesterday 14:20', action:'Rescheduled irrigation', detail:'Rain forecast of 18mm for Tuesday confirmed. Cancelled Field Z irrigation for Tue and rescheduled to Thursday.', outcome:'₦480 water cost saved', type:'irrigation', auto:true },
                  { time:'Yesterday 10:05', action:'[BLOCKED] Auto-purchase order', detail:'Agent detected Tomato seed stock at 5 units (critical). Attempted to create PO to AgroMart. Blocked: budget limit exceeded.', outcome:'Notified admin for approval', type:'purchase', auto:false },
                  { time:'Oct 12, 15:30', action:'Harvest window notification', detail:'Field Z cabbage reached 91% maturity. Sent 5-day harvest window alert to Farm Manager.', outcome:'Sarah Johnson notified', type:'harvest', auto:true },
                  { time:'Oct 11, 08:00', action:'Daily farm briefing sent', detail:'Morning summary: 3 fields need water, 1 pest alert, 2 tasks overdue, market rice price +4.2%', outcome:'Delivered to WhatsApp + Email', type:'briefing', auto:true },
                ].map((log, i) => (
                  <div key={i} className={`p-3 rounded-xl border ${!log.auto ? 'border-red-200 bg-red-50/10' : 'border-[rgb(var(--c-border))]'}`}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm">{log.type === 'task' ? '📋' : log.type === 'alert' ? '🚨' : log.type === 'purchase' ? '🛒' : log.type === 'harvest' ? '🌾' : log.type === 'irrigation' ? '💧' : '📊'}</span>
                      <p className="font-bold text-xs flex-1">{log.action}</p>
                      <Badge color={log.auto ? 'green' : 'red'} size="xs">{log.auto ? 'Auto-executed' : 'Blocked'}</Badge>
                      <span className="text-[9px] text-[rgb(var(--c-muted))] shrink-0">{log.time}</span>
                    </div>
                    <p className="text-[9px] text-[rgb(var(--c-muted))] mb-1">{log.detail}</p>
                    <p className="text-[9px] font-bold text-green-600">↪ {log.outcome}</p>
                  </div>
                ))}
              </div>
            </DataCard>
            <div className="space-y-5">
              <DataCard title="⚙️ Agent Guardrails & Permissions">
                <div className="space-y-3">
                  <AlertBanner type="warning" title="Review agent permissions carefully" message="Autonomous actions are permanent. Set strict guardrails for financial and purchase actions."/>
                  {[
                    { action:'Create tasks & assign to staff', allowed:true, limit:'Unlimited' },
                    { action:'Send alerts via Telegram/Email/SMS', allowed:true, limit:'Max 10/day' },
                    { action:'Auto-schedule irrigation', allowed:true, limit:'≤ 5,000L per event' },
                    { action:'Auto-reschedule spraying (weather)', allowed:true, limit:'Postpone only, not cancel' },
                    { action:'Create purchase orders', allowed:false, limit:'Requires admin approval' },
                    { action:'Send customer notifications', allowed:false, limit:'Requires Farm Manager' },
                    { action:'Modify financial records', allowed:false, limit:'Permanently disabled' },
                  ].map(g => (
                    <div key={g.action} className="flex items-center gap-3 p-2.5 bg-[rgb(var(--c-bg))] rounded-xl">
                      <div className={`w-3 h-3 rounded-full shrink-0 ${g.allowed ? 'bg-green-500' : 'bg-red-400'}`}/>
                      <div className="flex-1">
                        <p className="text-[10px] font-bold">{g.action}</p>
                        <p className="text-[9px] text-[rgb(var(--c-muted))]">{g.limit}</p>
                      </div>
                      <Toggle checked={g.allowed} onChange={v => toast.success(`${g.action}: ${v ? 'allowed' : 'blocked'}`)}/>
                    </div>
                  ))}
                </div>
              </DataCard>
              <DataCard title="🌅 Daily Farm Briefing Preview">
                <div className="bg-gray-900 rounded-2xl p-4 font-mono text-xs text-green-400 space-y-1">
                  <p className="text-gray-400">// Agrifuture AI Agent — Morning Briefing</p>
                  <p>📅 <span className="text-white">Tuesday Oct 15, 06:00 WAT</span></p>
                  <p>🌤️ Weather: <span className="text-yellow-300">28°C, clear → rain Tue 42mm</span></p>
                  <p>⚠️ Urgent: <span className="text-red-400">Field M moisture critical (24%)</span></p>
                  <p>📋 Overdue tasks: <span className="text-amber-300">2 (Field E fert, Equipment service)</span></p>
                  <p>📈 Market: <span className="text-green-400">Rice +4.2% → HOLD — forecast higher</span></p>
                  <p>🚁 Drone: <span className="text-white">Mission OP-2411 Field M 09:00</span></p>
                  <p>💰 Finance: <span className="text-amber-300">Invoice #2411 due in 3 days</span></p>
                  <p className="text-gray-500 mt-2">// 6 recommended actions queued</p>
                </div>
              </DataCard>
            </div>
          </div>
        </div>
      )}


      {tab === 'decision_tree' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🌳 AI Decision Tree Engine" message="Step-by-step diagnostic and decision support for complex farm management problems. Evidence-based recommendations with confidence levels." dismissible/>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="🌳 Active Decision: What to do about Field E?">
              <div className="space-y-4">
                {[
                  {level:0,q:'Is the problem yield decline or soil degradation?',a:'Both — SHI 48, yield 3.5 t/ha vs 5.4 potential',confidence:96},
                  {level:1,q:'Is soil pH in acceptable range?',a:'No — pH 5.6, target 6.5. Aluminium toxicity likely.',confidence:94},
                  {level:2,q:'Is organic matter deficient?',a:'Yes — OM 0.82%, well below 2.5% target',confidence:98},
                  {level:3,q:'Is compaction a factor?',a:'Yes — bulk density 1.68 g/cm³ (threshold 1.6)',confidence:88},
                  {level:4,q:'Is there budget for full rehabilitation?',a:'Yes — ₦180,000 available Q4 2023',confidence:72},
                ].map((step,i) => (
                  <div key={i} className="flex gap-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shrink-0 text-white ${i<4?'bg-green-500':'bg-blue-500'}`}>{i+1}</div>
                    <div className="flex-1 pb-3 border-b border-[rgb(var(--c-border))] last:border-0">
                      <p className="text-[10px] text-[rgb(var(--c-muted))]">{step.q}</p>
                      <p className="font-semibold text-xs mt-0.5">{step.a}</p>
                      <p className="text-[8px] text-blue-500 mt-0.5">AI confidence: {step.confidence}%</p>
                    </div>
                  </div>
                ))}
                <div className="p-3.5 bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-2xl">
                  <p className="font-extrabold text-green-700 text-sm mb-2">✅ AI Recommendation — Field E Rehabilitation</p>
                  <ol className="space-y-1.5 text-[10px] text-[rgb(var(--c-muted))]">
                    <li>1. Apply dolomite lime 2 t/ha immediately (raises pH to 6.5, adds Ca+Mg)</li>
                    <li>2. Deep rip subsoil to 45cm depth — break compaction layer</li>
                    <li>3. Apply biochar 2 t/ha + compost 6 t/ha — rebuild OM</li>
                    <li>4. Plant sunn hemp cover crop — N fixation, OM addition, biological activity</li>
                    <li>5. Install drip irrigation — replace flood irrigation (reduces compaction)</li>
                    <li>6. Switch to SAMMAZ 55 next season — more tolerant of lower SHI</li>
                  </ol>
                  <p className="text-[9px] font-bold text-green-600 mt-2">Expected outcome: SHI 68+ within 2 seasons. Yield 5.0 t/ha within 3 seasons.</p>
                </div>
              </div>
            </DataCard>
            <DataCard title="🎯 Recent AI Diagnoses">
              {[
                {crop:'Rice — Field X',problem:'Blast susceptibility in humid conditions',diagnosis:'Humidity >85% + dense canopy → Tricyclazole spray recommended',outcome:'Applied Oct 8. No visible blast observed.',status:'resolved',date:'Oct 8'},
                {crop:'Potato — Field M',problem:'Aphid population explosion',diagnosis:'Warm dry Oct conditions + natural enemies depleted → Chemical intervention required',outcome:'Spray ordered — pending today',status:'active',date:'Oct 14'},
                {crop:'Maize — Field E',problem:'Stunted growth at V4',diagnosis:'Water stress + pH toxicity + compaction — triple constraint',outcome:'Rehabilitation plan initiated',status:'in_progress',date:'Oct 10'},
              ].map(d => (
                <div key={d.crop+d.date} className={`p-3 mb-3 rounded-2xl border ${d.status==='active'?'border-red-200 bg-red-50/10':d.status==='resolved'?'border-green-200 bg-green-50/10':'border-amber-200 bg-amber-50/10'}`}>
                  <div className="flex justify-between items-start mb-1">
                    <p className="font-extrabold text-xs">{d.crop}</p>
                    <Badge color={d.status==='active'?'red':d.status==='resolved'?'green':'amber'} size="xs">{d.status}</Badge>
                  </div>
                  <p className="text-[9px] text-[rgb(var(--c-muted))]">Problem: {d.problem}</p>
                  <p className="text-[9px] font-semibold mt-0.5">Diagnosis: {d.diagnosis}</p>
                  <p className="text-[9px] text-blue-600 mt-0.5">→ {d.outcome}</p>
                </div>
              ))}
            </DataCard>
          </div>
        </div>
      )}

      {tab === 'market_ai' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="📈 AI Market Intelligence Engine" message="Real-time price prediction, demand forecasting, and sell-timing recommendations powered by market data and historical patterns." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Predicted Rice Price (Jan)','₦5,600/bag (+17%)','green'],['Best Sell Window','Jan 15–Feb 28','teal'],['Chilli Demand Forecast','High Q4 2023','blue'],['Price Accuracy (hist)','91.4% 30-day','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🤖 AI Price Forecast — Next 90 Days">
            <div className="space-y-4">
              {[
                {crop:'Rice (50kg Grade A)',current:'₦4,800',forecast_30:'₦5,100',forecast_60:'₦5,400',forecast_90:'₦5,600',trend:'strong_up',signal:'HOLD — sell January for max price',confidence:88},
                {crop:'Chilli (dried Grade A)',current:'$26/kg',forecast_30:'$28/kg',forecast_60:'$30/kg',forecast_90:'$32/kg',trend:'strong_up',signal:'HOLD — export Q1 2024 for peak',confidence:82},
                {crop:'Cabbage (per crate)',current:'₦8,400',forecast_30:'₦12,000',forecast_60:'₦16,000',forecast_90:'₦18,400',trend:'strong_up',signal:'Harvest Oct 20–25 and sell immediately — festive season approaching',confidence:91},
                {crop:'Potato (50kg bag)',current:'₦18,000',forecast_30:'₦16,000',forecast_60:'₦14,000',forecast_90:'₦12,400',trend:'down',signal:'SELL NOW — price decline expected. Harvest on schedule.',confidence:79},
              ].map(f => (
                <div key={f.crop} className={`p-4 rounded-2xl border ${f.trend==='strong_up'?'border-green-200 bg-green-50/10':'border-red-200 bg-red-50/10'}`}>
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-extrabold text-sm">{f.crop}</p>
                    <Badge color={f.trend==='strong_up'?'green':'red'} size="xs">{f.trend==='strong_up'?'📈 Rising':'📉 Falling'} · {f.confidence}% confidence</Badge>
                  </div>
                  <div className="grid grid-cols-4 gap-3 text-[10px] mb-2">
                    {[['Current',f.current,'gray'],['30-day',f.forecast_30,'blue'],['60-day',f.forecast_60,'teal'],['90-day',f.forecast_90,'green']].map(([l,v,c]) => (
                      <div key={l} className="text-center bg-[rgb(var(--c-bg))] rounded-xl p-1.5">
                        <p className="text-[rgb(var(--c-muted))]">{l}</p>
                        <p className={`font-extrabold ${c==='green'?'text-green-600':c==='blue'?'text-blue-600':c==='teal'?'text-teal-600':'text-[rgb(var(--c-text))]'}`}>{v}</p>
                      </div>
                    ))}
                  </div>
                  <div className={`text-[10px] font-bold ${f.trend==='strong_up'?'text-green-600':'text-red-600'}`}>
                    🤖 AI Signal: {f.signal}
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'model_performance' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="📊 AI Model Performance Monitor" message="Track prediction accuracy, model drift, and data quality across all AI models deployed on your farm." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Models Active','6','green'],['Avg Accuracy','84.2%','teal'],['Predictions Made (30d)','2,840','blue'],['Model Drift Alerts','1 (yield model)','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🧠 Model Performance Dashboard">
            <DataTable
              columns={[
                {key:'model',label:'Model Name'},
                {key:'version',label:'Version'},
                {key:'purpose',label:'Purpose'},
                {key:'accuracy',label:'Accuracy',render:v=><span className={`font-extrabold ${v>=85?'text-green-600':v>=75?'text-blue-500':'text-amber-500'}`}>{v}%</span>},
                {key:'predictions_30d',label:'Predictions/30d',render:v=><span>{v.toLocaleString()}</span>},
                {key:'last_trained',label:'Last Trained'},
                {key:'drift',label:'Drift',render:v=><Badge color={v<5?'green':v<10?'amber':'red'} size="xs">{v}%</Badge>},
                {key:'status',label:'Status',render:v=><Badge color={v==='healthy'?'green':v==='warning'?'amber':'red'} dot size="xs">{v}</Badge>},
              ]}
              rows={[
                {model:'Crop Yield Predictor',version:'v3.2',purpose:'Predict season yield 8 weeks before harvest',accuracy:88,predictions_30d:248,last_trained:'Sep 1, 2023',drift:8,status:'warning'},
                {model:'Pest Risk Classifier',version:'v2.4',purpose:'Predict pest outbreak probability from sensor+weather',accuracy:82,predictions_30d:1440,last_trained:'Oct 1, 2023',drift:3,status:'healthy'},
                {model:'Irrigation Optimizer',version:'v4.1',purpose:'Calculate optimal irrigation timing and volume',accuracy:91,predictions_30d:720,last_trained:'Oct 5, 2023',drift:2,status:'healthy'},
                {model:'Price Forecast Engine',version:'v1.8',purpose:'Forecast crop prices 30–60 days ahead',accuracy:76,predictions_30d:180,last_trained:'Sep 15, 2023',drift:4,status:'healthy'},
                {model:'Equipment Failure Predictor',version:'v1.2',purpose:'Predict maintenance needs from telemetry',accuracy:79,predictions_30d:168,last_trained:'Aug 20, 2023',drift:6,status:'healthy'},
                {model:'Carbon Flux Estimator',version:'v2.0',purpose:'Estimate daily carbon sink/source balance',accuracy:84,predictions_30d:84,last_trained:'Sep 28, 2023',drift:2,status:'healthy'},
              ]}
            />
            <div className="mt-3 p-3 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 rounded-xl text-xs">
              <p className="font-bold text-amber-700 mb-1">⚠️ Drift Alert: Crop Yield Predictor</p>
              <p className="text-[rgb(var(--c-muted))]">8% concept drift detected — model accuracy declining as 2023 growing conditions deviate from training data. Retrain recommended with Oct 2023 harvest data after collection.</p>
              <button onClick={() => toast.success('Model retrain scheduled for Oct 20')} className="mt-1.5 text-[9px] font-bold text-amber-600 hover:underline">Schedule Retrain</button>
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'ask_ai' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="💬 Ask the Farm AI" message="Natural language interface to your farm's AI. Ask about any aspect of your farm and get data-backed answers." dismissible/>
          <DataCard title="💬 Recent AI Queries & Responses">
            <div className="space-y-4">
              {[
                {
                  q:'Why is Field E performing so poorly this season?',
                  a:'Field E's poor performance has 3 root causes: (1) Soil Health Index is 48/100 — organic matter is critically low at 1.1%, and pH 5.4 is too acidic for maize (target 5.8–6.5). (2) Water stress — NDVI data shows significant canopy stress from Oct 2 especially in the eastern section, correlating with SM-FE-01 readings below 20% VWC. (3) Sub-optimal variety — SAMMAZ 15 yield potential is 5.4 t/ha but your inputs are not supporting that. I recommend: immediate irrigation (8.2mm), lime application (500 kg/ha dolomite this week), and switching to SAMMAZ 55 (drought-tolerant) next season.',
                  timestamp:'Today 08:12',sources:['Field E sensor data','Lab results Oct 1','SAMMAZ variety database','Soil health index calculation']
                },
                {
                  q:'When is the best time to sell my rice for maximum profit?',
                  a:'Based on 3 years of price data from Lagos and Abuja markets, rice prices peak in January–February when post-harvest supply is exhausted. Your Oct 14 harvest yield is ~560 kg. At current Oct price (₦3,800/50kg bag), revenue = ₦42,560. If you store until February (est. ₦5,600/bag), revenue = ₦62,720 — a +₦20,160 (47%) improvement. Storage cost for 3-4 months: ~₦8,000. Net gain from storage: ~₦12,000. Recommendation: Store and sell Jan–Feb unless immediate cash flow is needed.',
                  timestamp:'Yesterday 14:30',sources:['Price history database','Oct harvest batch BATCH-2411','Storage cost model']
                },
              ].map(qa => (
                <div key={qa.q} className="space-y-2">
                  <div className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm shrink-0">👤</div>
                    <div className="p-3 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 rounded-2xl rounded-tl-none flex-1">
                      <p className="text-sm font-semibold">{qa.q}</p>
                      <p className="text-[9px] text-[rgb(var(--c-muted))] mt-1">{qa.timestamp}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 ml-4">
                    <div className="w-7 h-7 rounded-full bg-green-500 flex items-center justify-center text-white text-sm shrink-0">🧠</div>
                    <div className="flex-1">
                      <div className="p-3 bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-2xl rounded-tl-none">
                        <p className="text-xs leading-relaxed">{qa.a}</p>
                      </div>
                      <div className="flex gap-1.5 flex-wrap mt-1.5">
                        <span className="text-[8px] text-[rgb(var(--c-muted))]">Sources used:</span>
                        {qa.sources.map(s => <Badge key={s} color="gray" size="xs">{s}</Badge>)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex gap-2">
              <input className="flex-1 text-sm px-4 py-2.5 rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-green-500/30" placeholder="Ask the farm AI anything…"/>
              <Button onClick={() => toast.success('AI processing your query...')}>Ask</Button>
            </div>
          </DataCard>
        </div>
      )}

    </div>
  );
}

import { useState, useMemo } from 'react';
import { Search, ChevronRight, BookOpen, Video, MessageCircle, Star, ThumbsUp, ThumbsDown, ExternalLink, Download, Zap, Shield, BarChart2, Leaf, Clock, CheckCircle, HelpCircle, FileText, Users, Wrench } from 'lucide-react';
import { PageHeader, Button, Badge, Tabs, DataCard, SearchInput, AlertBanner, AccordionList } from '../components/ui/index.jsx';
import { useToast } from '../context/ToastContext';

const CATEGORIES = [
  { id: 'getting-started', label: 'Getting Started', icon: '🚀', color: 'green' },
  { id: 'fields', label: 'Field Management', icon: '🌾', color: 'emerald' },
  { id: 'livestock', label: 'Livestock', icon: '🐄', color: 'amber' },
  { id: 'financial', label: 'Financial', icon: '💰', color: 'blue' },
  { id: 'supply-chain', label: 'Supply Chain', icon: '🚚', color: 'purple' },
  { id: 'compliance', label: 'Compliance', icon: '🛡️', color: 'teal' },
  { id: 'reports', label: 'Reports', icon: '📊', color: 'orange' },
  { id: 'api', label: 'API & Integrations', icon: '🔌', color: 'pink' },
];

const CHANGELOG = [
  {
    version: '7.0.0',
    date: 'October 2023',
    badge: 'Latest',
    changes: [
      { type: 'new', text: 'Livestock management — herd tracking, vet visits, vaccinations, feed logs' },
      { type: 'new', text: 'Supply Chain — supplier management, purchase orders, delivery tracking' },
      { type: 'new', text: 'Compliance — certificates, incident reports, regulatory checklist' },
      { type: 'new', text: 'Crop Calendar — month/week/list views, recurring events, reminders' },
      { type: 'new', text: 'Reports — 12 report types, PDF/Excel/CSV export, scheduled delivery' },
      { type: 'new', text: '14 new UI components including GaugeChart, HeatmapGrid, TagInput, LiveBadge' },
      { type: 'new', text: 'Audit heatmap — visualize activity patterns by hour and day of week' },
      { type: 'new', text: 'Weather spray window advisor with 6-parameter safety checklist' },
      { type: 'improved', text: 'Weather page: agri-metrics, disease risk, ET tracking, crop guidance' },
      { type: 'improved', text: 'Dashboard: activity feed, AI insights, field status cards' },
      { type: 'improved', text: 'All pages: FilterBar, SearchInput, empty states, pagination' },
    ]
  },
  {
    version: '6.0.0',
    date: 'August 2023',
    badge: null,
    changes: [
      { type: 'new', text: 'Analytics page with 5-tab deep dive and advanced chart types' },
      { type: 'new', text: 'Inventory management with barcode scanning and expiry tracking' },
      { type: 'new', text: 'Marketplace with buyer profiles and price negotiation' },
      { type: 'new', text: 'Sensor management — IoT devices, calibration, real-time readings' },
      { type: 'improved', text: 'Financial: budget tracking, invoice management, multi-currency' },
    ]
  },
  {
    version: '5.0.0',
    date: 'June 2023',
    badge: null,
    changes: [
      { type: 'new', text: 'Real-time notifications with Socket.io' },
      { type: 'new', text: 'Marketplace — list and sell crops, connect with buyers' },
      { type: 'new', text: 'Data export in PDF, Excel, CSV formats' },
      { type: 'improved', text: 'Equipment: QR code generation, depreciation calculator' },
    ]
  },
];

const FAQS = {
  'getting-started': [
    { q: 'How do I add my first field?', a: 'Go to Field Management, click "Add Field", and fill in the field name, size, soil type, and current crop. You can also use the grid editor to mark different zones within your field.' },
    { q: 'How do I invite team members?', a: 'Go to Team Management > Invite Member. Enter their email and select a role (Admin, Manager, Viewer, etc.). They will receive an email invitation to join your farm account.' },
    { q: 'Can I use Agrifuture offline?', a: 'Agrifuture v10 is a web application and requires an internet connection. However, many pages cache data locally for quick loading on return visits.' },
    { q: 'How do I set up the mobile app?', a: 'Agrifuture is a Progressive Web App (PWA). On mobile, visit the URL in your browser and tap "Add to Home Screen" for an app-like experience.' },
    { q: 'What currencies are supported?', a: 'Agrifuture supports USD, NGN (Nigerian Naira), EUR, GBP, KES, GHS, and ZAR. Set your default currency in Settings > Farm Preferences.' },
  ],
  'fields': [
    { q: 'How do I track crop health on a field?', a: 'Each field card shows a health score (0-100). Click the field to open its detail page and view soil moisture, pest risk, and sensor data. The field grid visualizes different zones by growth stage.' },
    { q: 'What is the field activity log?', a: 'The activity log records all actions performed on a field — planting, irrigation, fertilizing, spraying, scouting, and harvesting. Access it from the field detail page > Activity tab.' },
    { q: 'How do I set up field sensors?', a: 'Go to the field detail page > Sensors tab. Click "Add Sensor" and enter the sensor type (soil moisture, temperature, pH, etc.), and the system will begin logging readings.' },
    { q: 'Can I mark multiple growth zones in one field?', a: 'Yes! Use the grid editor on the field detail page. Click grid cells to change their status (empty, planted, growing, ready, harvested). Each status is color-coded.' },
  ],
  'livestock': [
    { q: 'How do I add a new animal?', a: 'Go to Livestock, click "Add Animal", enter the tag ID, species, breed, weight, and health status. You can also record the dam (mother) and sire (father) for pedigree tracking.' },
    { q: 'How do I log a veterinary visit?', a: 'Open the animal detail by clicking on its card. Go to the "Vet History" tab and click "Log Visit". Enter the vet name, diagnosis, treatment, and cost.' },
    { q: 'What health statuses are available?', a: 'Animals can be marked as: healthy, sick, recovering, quarantine, pregnant, or deceased. Health status affects the color of the animal card on the herd view.' },
    { q: 'Can I track vaccinations?', a: 'Yes. From the animal detail page, go to the "Vaccinations" tab and click "Add Vaccination". Enter the vaccine name, date, next due date, and batch number.' },
  ],
  'financial': [
    { q: 'How do I record a crop sale?', a: 'Go to Financial > New Transaction, select type "Income", category "Crop Sales", enter the amount, buyer name, and crop type. You can attach an invoice number for reference.' },
    { q: 'What is a recurring transaction?', a: 'Recurring transactions (like monthly land lease or weekly labour costs) are set up once and automatically added to your records on the set interval.' },
    { q: 'How do I set a budget?', a: 'Go to Financial > Budget tab and click "Create Budget". Set category, allocated amount, and period. The budget tracker shows your actual vs planned spending.' },
    { q: 'Can I generate a P&L report?', a: 'Yes. Go to Reports > Financial Reports > Profit & Loss Statement. Select the date range and click Generate. Download as PDF or Excel.' },
  ],
  'supply-chain': [
    { q: 'How do I create a purchase order?', a: 'Go to Supply Chain, click "New Order", select a supplier, add order items with quantities and prices, and click "Create Order". The order total is calculated automatically.' },
    { q: 'How do I track delivery status?', a: 'Open any purchase order and go to the "Tracking" tab. You can view the status pipeline and update it (pending → confirmed → in_transit → delivered).' },
    { q: 'How do I rate a supplier?', a: 'Open the supplier card and click "Edit". Set the rating (0–5 stars) in the supplier form. Ratings appear on the supplier card and in analytics.' },
  ],
  'compliance': [
    { q: 'How do I track certificate expiry?', a: 'All certificates with an expiry date are automatically flagged when they expire or are within 30 days of expiry. The Compliance overview shows a color-coded status for each.' },
    { q: 'What should I do when an incident occurs?', a: 'Click "Report Incident" in Compliance. Fill in the type, severity, date, location, description, and immediate actions taken. Check "Reported to Authorities" if you notified a regulator.' },
    { q: 'What regulatory bodies are covered?', a: 'Agrifuture includes NAFDAC, SON, FMARD, NESREA, NITDA, State ADP, NASC, NPC, and FEPA. More can be entered manually in the certificate form.' },
  ],
  'reports': [
    { q: 'What report types are available?', a: 'Agrifuture v10 includes 12 report types: Farm Summary, Harvest & Yield, Financial P&L, Water Usage, Pest & Disease, Equipment, Labour, Crop Calendar, Soil Health, Livestock, Inventory, and Compliance.' },
    { q: 'Can I schedule automated reports?', a: 'Yes. On any report, click "Schedule" and set the frequency (daily, weekly, monthly) and email recipients. Reports are automatically generated and emailed on schedule.' },
    { q: 'What export formats are supported?', a: 'Reports can be exported as PDF, Excel (XLSX), CSV, and shared via email. For detailed spreadsheets, use Excel; for presentations, use PDF.' },
  ],
  'api': [
    { q: 'How do I get an API key?', a: 'Go to Settings > API & Integrations. Click "Generate API Key". Copy and store it securely — it is only shown once. Use the key in the Authorization header: Bearer YOUR_API_KEY.' },
    { q: 'What integrations are available?', a: 'Agrifuture integrates with: weather APIs (OpenWeatherMap, Weatherbit), IoT sensor platforms (Adafruit, ThingSpeak), payment gateways, and communication services (Twilio, Nodemailer).' },
    { q: 'Is there an API documentation?', a: 'Yes. API documentation is available at /api/docs (Swagger UI). The API follows REST conventions with JSON payloads and JWT authentication.' },
  ],
};

const QUICK_GUIDES = [
  { title: 'Setting Up Your Farm', icon: '🏡', time: '5 min', steps: ['Create account & verify email', 'Add your farm location & details', 'Create fields with sizes and crops', 'Invite your team members', 'Connect weather station or use default location'] },
  { title: 'First Crop Cycle', icon: '🌱', time: '10 min', steps: ['Add field with soil type and location', 'Create planting event in Crop Calendar', 'Set up irrigation schedule in Water Usage', 'Configure pest monitoring alerts', 'Record harvest with grade breakdown and buyer'] },
  { title: 'Financial Setup', icon: '💰', time: '8 min', steps: ['Set farm currency in Settings', 'Create budget categories', 'Record opening balances', 'Set up recurring expenses (labour, lease)', 'Connect bank or set manual reconciliation'] },
  { title: 'Compliance Checklist', icon: '📋', time: '15 min', steps: ['Add all active licenses and certificates', 'Set expiry reminders for each', 'Upload certificate scans (PDF/photo)', 'Create compliance task checklist', 'Report any active incidents'] },
];

export default function HelpPage() {
  const toast = useToast();
  const [tab, setTab] = useState('guides');
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('getting-started');
  const [expandedFaq, setExpandedFaq] = useState(null);
  const [helpful, setHelpful] = useState({});

  const filteredFaqs = useMemo(() => {
    if (!search) return FAQS[selectedCat] || [];
    const all = Object.values(FAQS).flat();
    return all.filter(faq => faq.q.toLowerCase().includes(search.toLowerCase()) || faq.a.toLowerCase().includes(search.toLowerCase()));
  }, [search, selectedCat]);

  const handleHelpful = (idx, val) => {
    setHelpful(p => ({ ...p, [idx]: val }));
    toast.success(val === 'yes' ? 'Thanks for the feedback! 👍' : 'Sorry it wasn\'t helpful. We\'ll improve it.');
  };

  const TYPE_STYLES = { new: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400', improved: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400', fixed: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' };

  return (
    <div className="p-4 lg:p-6">
      <PageHeader
        title="Help & Support"
        subtitle="Guides, FAQs, documentation, and changelog for Agrifuture v11.0 · Meridian"
        actions={<>
          <Button variant="secondary" size="sm" icon={<MessageCircle className="w-4 h-4" />} onClick={() => toast.success('Support chat opened!')}>Live Chat</Button>
          <Button size="sm" icon={<ExternalLink className="w-4 h-4" />} onClick={() => toast.success('Opening documentation...')}>Docs</Button>
        </>}
      />

      {/* Search bar */}
      <div className="mb-5 relative">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search help articles, FAQs, guides..."
          className="w-full text-base py-4 pl-12"
        />
        {search && (
          <div className="mt-1 text-xs text-[rgb(var(--c-muted))]">
            {filteredFaqs.length} result{filteredFaqs.length !== 1 ? 's' : ''} found
          </div>
        )}
      </div>

      <div className="mb-4">
        <Tabs
          tabs={[
            { value: 'guides', label: '📚 Quick Guides' },
            { value: 'faq', label: '❓ FAQs' },
            { value: 'changelog', label: '📋 Changelog' },
            { value: 'contact', label: '📞 Contact' },
          ]}
          active={tab} onChange={setTab} variant="underline"
        />
      </div>

      {/* QUICK GUIDES */}
      {tab === 'guides' && (
        <div className="space-y-5">
          {/* Category grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {CATEGORIES.map(cat => (
              <button key={cat.id} onClick={() => { setSelectedCat(cat.id); setTab('faq'); }}
                className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-3 text-center hover:shadow-md hover:border-green-300 transition-all group">
                <p className="text-2xl mb-1 group-hover:scale-110 transition-transform">{cat.icon}</p>
                <p className="text-[10px] font-bold text-[rgb(var(--c-muted))]">{cat.label}</p>
              </button>
            ))}
          </div>

          {/* Quick start guides */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {QUICK_GUIDES.map((guide, i) => (
              <DataCard key={i} title={`${guide.icon} ${guide.title}`} headerRight={<span className="text-xs text-[rgb(var(--c-muted))]">⏱ {guide.time}</span>}>
                <div className="space-y-2">
                  {guide.steps.map((step, j) => (
                    <div key={j} className="flex items-start gap-3">
                      <div className="w-5 h-5 bg-green-100 dark:bg-green-900/30 text-green-700 rounded-full flex items-center justify-center text-[10px] font-extrabold shrink-0 mt-0.5">{j + 1}</div>
                      <p className="text-xs text-[rgb(var(--c-muted))] leading-relaxed">{step}</p>
                    </div>
                  ))}
                </div>
                <Button size="xs" variant="secondary" className="mt-3 w-full" onClick={() => toast.success(`Opening: ${guide.title}`)}>
                  Read Full Guide →
                </Button>
              </DataCard>
            ))}
          </div>

          {/* Feature highlights */}
          <DataCard title="✨ What's New in v7.0">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { icon: '🐄', title: 'Livestock Management', desc: 'Full herd tracking, vet visits, vaccinations, feed logs' },
                { icon: '🚚', title: 'Supply Chain', desc: 'Supplier management, purchase orders, delivery tracking' },
                { icon: '🛡️', title: 'Compliance Center', desc: 'Licenses, incident reports, regulatory checklists' },
                { icon: '📅', title: 'Crop Calendar', desc: 'Month/week views, recurring events, field reminders' },
                { icon: '📊', title: 'Reports Hub', desc: '12 report types, schedule delivery, PDF/Excel export' },
                { icon: '🔬', title: 'Audit Heatmap', desc: 'Visualize system activity by day and hour' },
              ].map(f => (
                <div key={f.title} className="bg-[rgb(var(--c-bg))] rounded-xl p-4 border border-[rgb(var(--c-border))] hover:border-green-300 transition">
                  <p className="text-2xl mb-2">{f.icon}</p>
                  <p className="text-sm font-extrabold text-[rgb(var(--c-text))]">{f.title}</p>
                  <p className="text-xs text-[rgb(var(--c-muted))] mt-1">{f.desc}</p>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {/* FAQs */}
      {tab === 'faq' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
          {/* Category sidebar */}
          {!search && (
            <div className="space-y-1">
              {CATEGORIES.map(cat => (
                <button key={cat.id} onClick={() => setSelectedCat(cat.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-left transition ${selectedCat === cat.id ? 'bg-green-100 dark:bg-green-900/30 text-green-700' : 'text-[rgb(var(--c-muted))] hover:bg-[rgb(var(--c-bg))]'}`}>
                  <span>{cat.icon}</span>
                  {cat.label}
                  {selectedCat === cat.id && <ChevronRight className="w-3.5 h-3.5 ml-auto" />}
                </button>
              ))}
            </div>
          )}

          {/* FAQ list */}
          <div className={search ? 'lg:col-span-4' : 'lg:col-span-3'}>
            {!search && (
              <div className="flex items-center gap-2 mb-4">
                <span className="text-2xl">{CATEGORIES.find(c => c.id === selectedCat)?.icon}</span>
                <h2 className="text-lg font-extrabold text-[rgb(var(--c-text))]">{CATEGORIES.find(c => c.id === selectedCat)?.label}</h2>
                <Badge color="green" size="xs">{filteredFaqs.length} articles</Badge>
              </div>
            )}
            <div className="space-y-2">
              {filteredFaqs.map((faq, idx) => (
                <div key={idx} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl overflow-hidden">
                  <button
                    onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                    className="w-full flex items-center justify-between gap-3 px-4 py-4 text-left hover:bg-[rgb(var(--c-bg))] transition"
                  >
                    <span className="text-sm font-bold text-[rgb(var(--c-text))]">{faq.q}</span>
                    <ChevronRight className={`w-4 h-4 text-[rgb(var(--c-muted))] transition-transform shrink-0 ${expandedFaq === idx ? 'rotate-90' : ''}`} />
                  </button>
                  {expandedFaq === idx && (
                    <div className="px-4 pb-4 border-t border-[rgb(var(--c-border))]">
                      <p className="text-sm text-[rgb(var(--c-muted))] leading-relaxed mt-3">{faq.a}</p>
                      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-[rgb(var(--c-border))]">
                        <span className="text-[10px] text-[rgb(var(--c-muted))]">Was this helpful?</span>
                        {helpful[idx] ? (
                          <span className="text-xs text-green-600 font-semibold">{helpful[idx] === 'yes' ? '👍 Thanks!' : '👎 Noted'}</span>
                        ) : (
                          <>
                            <button onClick={() => handleHelpful(idx, 'yes')} className="flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] text-[rgb(var(--c-muted))] hover:text-green-600 hover:bg-green-50 transition">
                              <ThumbsUp className="w-3 h-3" /> Yes
                            </button>
                            <button onClick={() => handleHelpful(idx, 'no')} className="flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] text-[rgb(var(--c-muted))] hover:text-red-500 hover:bg-red-50 transition">
                              <ThumbsDown className="w-3 h-3" /> No
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
              {filteredFaqs.length === 0 && (
                <div className="text-center py-10">
                  <p className="text-3xl">🔍</p>
                  <p className="text-sm font-bold text-[rgb(var(--c-text))] mt-2">No results found</p>
                  <p className="text-xs text-[rgb(var(--c-muted))] mt-1">Try different keywords or browse by category</p>
                  <Button size="sm" variant="secondary" className="mt-3" onClick={() => { setSearch(''); setTab('contact'); }}>Contact Support</Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CHANGELOG */}
      {tab === 'changelog' && (
        <div className="space-y-5 max-w-3xl">
          {CHANGELOG.map((release, i) => (
            <div key={release.version} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl overflow-hidden">
              <div className={`flex items-center gap-3 px-5 py-4 border-b border-[rgb(var(--c-border))] ${i === 0 ? 'bg-green-50 dark:bg-green-900/10' : ''}`}>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-lg text-[rgb(var(--c-text))]">v{release.version}</h3>
                    {release.badge && <Badge color="green" size="sm" pulse>{release.badge}</Badge>}
                  </div>
                  <p className="text-xs text-[rgb(var(--c-muted))]">{release.date}</p>
                </div>
              </div>
              <div className="px-5 py-4 space-y-2">
                {release.changes.map((change, j) => (
                  <div key={j} className="flex items-start gap-3">
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase shrink-0 mt-0.5 ${TYPE_STYLES[change.type] || TYPE_STYLES.fixed}`}>
                      {change.type}
                    </span>
                    <p className="text-xs text-[rgb(var(--c-muted))] leading-relaxed">{change.text}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CONTACT */}
      {tab === 'contact' && (
        <div className="space-y-5 max-w-2xl">
          <AlertBanner type="info" title="Support Hours" message="Our support team is available Monday–Friday, 8am–6pm WAT. Critical issues are handled 24/7." />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { icon: '💬', title: 'Live Chat', desc: 'Get instant answers from our team', action: 'Start Chat', color: 'green' },
              { icon: '📧', title: 'Email Support', desc: 'support@agrifuture.ng · 24h response', action: 'Send Email', color: 'blue' },
              { icon: '📞', title: 'Phone Support', desc: '+234 800 FARM HELP · Mon–Fri', action: 'Call Now', color: 'purple' },
            ].map(c => (
              <div key={c.title} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-5 text-center hover:shadow-md transition">
                <p className="text-3xl mb-3">{c.icon}</p>
                <p className="font-extrabold text-sm text-[rgb(var(--c-text))] mb-1">{c.title}</p>
                <p className="text-xs text-[rgb(var(--c-muted))] mb-4">{c.desc}</p>
                <Button size="sm" variant="secondary" className="w-full" onClick={() => toast.success(`Opening: ${c.title}`)}>{c.action}</Button>
              </div>
            ))}
          </div>

          <DataCard title="Send a Support Request">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Subject</label>
                  <input className="w-full px-3 py-2 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] text-[rgb(var(--c-text))]" placeholder="Briefly describe your issue" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Category</label>
                  <select className="w-full px-3 py-2 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] text-[rgb(var(--c-text))]">
                    {CATEGORIES.map(c => <option key={c.id}>{c.icon} {c.label}</option>)}
                    <option>🐛 Bug Report</option>
                    <option>💡 Feature Request</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Description</label>
                <textarea rows={4} className="w-full px-3 py-2 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] text-[rgb(var(--c-text))] resize-none" placeholder="Describe the issue in detail. Include steps to reproduce if it's a bug." />
              </div>
              <div className="flex justify-end">
                <Button onClick={() => toast.success('Support request submitted! We\'ll reply within 24 hours.')}>Submit Request</Button>
              </div>
            </div>
          </DataCard>

          <DataCard title="System Status">
            <div className="space-y-2">
              {[
                ['API Server', 'Operational', 'green'],
                ['Database', 'Operational', 'green'],
                ['Weather Service', 'Operational', 'green'],
                ['Email Notifications', 'Operational', 'green'],
                ['SMS Notifications', 'Degraded Performance', 'amber'],
                ['File Uploads', 'Operational', 'green'],
              ].map(([service, status, color]) => (
                <div key={service} className="flex items-center justify-between py-2 border-b border-[rgb(var(--c-border))] last:border-0">
                  <p className="text-sm font-semibold text-[rgb(var(--c-text))]">{service}</p>
                  <Badge color={color} dot size="xs">{status}</Badge>
                </div>
              ))}
            </div>
            <p className="text-[10px] text-[rgb(var(--c-muted))] mt-3">Last checked: 5 minutes ago · <a href="#" className="text-green-600 hover:underline">View status page →</a></p>
          </DataCard>
        </div>
      )}
    </div>
  );
}

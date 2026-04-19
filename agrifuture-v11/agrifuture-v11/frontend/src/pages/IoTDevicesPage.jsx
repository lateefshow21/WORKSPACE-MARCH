import { useState } from 'react';
import { Plus, Wifi, WifiOff, Battery, AlertTriangle, RefreshCw, Settings, MapPin } from 'lucide-react';
import { StatCard, Badge, Button, DataCard, Modal, FormField, Input, Select, Tabs, AlertBanner, ProgressBar, LiveBadge, SensorGauge } from '../components/ui/index.jsx';

const MOCK_DEVICES = [
  { _id:'d1', deviceId:'SM-FX-01', name:'Soil Moisture Sensor — Field X', type:'soil_sensor', connectivity:'lora', batteryLevel:85, signalStrength:92, status:'online', fieldName:'Field X', lastSeen:'2 min ago', lastReading:{ moisture:62, temp:24.8, ec:0.42 }, manufacturer:'Libelium', model:'Smart Agriculture PRO' },
  { _id:'d2', deviceId:'SM-FM-01', name:'Soil Moisture Sensor — Field M', type:'soil_sensor', connectivity:'lora', batteryLevel:34, signalStrength:78, status:'online', fieldName:'Field M', lastSeen:'3 min ago', lastReading:{ moisture:24, temp:28.4, ec:0.68 }, manufacturer:'Libelium', model:'Smart Agriculture PRO' },
  { _id:'d3', deviceId:'WX-MAIN', name:'Farm Weather Station', type:'weather_station', connectivity:'wifi', batteryLevel:100, signalStrength:99, status:'online', fieldName:'Farm Center', lastSeen:'1 min ago', lastReading:{ temp:28.2, humidity:68, rainfall:0, wind:4.2, pressure:1013 }, manufacturer:'Davis Instruments', model:'Vantage Pro2' },
  { _id:'d4', deviceId:'DJI-T40-01', name:'DJI Agri Drone T40', type:'drone', connectivity:'wifi', batteryLevel:62, signalStrength:88, status:'online', fieldName:'Field M (active)', lastSeen:'8 min ago', lastReading:{ altitude:25, speed:8, battery:62, coverage:3.1 }, manufacturer:'DJI', model:'Agras T40' },
  { _id:'d5', deviceId:'IRRIG-FX', name:'Irrigation Controller — Field X', type:'irrigation_controller', connectivity:'wifi', batteryLevel:100, signalStrength:94, status:'online', fieldName:'Field X', lastSeen:'5 min ago', lastReading:{ zone1:true, zone2:false, zone3:true, flow:4.2, pressure:2.8 }, manufacturer:'Netafim', model:'NMC Pro' },
  { _id:'d6', deviceId:'CAM-FX-01', name:'IP Camera — Field X Gate', type:'camera', connectivity:'wifi', batteryLevel:100, signalStrength:86, status:'online', fieldName:'Field X', lastSeen:'Now', lastReading:{ motion:false, recording:true, resolution:'4K' }, manufacturer:'Hikvision', model:'DS-2CD2T47' },
  { _id:'d7', deviceId:'SM-FE-01', name:'Soil Sensor — Field E', type:'soil_sensor', connectivity:'lora', batteryLevel:8, signalStrength:42, status:'fault', fieldName:'Field E', lastSeen:'2 hours ago', lastReading:{ moisture:22, temp:32.1, ec:0.84 }, manufacturer:'Libelium', model:'Smart Agriculture PRO' },
  { _id:'d8', deviceId:'GW-LORA-01', name:'LoRa Network Gateway', type:'gateway', connectivity:'cellular', batteryLevel:100, signalStrength:100, status:'online', fieldName:'Farm Tower', lastSeen:'Now', lastReading:{ nodes:6, packets_today:18420, uptime:'99.8%' }, manufacturer:'RAK Wireless', model:'WisGate Edge Pro' },
];

const TYPE_ICONS = { soil_sensor:'🌱', weather_station:'🌤️', drone:'🚁', irrigation_controller:'💧', livestock_tracker:'🐄', water_meter:'💧', camera:'📷', gateway:'📡' };
const CONN_COLORS = { wifi:'blue', lora:'purple', cellular:'teal', zigbee:'amber', bluetooth:'blue', ethernet:'gray' };

export default function IoTDevicesPage() {
  const [devices] = useState(MOCK_DEVICES);
  const [tab, setTab] = useState('overview');
  const [selected, setSelected] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);

  const online = devices.filter(d => d.status === 'online').length;
  const fault = devices.filter(d => d.status === 'fault').length;
  const lowBattery = devices.filter(d => d.batteryLevel < 20).length;
  const avgSignal = Math.round(devices.reduce((s,d) => s+d.signalStrength, 0)/devices.length);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black">📡 IoT Device Hub</h1>
          <p className="text-sm text-[rgb(var(--c-muted))]">Connected farm devices — sensors, drones, cameras, controllers</p>
        </div>
        <div className="flex items-center gap-2">
          <LiveBadge label={`${online} online`} color="green"/>
          {fault > 0 && <Badge color="red" dot>{fault} fault</Badge>}
          <Button icon={<Plus className="w-4 h-4"/>} onClick={() => setAddOpen(true)}>Register Device</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[['Online Devices',online+' of '+devices.length,'green'],['Avg Signal Strength',avgSignal+'%','teal'],['Low Battery Alerts',lowBattery,'amber'],['Fault / Offline',fault,'red']].map(([l,v,c]) => <StatCard key={l} label={l} value={v.toString()} color={c}/>)}
      </div>

      <Tabs tabs={[{value:'overview',label:'📊 Overview'},{value:'sensors',label:'🌱 Sensors'},{value:'telemetry',label:'📈 Telemetry'},{value:'alerts',label:'🚨 Device Alerts'},{value:'config',label:'⚙️ Configuration'}]} active={tab} onChange={setTab} variant="underline"/>

      {tab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {devices.map(d => (
              <div key={d._id} onClick={() => {setSelected(d);setDetailOpen(true);}}
                className={`bg-[rgb(var(--c-surface))] border rounded-2xl p-4 cursor-pointer hover:shadow-md transition group ${d.status === 'fault' ? 'border-red-200 bg-red-50/10' : d.batteryLevel < 20 ? 'border-amber-200' : 'border-[rgb(var(--c-border))]'}`}>
                <div className="flex items-start justify-between mb-2">
                  <span className="text-2xl">{TYPE_ICONS[d.type] || '📡'}</span>
                  <div className="flex flex-col items-end gap-1">
                    <Badge color={d.status === 'online' ? 'green' : d.status === 'fault' ? 'red' : 'gray'} dot size="xs">{d.status}</Badge>
                    <Badge color={CONN_COLORS[d.connectivity] || 'gray'} size="xs">{d.connectivity}</Badge>
                  </div>
                </div>
                <p className="font-extrabold text-xs group-hover:text-green-600 transition leading-tight">{d.name}</p>
                <p className="text-[9px] text-[rgb(var(--c-muted))] mt-0.5 mb-2">📍 {d.fieldName} · {d.lastSeen}</p>
                <div className="flex items-center gap-2">
                  <Battery className={`w-3 h-3 ${d.batteryLevel < 20 ? 'text-red-500' : 'text-green-500'}`}/>
                  <ProgressBar value={d.batteryLevel} max={100} color={d.batteryLevel < 20 ? 'red' : d.batteryLevel < 40 ? 'amber' : 'green'} height="h-1.5" className="flex-1"/>
                  <span className="text-[9px] font-bold w-8 text-right">{d.batteryLevel}%</span>
                </div>
                {d.status === 'fault' && <p className="text-[9px] text-red-500 font-bold mt-1">⚠️ Check device — offline 2h+</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'sensors' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="🌱 Soil Sensor Readings — Live">
              <div className="space-y-3">
                {devices.filter(d => d.type === 'soil_sensor').map(d => (
                  <div key={d._id} className={`p-3.5 rounded-2xl border ${d.status === 'fault' ? 'border-red-200 bg-red-50/10' : 'border-[rgb(var(--c-border))]'}`}>
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className="font-extrabold text-xs">{d.name}</p>
                        <p className="text-[9px] text-[rgb(var(--c-muted))]">ID: {d.deviceId} · {d.lastSeen}</p>
                      </div>
                      <Badge color={d.status === 'online' ? 'green' : 'red'} dot size="xs">{d.status}</Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-[10px]">
                      {[['💧 Moisture',d.lastReading?.moisture+'%',d.lastReading?.moisture < 30 ? 'text-red-500' : d.lastReading?.moisture < 50 ? 'text-amber-500' : 'text-blue-600'],
                        ['🌡 Temp',d.lastReading?.temp+'°C',d.lastReading?.temp > 30 ? 'text-amber-500' : 'text-teal-600'],
                        ['⚡ EC',d.lastReading?.ec+' dS/m','text-purple-500']
                      ].map(([l,v,c]) => (
                        <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-2 text-center">
                          <p className="text-[rgb(var(--c-muted))]">{l}</p>
                          <p className={`font-extrabold ${c}`}>{v}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="🌤️ Weather Station — Live">
              {(() => {
                const wx = devices.find(d => d.type === 'weather_station');
                if (!wx) return null;
                return (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="font-extrabold">{wx.name}</p>
                      <LiveBadge label="Live" color="green"/>
                    </div>
                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                      {[
                        ['🌡️ Air Temp',wx.lastReading.temp+'°C'],
                        ['💧 Humidity',wx.lastReading.humidity+'%'],
                        ['🌬️ Wind',wx.lastReading.wind+' km/h'],
                        ['🌧️ Rainfall',wx.lastReading.rainfall+' mm/h'],
                        ['⏱ Pressure',wx.lastReading.pressure+' hPa'],
                        ['🔋 Battery',wx.batteryLevel+'%'],
                      ].map(([l,v]) => (
                        <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-center">
                          <p className="text-[9px] text-[rgb(var(--c-muted))]">{l}</p>
                          <p className="font-extrabold text-sm mt-0.5">{v}</p>
                        </div>
                      ))}
                    </div>
                    <div className="text-[10px] text-[rgb(var(--c-muted))] flex gap-3">
                      <span>Model: {wx.model}</span>
                      <span>Connectivity: {wx.connectivity}</span>
                      <span>Signal: {wx.signalStrength}%</span>
                    </div>
                  </div>
                );
              })()}
            </DataCard>
          </div>
        </div>
      )}

      {tab === 'telemetry' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="📈 Device Telemetry — 24h Rolling Window" message="Battery levels, signal strength, and reading frequency for all connected devices." dismissible/>
          <DataCard title="📊 Device Health Matrix">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead><tr className="border-b border-[rgb(var(--c-border))]">
                  {['Device','Type','Status','Battery','Signal','Readings/hr','Last Online','Firmware'].map(h => <th key={h} className="px-2 py-2 text-left font-extrabold text-[9px] uppercase text-[rgb(var(--c-muted))]">{h}</th>)}
                </tr></thead>
                <tbody className="divide-y divide-[rgb(var(--c-border))]">
                  {devices.map(d => (
                    <tr key={d._id} className={`hover:bg-[rgb(var(--c-bg))] ${d.status === 'fault' ? 'bg-red-50/10' : d.batteryLevel < 20 ? 'bg-amber-50/10' : ''}`}>
                      <td className="px-2 py-2.5 font-bold truncate max-w-[140px]">{d.deviceId}</td>
                      <td className="px-2 py-2.5">{TYPE_ICONS[d.type]} {d.type.replace('_',' ')}</td>
                      <td className="px-2 py-2.5"><Badge color={d.status === 'online' ? 'green' : 'red'} size="xs">{d.status}</Badge></td>
                      <td className="px-2 py-2.5">
                        <div className="flex items-center gap-1">
                          <ProgressBar value={d.batteryLevel} max={100} color={d.batteryLevel < 20 ? 'red' : d.batteryLevel < 40 ? 'amber' : 'green'} height="h-1.5" className="w-12"/>
                          <span className={`font-bold ${d.batteryLevel < 20 ? 'text-red-500' : ''}`}>{d.batteryLevel}%</span>
                        </div>
                      </td>
                      <td className="px-2 py-2.5">{d.signalStrength}%</td>
                      <td className="px-2 py-2.5">{d.type === 'drone' ? 'N/A' : Math.floor(Math.random()*10+2)}</td>
                      <td className="px-2 py-2.5 text-[rgb(var(--c-muted))]">{d.lastSeen}</td>
                      <td className="px-2 py-2.5 text-[rgb(var(--c-muted))] text-[9px]">v2.1.4</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'alerts' && (
        <div className="space-y-4">
          {[
            { device:'SM-FE-01 — Field E', type:'fault', msg:'Device offline for 2+ hours. Battery critically low (8%). Check device and replace battery.', time:'2 hours ago', severity:'critical' },
            { device:'SM-FM-01 — Field M', type:'warning', msg:'Battery level at 34%. Replacement recommended within 7 days.', time:'1 day ago', severity:'warning' },
            { device:'DJI-T40-01 — Drone', type:'info', msg:'Flight mission OP-2411 completed. 3.1ha covered. All images uploaded.', time:'3 hours ago', severity:'info' },
          ].map((a, i) => (
            <div key={i} className={`p-4 rounded-2xl border ${a.severity === 'critical' ? 'border-red-200 bg-red-50/20' : a.severity === 'warning' ? 'border-amber-200 bg-amber-50/10' : 'border-blue-100 bg-blue-50/5'}`}>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-lg">{a.severity === 'critical' ? '🚨' : a.severity === 'warning' ? '⚠️' : 'ℹ️'}</span>
                <p className="font-extrabold text-xs">{a.device}</p>
                <Badge color={a.severity === 'critical' ? 'red' : a.severity === 'warning' ? 'amber' : 'blue'} size="xs">{a.severity}</Badge>
                <span className="text-[9px] text-[rgb(var(--c-muted))] ml-auto">{a.time}</span>
              </div>
              <p className="text-xs text-[rgb(var(--c-muted))]">{a.msg}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'config' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="⚙️ Device Configuration" message="Configure reporting intervals, alert thresholds, and firmware update settings for all connected devices." dismissible/>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📡 Network Configuration">
              <div className="space-y-3">
                {[['LoRa Network','Active — 6 devices connected'],['WiFi SSID','AgrifutureFarm_5G'],['Cellular (backup)','Airtel SIM — Connected'],['MQTT Broker','broker.agrifuture.ng:1883'],['Data Endpoint','api.agrifuture.ng/v1/iot']].map(([k,v]) => (
                  <div key={k} className="flex justify-between text-xs p-2.5 bg-[rgb(var(--c-bg))] rounded-xl">
                    <span className="text-[rgb(var(--c-muted))]">{k}</span>
                    <span className="font-bold">{v}</span>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="⏱ Reading Frequency Settings">
              <div className="space-y-3">
                {[{type:'Soil Sensors',freq:'Every 15 min',battery:'Saves ~40% vs 5min'},{type:'Weather Station',freq:'Every 5 min',battery:'Always on (AC power)'},{type:'Irrigation Controllers',freq:'Event-driven',battery:'N/A'},{type:'Cameras',freq:'Motion-triggered + 1hr',battery:'PoE powered'}].map(s => (
                  <div key={s.type} className="flex items-center gap-3 p-2.5 bg-[rgb(var(--c-bg))] rounded-xl">
                    <div className="flex-1">
                      <p className="font-bold text-xs">{s.type}</p>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">{s.battery}</p>
                    </div>
                    <Select className="text-xs w-36"><option>{s.freq}</option><option>Every 5 min</option><option>Every 15 min</option><option>Every 30 min</option><option>Every 1 hour</option></Select>
                  </div>
                ))}
                <Button size="sm" fullWidth onClick={() => {}}>Save Frequency Settings</Button>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* Device Detail Modal */}
      <Modal isOpen={detailOpen} onClose={() => setDetailOpen(false)} title={selected?.name} subtitle={selected?.deviceId} size="lg">
        {selected && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 bg-[rgb(var(--c-bg))] rounded-xl text-center">
                <p className="text-3xl">{TYPE_ICONS[selected.type]}</p>
                <Badge color={selected.status === 'online' ? 'green' : 'red'} dot size="sm" className="mt-1">{selected.status}</Badge>
              </div>
              <div className="col-span-2 space-y-2 text-xs">
                {[['Manufacturer',selected.manufacturer],['Model',selected.model],['Connectivity',selected.connectivity],['Field',selected.fieldName],['Last Seen',selected.lastSeen]].map(([k,v]) => (
                  <div key={k} className="flex justify-between"><span className="text-[rgb(var(--c-muted))]">{k}</span><span className="font-bold">{v}</span></div>
                ))}
              </div>
            </div>
            <div>
              <p className="font-bold text-xs mb-2">Last Reading</p>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(selected.lastReading || {}).map(([k,v]) => (
                  <div key={k} className="p-2 bg-[rgb(var(--c-bg))] rounded-xl">
                    <p className="text-[9px] text-[rgb(var(--c-muted))]">{k}</p>
                    <p className="font-extrabold text-sm">{String(v)}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Battery className="w-4 h-4"/>
              <ProgressBar value={selected.batteryLevel} max={100} color={selected.batteryLevel < 20 ? 'red' : selected.batteryLevel < 40 ? 'amber' : 'green'} height="h-2" className="flex-1"/>
              <span className="text-sm font-bold">{selected.batteryLevel}%</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

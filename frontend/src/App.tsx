import { useState, useEffect } from 'react';
import axios from 'axios';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Leaf, Plane, Car, UtilityPole, Plus } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

interface Activity {
  id: number;
  type: string;
  amount: number;
  co2: number;
  date: string;
}

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'];

export default function App() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [type, setType] = useState('car');
  const [amount, setAmount] = useState('');
  const [totalCO2, setTotalCO2] = useState(0);

  useEffect(() => {
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    try {
      const res = await axios.get(`${API_BASE}/footprint`);
      setActivities(res.data);
      const total = res.data.reduce((acc: number, item: any) => acc + item.co2, 0);
      setTotalCO2(total);
    } catch (err) {
      console.error('Failed to fetch activities', err);
    }
  };

  const handleAddActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount) return;
    try {
      await axios.post(`${API_BASE}/footprint`, { type, amount: Number(amount) });
      setAmount('');
      fetchActivities();
    } catch (err) {
      console.error('Failed to add activity', err);
    }
  };

  const pieData = [
    { name: 'Car', value: activities.filter(a => a.type === 'car').reduce((acc, a) => acc + a.co2, 0) },
    { name: 'Flight', value: activities.filter(a => a.type === 'flight').reduce((acc, a) => acc + a.co2, 0) },
    { name: 'Energy', value: activities.filter(a => a.type === 'energy').reduce((acc, a) => acc + a.co2, 0) },
  ].filter(d => d.value > 0);

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <header className="flex justify-between items-center bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-eco-green rounded-xl">
            <Leaf className="text-slate-950 w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">EcoTrack Mini</h1>
            <p className="text-slate-400 text-sm">Carbon Footprint Dashboard</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-slate-400 text-sm uppercase tracking-wider">Total CO2 Impact</p>
          <p className="text-4xl font-black text-eco-green">{totalCO2.toFixed(2)} <span className="text-lg font-normal text-slate-500">kg</span></p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Card */}
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-6">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Plus className="w-5 h-5 text-eco-green" /> Log Activity
          </h2>
          <form onSubmit={handleAddActivity} className="space-y-4">
            <div>
              <label className="block text-sm text-slate-400 mb-2">Category</label>
              <select 
                value={type} 
                onChange={(e) => setType(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white focus:ring-2 focus:ring-eco-green transition-all"
              >
                <option value="car">Transport (Car)</option>
                <option value="flight">Flight</option>
                <option value="energy">Home Energy (kWh)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-2">Amount</label>
              <input 
                type="number" 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Quantity (km / kWh)"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white focus:ring-2 focus:ring-eco-green transition-all"
              />
            </div>
            <button className="w-full bg-eco-green hover:bg-emerald-400 text-slate-950 font-bold py-3 rounded-lg transition-colors shadow-lg shadow-eco-green/10">
              Calculate & Add
            </button>
          </form>
        </div>

        {/* Charts */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 h-[300px]">
            <h2 className="text-sm font-medium text-slate-400 mb-4">Emissions Breakdown</h2>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {pieData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b' }}
                  itemStyle={{ color: '#10b981' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 h-[300px]">
             <h2 className="text-sm font-medium text-slate-400 mb-4">Historical Trend</h2>
             <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={activities.slice(-10)}>
                  <defs>
                    <linearGradient id="colorCo2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="id" hide />
                  <YAxis hide />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b' }}
                  />
                  <Area type="monotone" dataKey="co2" stroke="#10b981" fillOpacity={1} fill="url(#colorCo2)" />
                </AreaChart>
             </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* History Table */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
          <h2 className="font-semibold">Recent Activity Log</h2>
          <span className="text-xs text-slate-500">{activities.length} entries stored</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-950 text-slate-400">
              <tr>
                <th className="p-4">Type</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Impact</th>
                <th className="p-4 text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {activities.slice().reverse().map(a => (
                <tr key={a.id} className="hover:bg-slate-800/50 transition-colors">
                  <td className="p-4 flex items-center gap-3">
                    {a.type === 'flight' && <Plane className="w-4 h-4 text-sky-400" />}
                    {a.type === 'car' && <Car className="w-4 h-4 text-eco-green" />}
                    {a.type === 'energy' && <UtilityPole className="w-4 h-4 text-amber-400" />}
                    <span className="capitalize">{a.type}</span>
                  </td>
                  <td className="p-4 text-slate-400">{a.amount}</td>
                  <td className="p-4 font-mono text-eco-green">{a.co2.toFixed(2)} kg</td>
                  <td className="p-4 text-right text-slate-500">{new Date(a.date).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

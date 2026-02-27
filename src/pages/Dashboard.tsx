import React, { useEffect, useState } from 'react';
import { 
  TrendingUp, 
  Package, 
  Ship, 
  Lightbulb,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  MoreVertical
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { api } from '../lib/api';
import { motion } from 'framer-motion';

const data = [
  { name: 'Mon', revenue: 4000 },
  { name: 'Tue', revenue: 3000 },
  { name: 'Wed', revenue: 2000 },
  { name: 'Thu', revenue: 2780 },
  { name: 'Fri', revenue: 1890 },
  { name: 'Sat', revenue: 2390 },
  { name: 'Sun', revenue: 3490 },
];

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  const [recentShipments, setRecentShipments] = useState<any[]>([]);

  useEffect(() => {
    api.getDashboard().then(data => {
      setStats(data.stats);
      setRecentShipments(data.recentShipments);
    });
  }, []);

  if (!stats) return <div className="flex items-center justify-center h-full">Loading Dashboard...</div>;

  return (
    <div className="space-y-6 lg:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl lg:text-3xl font-bold text-slate-900">Welcome back, Devi</h2>
          <p className="text-slate-500 mt-1 text-sm lg:text-base">Here's what's happening at Pinnaxa Industries today.</p>
        </div>
        <button className="bg-pinnaxa-blue text-white px-6 py-2.5 rounded-xl font-semibold shadow-lg hover:shadow-pinnaxa-blue/20 transition-all flex items-center justify-center gap-2 w-full sm:w-auto">
          <TrendingUp className="w-4 h-4" />
          Generate AI Report
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        {[
          { label: 'Active Projects', value: stats.activeProjects, icon: Package, color: 'text-blue-600', bg: 'bg-blue-50', trend: '+12%' },
          { label: 'Pending Shipments', value: stats.pendingShipments, icon: Ship, color: 'text-amber-600', bg: 'bg-amber-50', trend: '-5%' },
          { label: 'Total Revenue', value: `$${(stats.totalRevenue / 1000).toFixed(1)}k`, icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50', trend: '+24%' },
          { label: 'New Ideas', value: stats.ideasCount, icon: Lightbulb, color: 'text-purple-600', bg: 'bg-purple-50', trend: '+2' },
        ].map((item, i) => (
          <motion.div 
            key={item.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card p-6"
          >
            <div className="flex items-start justify-between">
              <div className={cn("p-3 rounded-xl", item.bg)}>
                <item.icon className={cn("w-6 h-6", item.color)} />
              </div>
              <span className={cn(
                "text-xs font-bold flex items-center gap-1",
                item.trend.startsWith('+') ? "text-emerald-600" : "text-rose-600"
              )}>
                {item.trend.startsWith('+') ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                {item.trend}
              </span>
            </div>
            <div className="mt-4">
              <p className="text-slate-500 text-sm font-medium">{item.label}</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">{item.value}</h3>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 glass-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-900">Revenue Overview</h3>
            <select className="bg-slate-50 border-none text-xs font-semibold rounded-lg px-3 py-1.5 focus:ring-0">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#635BFF" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#635BFF" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#635BFF" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Shipments */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-900">Recent Shipments</h3>
            <button className="text-pinnaxa-blue text-xs font-bold hover:underline">View All</button>
          </div>
          <div className="space-y-6">
            {recentShipments.map((shipment) => (
              <div key={shipment.id} className="flex items-center gap-4 group cursor-pointer">
                <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center group-hover:bg-pinnaxa-blue transition-colors">
                  <Ship className="w-6 h-6 text-slate-400 group-hover:text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">{shipment.product}</p>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                    <Clock className="w-3 h-3" />
                    ETA: {shipment.eta}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-slate-900">${(shipment.cif_price / 1000).toFixed(1)}k</p>
                  <span className="text-[10px] px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded-full font-bold uppercase tracking-wider">
                    {shipment.status}
                  </span>
                </div>
              </div>
            ))}
            {recentShipments.length === 0 && (
              <div className="text-center py-8 text-slate-400">
                <p className="text-sm">No recent shipments</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
